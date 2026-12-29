import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyCommerce,recordPaymentReversal,confirmPaidBooking,accountCookie,verifyAccountCookie} from '../src/server/commerce';
import {exportAccount,eraseAccount} from '../src/server/accountPrivacy';
import {readFileSync} from 'node:fs';
const owner={id:'u',email:'user@example.com',name:'User',hash:'fixture',role:'CUSTOMER' as const};
test('reversal arriving before checkout prevents later QR issuance; duplicates do not create credit',()=>{
 const s=emptyCommerce();s.users.push({...owner});s.bookings.push({id:'b',userId:'u',date:'2030-01-02',status:'pending_payment',paymentStatus:'unpaid',amountMinor:1000,checkoutSessionId:'cs_fixture'});
 recordPaymentReversal(s,'pi_fixture','dispute','evt_fixture');recordPaymentReversal(s,'pi_fixture','dispute','evt_fixture');
 const b=confirmPaidBooking(s,'b',{sessionId:'cs_fixture',amountMinor:1000,currency:'aed',paymentStatus:'paid',paymentIntent:'pi_fixture'});
 assert.equal(b.bookingCode,'');assert.equal(b.status,'cancelled');assert.equal(s.paymentReversals?.length,1);assert.equal(s.users[0].refundPoints,undefined);
});
test('refund or dispute revokes a confirmed voucher and freezes a credited wallet for review',()=>{
 const s=emptyCommerce();s.users.push({...owner,refundPoints:1000});s.bookings.push({id:'b',userId:'u',status:'confirmed',paymentStatus:'paid',paymentIntentId:'pi_fixture',bookingCode:'SP-abc',qrCodeData:'SP-abc',pointsCredited:1000});
 recordPaymentReversal(s,'pi_fixture','refund','evt_fixture');assert.equal(s.bookings[0].bookingCode,'');assert.equal(s.bookings[0].paymentStatus,'refunded_card');assert.equal(s.users[0].walletReviewRequired,true);
});
test('account export excludes other customers and secrets; erasure revokes session and removes contact details',()=>{
 const s=emptyCommerce();s.users.push({...owner},{...owner,id:'v',email:'v@example.com'});s.bookings.push({id:'b',userId:'u',date:'2020-01-01',status:'completed',userEmail:owner.email,userName:'User',userPhone:'123',bookingCode:'SP-secret'},{id:'other',userId:'v'});
 process.env.ADMIN_SESSION_SECRET='fixture';const token=accountCookie(s.users[0]);const data=exportAccount(s,owner);
 assert.equal(data.bookings.length,1);assert.equal('hash' in data.account,false);assert.equal('bookingCode' in data.bookings[0],false);
 eraseAccount(s,owner);assert.equal(verifyAccountCookie(token,s.users),null);assert.equal(s.bookings[0].userEmail,'');assert.equal(s.users[1].email,'v@example.com');
});
test('account deletion cannot silently destroy wallet balance',()=>{
 const s=emptyCommerce();s.users.push({...owner,refundPoints:100});assert.throws(()=>eraseAccount(s,owner),/wallet credit/);assert.equal(s.users[0].disabled,undefined)
});
test('public catalogue has no sample seed fallback and session outage permits guest access',()=>{
 const app=readFileSync('src/context/AppContext.tsx','utf8');
 assert.match(app,/return initialCatalog\?\.deals\?\?\[\]; \/\/ Published offers only/);assert.match(app,/result.kind==='unavailable'[\s\S]{0,650}setSessionRestore\('ready'\)/)
});
test('capacity must be a positive venue limit or an explicit unlimited choice',async()=>{
 const {capacityConfirmed}=await import('../src/utils/merchantSchedule');
 assert.equal(capacityConfirmed({}),false);assert.equal(capacityConfirmed({bookingSlotCapacity:null}),false);assert.equal(capacityConfirmed({bookingSlotCapacity:0}),false);assert.equal(capacityConfirmed({bookingSlotCapacity:5}),true);assert.equal(capacityConfirmed({bookingUnlimited:true}),true);
});
