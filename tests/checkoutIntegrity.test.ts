import test from 'node:test';
import assert from 'node:assert/strict';
import {paymentsConfigured,settleCheckout,settlementConfigured,startCheckout,stripeClient} from '../src/server/payments';
import {emptyCommerce,reserve,payWithPoints,cancel,redeem,confirmPaidBooking} from '../src/server/commerce';

const now=Date.parse('2030-01-01T08:00:00Z');
const customer={id:'c',role:'CUSTOMER' as const,name:'Test',email:'test@example.com',hash:'fixture'};
const offer={id:'d',businessId:'m',title:'Day pass',businessName:'M',discountPrice:50,bookingSlotCapacity:1,bookingTimeSlots:['12:00'],expiryDate:'2030-12-31',isPublished:true};
const input={date:'2030-01-01',timeSlot:'12:00',childrenCount:1,refundPolicyVersion:'points-v1'};
test('unbound holds expire after five minutes but bound sessions retain inventory',()=>{
 const state=emptyCommerce();
 const a=reserve(state,customer,offer,input,now);
 assert.throws(()=>reserve(state,customer,offer,input,now+299999),/availability/);
 const b=reserve(state,customer,offer,input,now+300000);
 assert.equal(a.status,'cancelled');
 assert.equal(a.paymentStatus,'expired');
 b.checkoutSessionId='cs_test_123';
 assert.throws(()=>reserve(state,customer,offer,input,now+700000),/availability/);
});
test('empty session and malformed wallet cannot fund a ticket',()=>{
 const state=emptyCommerce();
 state.users.push({...customer,refundPoints:Infinity});
 const a=reserve(state,customer,offer,input,now);
 a.checkoutSessionId='';
 assert.throws(()=>confirmPaidBooking(state,a.id,{sessionId:'',amountMinor:5000,currency:'aed',paymentStatus:'paid'},now));
 assert.throws(()=>payWithPoints(state,a.id,customer,now));
 assert.equal(a.bookingCode,'');
 assert.equal(a.paymentStatus,'unpaid');
});
test('refund and redemption are mutually exclusive in either transaction order',()=>{
 for(const scanFirst of [true,false]){
  const state=emptyCommerce();
  state.users.push({...customer,refundPoints:5000});
  const b=reserve(state,customer,offer,{...input,date:scanFirst?input.date:'2030-01-02'},now);
  payWithPoints(state,b.id,customer,now);
  const code=b.bookingCode;
  const scan=()=>redeem(state,{id:'p',role:'PARTNER',businessId:'m'},code,now);
  if(scanFirst){scan();assert.throws(()=>cancel(state,customer,b.id))}
  else{cancel(state,customer,b.id,now);cancel(state,customer,b.id,now)}
  assert.throws(scan);
  assert.equal(state.users[0].refundPoints,scanFirst?0:5000);
  assert.equal(state.pointsLedger?.length,scanFirst?1:2);
 }
});
test('mode isolation and full capture before fulfillment',async t=>{
 const saved=process.env;
 process.env={...saved,STRIPE_PAYMENTS_ENABLED:'true',STRIPE_WEBHOOK_SECRET:'whsec_fixture',STRIPE_RESTRICTED_KEY:'rk_test_fixture',VERCEL_ENV:'production'};
 t.after(()=>{process.env=saved});
 assert.equal(paymentsConfigured(),false);
 process.env.STRIPE_RESTRICTED_KEY='rk_live_fixture';
 assert.equal(paymentsConfigured(),false,'This build must never activate production payments, even with a live key.');
 assert.equal(settlementConfigured(),true);
 assert.throws(()=>stripeClient(),/not enabled/);
 await assert.rejects(startCheckout({},undefined,{} as any),/Production checkout is disabled/);
 process.env.VERCEL_ENV='preview';
 assert.equal(paymentsConfigured(),false);
 process.env.STRIPE_RESTRICTED_KEY='rk_test_fixture';
 assert.equal(paymentsConfigured(),true);
 const session={id:'cs_test_a',metadata:{bookingId:'a'},client_reference_id:'a',mode:'payment',payment_status:'paid',status:'complete',livemode:false,currency:'aed',amount_total:5000,payment_intent:'pi_a'};
 const intent={id:'pi_a',status:'succeeded',livemode:false,currency:'aed',amount_received:5000};
 let writes=0;
 const run=(s={},i={})=>settleCheckout({...session,...s} as any,(async()=>{writes++}) as any,{paymentIntents:{retrieve:async()=>({...intent,...i})}} as any);
 for(const patch of [{livemode:true},{status:'open'},{payment_intent:null},{currency:'usd'}])await assert.rejects(run(patch));
 for(const patch of [{livemode:true},{status:'requires_capture'},{amount_received:4999},{currency:'usd'},{id:'pi_b'}])await assert.rejects(run({},patch));
 assert.equal(writes,0);
 await run();
 assert.equal(writes,1);
});
