import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rememberNativeCheckout,pendingNativeCheckouts,forgetNativeCheckout,clearNativeCheckouts} from '../src/utils/nativeCheckout';
import {safeStorage} from '../src/utils/storage';

test('external native checkout handoff is account scoped, bounded, expiring and never treats a return as payment',()=>{
 const now=10000000,a='account-a',b='account-b',first='cs_test_AAAAAAAAAAAAAAAA',second='cs_test_BBBBBBBBBBBBBBBB';
 assert.equal(rememberNativeCheckout(a,'https://checkout.stripe.com',now),false);
 assert.equal(rememberNativeCheckout('',first,now),false);
 assert.equal(rememberNativeCheckout(a,first,now),true);
 assert.equal(rememberNativeCheckout(b,second,now),true);
 assert.deepEqual(pendingNativeCheckouts(a,now+5000),[first]);
 assert.deepEqual(pendingNativeCheckouts(b,now+5000),[second]);
 assert.deepEqual(pendingNativeCheckouts('signed-out',now+5000),[]);
 forgetNativeCheckout(b,first,now+5000);
 assert.deepEqual(pendingNativeCheckouts(a,now+5000),[first]);
 forgetNativeCheckout(a,first,now+5000);
 assert.deepEqual(pendingNativeCheckouts(a,now+5000),[]);
 assert.deepEqual(pendingNativeCheckouts(b,now+5000),[second]);
 assert.deepEqual(pendingNativeCheckouts(b,now+46*60*1000),[]);
 for(let i=0;i<12;i++)rememberNativeCheckout(a,'cs_test_XXXXXXXXXXXXXX'+i,now);
 assert.equal(pendingNativeCheckouts(a,now).length,8);
 clearNativeCheckouts(a,now);assert.deepEqual(pendingNativeCheckouts(a,now),[]);
 safeStorage.setItem('spotera_pending_native_checkouts_v1','{"broken":true}');
 assert.deepEqual(pendingNativeCheckouts(a,now),[]);
});
