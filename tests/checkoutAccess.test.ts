import test from 'node:test';
import assert from 'node:assert/strict';
import {checkoutAccess,checkoutLabels} from '../src/utils/checkoutAccess';
import {hasPaidPass} from '../src/utils/bookingStatus';

test('card outage, timeout and startup require full point coverage', () => {
  for(const state of ['offline','unknown','checking'] as const) {
    assert.equal(checkoutAccess(state,19.99,1998).blocked,true);
    assert.deepEqual(checkoutAccess(state,19.99,1999),{blocked:false,pointsOnly:true});
    assert.equal(checkoutAccess(state,39.98,1999).blocked,true);
  }
  assert.deepEqual(checkoutAccess('ready',19.99),{blocked:false,pointsOnly:false});
  for(const total of [0,-1,NaN,Infinity]) assert.ok(checkoutAccess('ready',total).blocked);
});

test('QR and sharing require payment, confirmation and pass code',()=>{
  const pass={status:'confirmed',bookingCode:'SP-test'};
  for(const paymentStatus of ['paid','paid_points']){
    assert.ok(hasPaidPass({...pass,paymentStatus}));
    assert.ok(!hasPaidPass({...pass,paymentStatus,bookingCode:''}));
    for(const status of ['cancelled','pending_payment','redeemed','completed'])
      assert.ok(!hasPaidPass({...pass,paymentStatus,status}));
  }
  for(const paymentStatus of [undefined,'unpaid','refunded_points','pay_at_venue','expired','failed'])
    assert.ok(!hasPaidPass({...pass,paymentStatus}));
});

test('checkout text is available for all storefront languages',()=>{
  for (const language of ['en','ar','fr','ur','af','zh','ru'])
    assert.ok(Object.values(checkoutLabels(language)).every(Boolean));
});
