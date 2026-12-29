import {by,eq,append} from './postgresCommerce.js';
import Stripe from 'stripe';
import {CommerceError,confirmPaidBooking,transact} from './commerce.js';

export const STRIPE_ACCOUNT='acct_1TOui83YTRMQpiD2';
export const CHECKOUT_ORIGIN='https://www.spoteradeals.com';
export function paymentsConfigured(){
 const key=process.env.STRIPE_RESTRICTED_KEY||'';
 const live=/^[rs]k_live_.+/.test(key);
 const test=/^[rs]k_test_.+/.test(key);
 const environment=process.env.VERCEL_ENV;
 return (environment==='production'?live:test) &&
   /^whsec_.+/.test(process.env.STRIPE_WEBHOOK_SECRET||'') &&
   process.env.STRIPE_PAYMENTS_ENABLED==='true';
}
export function stripeClient(){
 if(!paymentsConfigured())throw new CommerceError(503,'Online payments are not enabled yet. No booking or ticket has been confirmed.');
 return new Stripe(process.env.STRIPE_RESTRICTED_KEY!,{maxNetworkRetries:2,timeout:15000});
}
export function checkoutOrigin(host:string|undefined){
 if(process.env.VERCEL_ENV==='preview'&&host&&host===process.env.VERCEL_URL&&/^[a-z0-9-]+\.vercel\.app$/.test(host))return `https://${host}`;
 if(!host||!['spoteradeals.com','www.spoteradeals.com','spotera-deals.vercel.app'].includes(host))throw new CommerceError(503,'Please use the official SpoteraDeals website to pay.');
 return `https://${host}`;
}
export async function startCheckout(booking:any,origin=CHECKOUT_ORIGIN,stripe:Stripe=stripeClient()){
 if(checkoutOrigin(new URL(origin).host)!==origin)throw new CommerceError(503,'Invalid checkout return address.');
 // Verify the server credential belongs to the account explicitly selected by the owner.
 const account=await stripe.accounts.retrieve(null);
 if(account.id!==STRIPE_ACCOUNT||!account.charges_enabled)throw new CommerceError(503,'The payment account is not ready to accept payments.');
 return stripe.checkout.sessions.create({
   mode:'payment',client_reference_id:booking.id,customer_email:booking.userEmail,
   integration_identifier:'spotera_checkout_kmvqznrx',
   metadata:{bookingId:booking.id,refundPolicyVersion:'points-v1'},
   line_items:[{quantity:1,price_data:{currency:'aed',unit_amount:booking.amountMinor,product_data:{name:booking.dealTitle.slice(0,200)}}}],
   success_url:`${origin}/?checkout_session_id={CHECKOUT_SESSION_ID}#bookings`,
   cancel_url:`${origin}/?checkout_cancelled=1#bookings`,
   expires_at:Math.floor(Date.now()/1000)+1860,
   custom_text:{submit:{message:'Eligible cancellations are credited as Spotera refund points, not cash. 100 points = AED 1. Points pay in full for future bookings. Refunds required by law are unaffected.'}},
 },{idempotencyKey:`spotera-booking-${booking.id}`});
}
export async function settleCheckout(session:Stripe.Checkout.Session,persist:typeof transact=transact,client?:Stripe){
 if(session.payment_status!=='paid')return null;
 if(session.mode!=='payment'||!session.metadata?.bookingId||session.client_reference_id!==session.metadata.bookingId)throw new CommerceError(409,'Invalid payment reference.');
 if(!paymentsConfigured()||session.livemode!==(process.env.VERCEL_ENV==='production')||
    session.status!=='complete'||!session.id||!Number.isSafeInteger(session.amount_total)||
    !session.amount_total||session.amount_total<200||session.currency!=='aed')
   throw new CommerceError(409,'Invalid payment environment or incomplete checkout.');
 const intent=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id;
 if(!intent?.startsWith('pi_'))throw new CommerceError(409,'Missing payment intent.');
 const captured=await (client??stripeClient()).paymentIntents.retrieve(intent);
 if(captured.id!==intent||captured.status!=='succeeded'||captured.livemode!==session.livemode||
    captured.currency!==session.currency||captured.amount_received!==session.amount_total)
   throw new CommerceError(409,'Payment capture not verified.');
 return persist(state=>confirmPaidBooking(state,session.metadata!.bookingId,{
   sessionId:session.id,amountMinor:session.amount_total!,currency:session.currency!,paymentStatus:session.payment_status,
   paymentIntent:typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id,
 }),{bookings:by(eq('id',session.metadata!.bookingId)),users:{related:{collection:'bookings',field:'userId',match:[eq('id',session.metadata!.bookingId)]}},auditLogs:append(),pointsLedger:append(),paymentReversals:by(eq('intent',intent))});
}
