import {by,eq,append} from './postgresCommerce.js';
import Stripe from 'stripe';
import {CommerceError,confirmPaidBooking,transact} from './commerce.js';
import type {StoredBooking} from './commerce.js';

export function dueForReview(b:StoredBooking,now=Date.now()){
 return b.status==='pending_payment' && b.paymentStatus==='unpaid' &&
   Boolean(b.checkoutSessionId) && Date.parse(b.createdAt)+31*60_000<=now;
}

// Never free paid or processing capacity based on elapsed time alone. Provider
// reads stay outside the serializable transaction and each write rechecks ownership.
export async function reconcileCheckouts(bookings:StoredBooking[],client:Stripe,persist:typeof transact=transact){
 const due=bookings.filter(b=>dueForReview(b));
 // Rotate bounded batches so a processing session cannot starve older holds.
 const offset=due.length>4?(Math.floor(Date.now()/60000)*4)%due.length:0;
 const pending=due.slice(offset,offset+4);
 if(offset&&pending.length<4)pending.push(...due.slice(0,4-pending.length));
 const results=await Promise.allSettled(pending.map(async b=>{
   return reviewSession(b,await client.checkout.sessions.retrieve(b.checkoutSessionId!),client,persist);
 }));
 if(results.some(r=>r.status==='rejected'))console.warn('Checkout review incomplete. Unverified reservations retained.');
 return results.some(r=>r.status==='fulfilled'&&r.value);
}

export async function reviewSession(b:StoredBooking,session:Stripe.Checkout.Session,client:Stripe,persist:typeof transact=transact){
   const id=b.checkoutSessionId;
   if(!id)return;
   if(session.id!==id||session.client_reference_id!==b.id||session.metadata?.bookingId!==b.id||
      session.mode!=='payment'||session.livemode!==(process.env.VERCEL_ENV==='production')||
      session.amount_total!==b.amountMinor||session.currency!=='aed')return;
   if(session.payment_status==='paid')return settleCheckout(session,persist,client);
   if(session.status!=='expired'||session.payment_status!=='unpaid')return;
   return persist(state=>{
     const current=state.bookings.find(row=>row.id===b.id&&row.checkoutSessionId===id);
     if(!current||!dueForReview(current))return;
     current.status='cancelled';
     current.paymentStatus='expired';
     return current;
   },{bookings:by(eq('id',b.id))});
}

export const STRIPE_ACCOUNT='acct_1TOui83YTRMQpiD2';
export const CHECKOUT_ORIGIN='https://www.spoteradeals.com';
export function paymentsConfigured(){
 // Only sandbox sessions can be created in this release.
 return process.env.VERCEL_ENV!=='production' && settlementConfigured();
}
export function settlementConfigured(){
 const key=process.env.STRIPE_RESTRICTED_KEY||'';
 const test=/^[rs]k_test_.+/.test(key);
 // Existing sessions still need signed webhooks, refunds and dispute handling.
 return (process.env.VERCEL_ENV==='production'?/^[rs]k_live_.+/.test(key):test) &&
   /^whsec_.+/.test(process.env.STRIPE_WEBHOOK_SECRET||'') &&
   process.env.STRIPE_PAYMENTS_ENABLED==='true';
}
export function stripeClient(){
 if(!paymentsConfigured())throw new CommerceError(503,'Online payments are not enabled yet. No booking or ticket has been confirmed.');
 return settlementClient();
}
export function settlementClient(){
 if(!settlementConfigured())throw new CommerceError(503,'Payment verification is unavailable.');
 return new Stripe(process.env.STRIPE_RESTRICTED_KEY!,{maxNetworkRetries:2,timeout:15000});
}
export function checkoutOrigin(host:string|undefined){
 if(process.env.VERCEL_ENV==='preview'&&host&&host===process.env.VERCEL_URL&&/^[a-z0-9-]+\.vercel\.app$/.test(host))return `https://${host}`;
 if(!host||!['spoteradeals.com','www.spoteradeals.com','spotera-deals.vercel.app'].includes(host))throw new CommerceError(503,'Please use the official SpoteraDeals website to pay.');
 return `https://${host}`;
}
export async function startCheckout(booking:any,origin=CHECKOUT_ORIGIN,stripe:Stripe=stripeClient()){
 if(process.env.VERCEL_ENV==='production')throw new CommerceError(503,'Production checkout is disabled.');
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
 if(!settlementConfigured()||session.livemode!==(process.env.VERCEL_ENV==='production')||
    session.status!=='complete'||!session.id||!Number.isSafeInteger(session.amount_total)||
    !session.amount_total||session.amount_total<200||session.currency!=='aed')
   throw new CommerceError(409,'Invalid payment environment or incomplete checkout.');
 const intent=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id;
 if(!intent?.startsWith('pi_'))throw new CommerceError(409,'Missing payment intent.');
 const captured=await (client??settlementClient()).paymentIntents.retrieve(intent);
 if(captured.id!==intent||captured.status!=='succeeded'||captured.livemode!==session.livemode||
    captured.currency!==session.currency||captured.amount_received!==session.amount_total)
   throw new CommerceError(409,'Payment capture not verified.');
 return persist(state=>confirmPaidBooking(state,session.metadata!.bookingId,{
   sessionId:session.id,amountMinor:session.amount_total!,currency:session.currency!,paymentStatus:session.payment_status,
   paymentIntent:typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id,
 }),{bookings:by(eq('id',session.metadata!.bookingId)),users:{related:{collection:'bookings',field:'userId',match:[eq('id',session.metadata!.bookingId)]}},auditLogs:append(),pointsLedger:append(),paymentReversals:by(eq('intent',intent))});
}
