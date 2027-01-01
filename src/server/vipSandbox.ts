import type Stripe from 'stripe';
import {type Account,CommerceError,transact} from './commerce.js';
import {by,eq} from './postgresCommerce.js';
import {checkoutOrigin,paymentsConfigured,stripeClient,STRIPE_ACCOUNT} from './payments.js';

export function vipSandboxEnabled(){
 return process.env.VERCEL_ENV==='preview' && paymentsConfigured() &&
   /^price_[a-zA-Z0-9]+$/.test(process.env.SPOTERA_VIP_TEST_PRICE||'');
}

function annualPrice(price:Stripe.Price){
 return price.id===process.env.SPOTERA_VIP_TEST_PRICE && price.livemode===false &&
   price.currency==='aed'&&price.unit_amount===19900&&price.recurring?.interval==='year'&&price.recurring.interval_count===1;
}

export function verifiedVipEnd(session:Stripe.Checkout.Session,account:Account){
 const sub=session.subscription;
 if(!vipSandboxEnabled()||session.id!==account.vipCheckoutId||session.client_reference_id!==account.id||
    session.livemode!==false||session.mode!=='subscription'||session.payment_status!=='paid'||
    session.status!=='complete'||session.amount_total!==19900||session.currency!=='aed'||
    !sub||typeof sub==='string'||sub.livemode!==false||sub.status!=='active'||sub.metadata.accountId!==account.id||
    sub.items.data.length!==1)return 0;
 const item=sub.items.data[0], invoice=sub.latest_invoice;
 if(!annualPrice(item.price)||item.quantity!==1||!invoice||typeof invoice==='string'||invoice.livemode!==false||
    invoice.status!=='paid'||invoice.amount_paid!==19900||invoice.currency!=='aed')return 0;
 const end=item.current_period_end*1000;
 return Number.isSafeInteger(end)&&end>Date.now()?end:0;
}

// Preview only. Reuse open sessions and never trust a success URL to grant access.
export async function vipSandbox(account:Account,host:string|undefined,start:boolean){
 if(!vipSandboxEnabled()||account.role!=='CUSTOMER')throw new CommerceError(403,'VIP test unavailable.');
 const origin=checkoutOrigin(host);
 if(host!==process.env.VERCEL_URL)throw new CommerceError(403,'Preview only.');
 const client=stripeClient();
 const save=(id:string,until:number)=>transact(state=>{
   const current=state.users.find(u=>u.id===account.id);
   if(!current||current.disabled||current.hash!==account.hash||current.vipCheckoutId!==account.vipCheckoutId)
     throw new CommerceError(409,'Refresh your account.');
   current.vipCheckoutId=id;current.vipUntil=until;
 },{users:by(eq('id',account.id))});
 if(account.vipCheckoutId){
   const prior=await client.checkout.sessions.retrieve(account.vipCheckoutId,{expand:['subscription.latest_invoice']});
   if(prior.livemode||prior.client_reference_id!==account.id||prior.mode!=='subscription')throw new CommerceError(409,'Invalid test session.');
   if(prior.status==='open')return {url:start?prior.url:null};
   if(prior.status==='complete'){
     const until=verifiedVipEnd(prior,account);
     await save(prior.id,until);
     if(until||typeof prior.subscription!=='object'||prior.subscription?.status!=='canceled')return {until};
   }
 }
 if(!start)return {until:0};
 const owner=await client.accounts.retrieve(null);
 if(owner.id!==STRIPE_ACCOUNT)throw new CommerceError(403,'Wrong sandbox account.');
 const price=await client.prices.retrieve(process.env.SPOTERA_VIP_TEST_PRICE!);
 if(!price.active||!annualPrice(price))throw new CommerceError(409,'Check the annual sandbox price.');
 const session=await client.checkout.sessions.create({
   mode:'subscription',client_reference_id:account.id,subscription_data:{metadata:{accountId:account.id}},
   line_items:[{price:price.id,quantity:1}],success_url:origin+'/#membership',cancel_url:origin+'/#membership'
 },{idempotencyKey:'vip-test-'+account.id+'-'+(account.vipCheckoutId||'first')});
 if(session.livemode||!session.url?.startsWith('https://checkout.stripe.com/'))throw new CommerceError(409,'Invalid checkout.');
 await save(session.id,0);
 return {url:session.url};
}
