import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authStoragePath,recoveryOrigin,credentialVersion,issueAdminSession,verifyAdminSession} from '../src/server/cms';
import {accountCookie,verifyAccountCookie} from '../src/server/commerce';
import {databaseOptions} from '../src/server/postgresCommerce';
import {reconcileCheckouts,dueForReview} from '../src/server/payments';

test('connection URI cannot override remote TLS or pooler CA',()=>{
 const pool=databaseOptions('postgresql://user:pass@region.pooler.supabase.com:6543/postgres?sslmode=require&sslcert=bad&application_name=example');
 assert.ok(typeof pool.ssl==='object'&&pool.ssl.rejectUnauthorized&&pool.ssl.ca);
 assert.equal(new URL(pool.connectionString).search,'?application_name=example');
 assert.deepEqual(databaseOptions('postgres://example.invalid/db?sslmode=disable').ssl,{rejectUnauthorized:true});
 assert.equal(databaseOptions('postgres://127.0.0.1/db?sslmode=disable').ssl,false);
});
test('preview credentials, cookies and reset links stay isolated even with shared secrets',t=>{
 const saved=process.env;
 process.env={...saved,ADMIN_SESSION_SECRET:'test-only',ADMIN_EMAIL:'owner@example.invalid',ADMIN_PASSWORD_HASH:'test-hash',VERCEL_ENV:'preview',VERCEL_URL:'preview-team.vercel.app'};
 t.after(()=>{process.env=saved});
 const customer={id:'customer',email:'guest@example.invalid',name:'test',hash:'credential',role:'CUSTOMER' as const};
 const cookie=accountCookie(customer);
 const admin=issueAdminSession(process.env.ADMIN_EMAIL!);
 assert.equal(verifyAccountCookie(cookie,[customer]),customer);
 assert.equal(verifyAdminSession(admin),true);
 const version=credentialVersion(customer.id,customer.hash);
 assert.notEqual(version,credentialVersion('other',customer.hash));
 assert.notEqual(version,credentialVersion(customer.id,'rotated'));
 assert.equal(authStoragePath('password.json'),'sandbox/auth/password.json');
 assert.equal(recoveryOrigin(),'https://preview-team.vercel.app');
 process.env.VERCEL_URL='preview-team.vercel.app.attacker.invalid';
 assert.equal(recoveryOrigin(),null);
 process.env.VERCEL_ENV='production';
 assert.equal(authStoragePath('password.json'),'auth/password.json');
 assert.equal(recoveryOrigin(),'https://www.spoteradeals.com');
 assert.notEqual(version,credentialVersion(customer.id,customer.hash));
 assert.equal(verifyAdminSession(admin),false);
 assert.equal(verifyAccountCookie(cookie,[customer]),null);
});
const booking=()=>({id:'b',status:'pending_payment',paymentStatus:'unpaid',checkoutSessionId:'cs_test_x',amountMinor:5000,createdAt:new Date(0).toISOString(),date:'2099-01-01'} as any);
const expired={mode:'payment',id:'cs_test_x',client_reference_id:'b',metadata:{bookingId:'b'},amount_total:5000,currency:'aed',status:'expired',payment_status:'unpaid',livemode:false};
test('review frees only provider-confirmed expired holds and rechecks concurrent state',async t=>{
 const env=process.env;process.env={...env,VERCEL_ENV:'preview'};t.after(()=>{process.env=env});
 assert.equal(dueForReview(booking(),30*60000),false);
 const check=async(change={},stored=booking())=>{
   const client={checkout:{sessions:{retrieve:async()=>({...expired,...change})}}};
   const changed=await reconcileCheckouts([booking()],client as any, (async(fn:any)=>fn({bookings:[stored]})) as any);
   return {changed,stored};
 };
 const result=await check();assert.equal(result.changed,true);assert.equal(result.stored.paymentStatus,'expired');
 for(const change of [{status:'open'},{status:'complete'},{livemode:true},{id:'other'},{metadata:{}},{client_reference_id:'other'},{currency:'usd'},{amount_total:1}]){
   assert.equal((await check(change)).changed,false);
 }
 for(const update of [{checkoutSessionId:'cs_test_y'},{status:'confirmed',paymentStatus:'paid'}]){
   assert.equal((await check({},{...booking(),...update})).changed,false);
 }
});
test('missed success webhook requires captured intent and creates one QR on replay',async t=>{
 const env=process.env;process.env={...env,VERCEL_ENV:'preview',STRIPE_PAYMENTS_ENABLED:'true',STRIPE_RESTRICTED_KEY:'rk_test_fixture',STRIPE_WEBHOOK_SECRET:'whsec_fixture'};t.after(()=>{process.env=env});
 const state={bookings:[booking()],auditLogs:[]};
 const client={checkout:{sessions:{retrieve:async()=>({...expired,status:'complete',payment_status:'paid',payment_intent:'pi_test'})}},
 paymentIntents:{retrieve:async()=>({id:'pi_test',status:'succeeded',amount_received:5000,currency:'aed',livemode:false})}};
 const run=()=>reconcileCheckouts([booking()],client as any,(async(fn:any)=>fn(state)) as any);
 await run();const code=state.bookings[0].bookingCode;assert.ok(code);
 await run();assert.equal(state.bookings[0].bookingCode,code);assert.equal(state.auditLogs.length,1);
});
