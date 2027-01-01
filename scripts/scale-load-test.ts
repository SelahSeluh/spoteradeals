// Real PostgreSQL + HTTP capacity regression. Synthetic fixtures; never point at hosted/prod data.
// Set SPOTERA_LOAD_TEST_ADMIN_URL to a fresh local database named spotera_load_test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {performance} from 'node:perf_hooks';
import {Pool} from 'pg';
import handler from '../api/status.js';
import {accountCookie,reserve,payWithPoints,cancel,redeem,CommerceError} from '../src/server/commerce.js';
import {accountPage,bookingReport,securityReport,salesReport,auditPage} from '../src/server/adminReports.js';
import {reserveLoginAttempt} from '../src/server/cms.js';
import {dbPool,readPostgres,transactPostgres,by,eq,append,readRows} from '../src/server/postgresCommerce.js';

const raw=process.env.SPOTERA_LOAD_TEST_ADMIN_URL;
if(!raw)throw new Error('Provide SPOTERA_LOAD_TEST_ADMIN_URL for a fresh, disposable local PostgreSQL database.');
const url=new URL(raw);
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.pathname!=='/spotera_load_test')throw new Error('Refusing non-loopback or non-test database.');
url.searchParams.set('sslmode','disable'); // loopback disposable database only
const owner=new Pool({connectionString:url.toString(),max:2});
const role='spotera_load_app';
const testPassword=crypto.randomUUID();
const appUrl=new URL(url);appUrl.username=role;appUrl.password=testPassword;
process.env.SPOTERA_DATABASE_URL=appUrl.toString();
process.env.SPOTERA_COMMERCE_BACKEND='postgres';
process.env.VERCEL_ENV='production'; // exercises the exact production namespace policy in the isolated database
process.env.ADMIN_SESSION_SECRET='isolated-load-test-session-secret';
process.env.ADMIN_EMAIL='owner@example.invalid';
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.STRIPE_RESTRICTED_KEY;
delete process.env.STRIPE_WEBHOOK_SECRET;
function bounded(name:string,defaultValue:number,max:number){const n=Number(process.env[name]||defaultValue);assert.ok(Number.isInteger(n)&&n>=1&&n<=max,name+' is outside the isolated test limit');return n}
const users=bounded('SPOTERA_LOAD_USERS',10000,100000), requests=bounded('SPOTERA_LOAD_REQUESTS',10000,users), concurrency=bounded('SPOTERA_LOAD_CONCURRENCY',100,1000);
const fixture=(i:number)=>({id:'load-user-'+i,email:'load-user-'+i+'@example.invalid',name:'Synthetic customer',hash:'fixture-hash',role:'CUSTOMER' as const,refundPoints:10000});
const accountScope=(i:number)=>({users:by(eq('id',fixture(i).id))});
const server=createServer((req,res)=>void handler(req,res).catch(()=>{res.statusCode=500;res.end()}));
const percentile=(values:number[],p:number)=>values[Math.min(values.length-1,Math.ceil(values.length*p)-1)];
async function wave(total:number,n:number,fn:(i:number)=>Promise<void>){
 let next=0;await Promise.all(Array.from({length:n},async()=>{for(;;){const i=next++;if(i>=total)return;await fn(i)}}));
}
async function setup(){
 const check=await owner.query("select current_database() as name,to_regnamespace('spotera') as existing");
 assert.equal(check.rows[0].name,'spotera_load_test');assert.equal(check.rows[0].existing,null,'Use a fresh database');
 await owner.query(readFileSync('db/commerce-postgres.sql','utf8'));
 await owner.query(readFileSync('db/commerce-scale-indexes.sql','utf8'));
 await owner.query(`create role ${role} login password '${testPassword}' nosuperuser nocreatedb nocreaterole nobypassrls`);
 await owner.query(`grant usage on schema spotera to ${role}`);
 for(const t of ['users','bookings','family_requests','family_quotes','merchant_applications','partner_tickets','request_limits']){
   await owner.query(`grant select,insert,update,delete on spotera.${t} to ${role}; create policy app_rw on spotera.${t} for all to ${role} using(environment='production') with check(environment='production')`);
 }
 for(const t of ['audit_logs','points_ledger','verified_ratings','payment_reversals','migration_state']){
   await owner.query(`grant select,insert on spotera.${t} to ${role}; create policy app_read on spotera.${t} for select to ${role} using(environment='production'); create policy app_insert on spotera.${t} for insert to ${role} with check(environment='production')`);
 }
 await owner.query("insert into spotera.users(environment,id,data) select 'production','load-user-'||i,jsonb_build_object('id','load-user-'||i,'email','load-user-'||i||'@example.invalid','name','Synthetic customer','hash','fixture-hash','role','CUSTOMER','refundPoints',10000) from generate_series(1,$1::int) i",[users]);
 await owner.query("insert into spotera.bookings(environment,id,data) select 'production','load-book-'||i,jsonb_build_object('id','load-book-'||i,'userId','load-user-'||((i-1)%$1::int+1),'dealId','offer-'||(i%100),'businessId','test-venue','date','2030-01-02','timeSlot','12:00','status','pending_payment','paymentStatus','unpaid','bookingCode','','createdAt','2029-12-31T00:00:00Z') from generate_series(1,$1::int*2) i",[users]);
 await owner.query("insert into spotera.migration_state(environment,source_checksum,source_counts) values('production','synthetic-load-fixture','{}')");
 await owner.query('analyze spotera.users; analyze spotera.bookings');
}
async function main(){
 await setup();
 const db=await dbPool().query('select version(),current_user');assert.equal(db.rows[0].current_user,role);
 console.log('DATABASE '+db.rows[0].version);
 const plan=await dbPool().query("explain select data from spotera.bookings where environment='production' and lookup_user_id='load-user-1'");
 assert.match(JSON.stringify(plan.rows),/spotera_lookup_bookings_user_id/);
 // Bounded concurrent signed-in customer sessions with distinct synthetic users.
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const address=server.address();assert.ok(address&&typeof address!=='string');
 const base='http://127.0.0.1:'+address.port;
 const stages=process.env.SPOTERA_PROGRESSIVE==='1'?[...new Set([5,25,50,100,200,concurrency].filter(n=>n<=concurrency))]:[concurrency];
 for(const parallel of stages){
 const samples=parallel===concurrency?requests:Math.min(requests,Math.max(250,parallel*20));
 const latencies:number[]=[];let errors=0;const examples:string[]=[];
 const start=performance.now();
 await wave(samples,parallel,async i=>{
   const a=fixture(i+1),path=i%2===0?'/api/auth/me':'/api/bookings';
   const before=performance.now();
   try{
     const response=await fetch(base+path,{headers:{cookie:'spotera_account='+accountCookie(a)},signal:AbortSignal.timeout(15000)});
     const body=await response.json();assert.equal(response.status,200);
     if(path==='/api/auth/me'){assert.equal(body.authenticated,true);assert.equal(body.user.id,a.id);}
     else{assert.equal(body.bookings.length,2);assert.ok(body.bookings.every((b:any)=>b.userId===a.id&&b.bookingCode===''));}
   }catch(e){errors++;if(examples.length<5)examples.push(String(e).slice(0,200));}
   finally{latencies.push(performance.now()-before);}
 });
 const secs=(performance.now()-start)/1000;latencies.sort((a,b)=>a-b);
 console.log('HTTP_LOAD '+JSON.stringify({users,bookings:users*2,requests:samples,concurrency:parallel,peakProcessMiB:+(process.resourceUsage().maxRSS/1024).toFixed(1),errors,seconds:+secs.toFixed(2),requestsPerSecond:+(samples/secs).toFixed(1),p50Ms:+percentile(latencies,.5).toFixed(1),p95Ms:+percentile(latencies,.95).toFixed(1),p99Ms:+percentile(latencies,.99).toFixed(1),examples}));
 assert.equal(errors,0);
 }
 // Shared rate-limit: exactly five failures over 100 simultaneous requests.
 const quotaNow=Date.now();
 const quota=await Promise.all(Array.from({length:100},()=>reserveLoginAttempt('load-test-key',quotaNow,5)));
 const granted=quota.filter(Boolean);assert.equal(granted.length,5);await granted[0]!.release();await granted[0]!.release();
 assert.ok(await reserveLoginAttempt('load-test-key',quotaNow,5));assert.equal(await reserveLoginAttempt('load-test-key',quotaNow,5),null);
 console.log('RATE_LIMIT '+JSON.stringify({attempts:100,allowed:5,blocked:95,doubleReleaseSafe:true}));
 // Contention test: independent accounts compete for exactly ten places and pay with synthetic points.
 const now=Date.parse('2030-01-01T00:00:00Z'),date='2030-01-02',timeSlot='12:00';
 const deal={id:'load-contest',businessId:'test-venue',title:'Fixture',businessName:'Test venue',discountPrice:50,priceMode:'guest',bookingSlotCapacity:10,bookingTimeSlots:[timeSlot],expiryDate:'2030-12-31',isPublished:true};
 let sold=0,rejected=0;const ids:string[]=[];const unexpected:string[]=[];
 await wave(50,50,async i=>{
   const a=fixture(i+1);
   try{
     const booking=await transactPostgres(state=>{const actor=state.users[0];const b=reserve(state,actor,deal,{date,timeSlot,childrenCount:1,refundPolicyVersion:'points-v1'},now);return payWithPoints(state,b.id,actor,now)}, {...accountScope(i+1),bookings:by(eq('dealId',deal.id),eq('date',date),eq('timeSlot',timeSlot)),auditLogs:append(),pointsLedger:append()});
     sold++;ids.push(booking.id);
   }catch(e){if(e instanceof CommerceError&&e.status===409)rejected++;else unexpected.push(String(e));}
 });
 const confirmed=(await readPostgres({bookings:by(eq('dealId',deal.id))})).bookings;
 console.log('BOOKING_CONTENTION '+JSON.stringify({attempts:50,capacity:10,confirmed:sold,rejected,unexpected,stored:confirmed.length}));
 assert.equal(sold,10);assert.equal(rejected,40);assert.equal(unexpected.length,0);assert.equal(confirmed.length,10);assert.equal(new Set(confirmed.map(b=>b.bookingCode)).size,10);
 // Redeeming the same paid voucher concurrently is single-use.
 const sample=confirmed[0],redeemNow=Date.parse('2030-01-02T08:00:00Z');
 const results=await Promise.allSettled(Array.from({length:20},()=>transactPostgres(state=>redeem(state,{id:'merchant-fixture',role:'PARTNER',businessId:'test-venue'},sample.bookingCode,redeemNow),{bookings:by(eq('bookingCode',sample.bookingCode)),auditLogs:append()})));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.ok(results.filter(r=>r.status==='rejected').every(r=>r.status==='rejected'&&r.reason instanceof CommerceError&&r.reason.status===409));
 // Cancellation credits once, restoring exact points.
 const b=confirmed[1];const cancelScope={users:by(eq('id',b.userId)),bookings:by(eq('id',b.id)),auditLogs:append(),pointsLedger:append()};
 const cancellation=await Promise.allSettled(Array.from({length:20},()=>transactPostgres(state=>cancel(state,state.users[0],b.id,now),cancelScope)));
 const persisted=await readPostgres({users:by(eq('id',b.userId)),bookings:by(eq('id',b.id)),pointsLedger:by(eq('userId',b.userId))});
 assert.equal(persisted.users[0].refundPoints,10000);assert.equal(persisted.bookings[0].status,'cancelled');assert.equal(persisted.pointsLedger?.filter(l=>l.type==='cancellation_credit').length,1);
 console.log('VOUCHER_REFUND '+JSON.stringify({redemptionAttempts:20,successfulRedemptions:1,cancelAttempts:20,successfulCancelResponses:cancellation.filter(r=>r.status==='fulfilled').length,refundCredits:1,restoredPoints:10000}));
 // Reports must remain bounded and merchant-scoped, with full-data totals.
 const accountResult=await accountPage('',0),bookingResult=await bookingReport(null,'','all',0);
 assert.equal(accountResult.accounts.length,Math.min(100,users));
 assert.equal(bookingResult.bookings.length,Math.min(100,users*2+10));
 assert.equal(bookingResult.stats.totalBookings,users*2+10);
 assert.equal((await bookingReport('unrelated-merchant','','all',0)).stats.totalBookings,0);
 // Prove merchant isolation and UAE day boundaries against non-zero synthetic card totals.
 const salesFixtures=[['2030-01-30T19:59:00Z',20],['2030-01-23T19:59:00Z',10],['2030-01-30T20:00:00Z',50]];
 for(const [stamp,amount] of salesFixtures){
   const id='sale-'+amount;
   await owner.query("insert into spotera.bookings(environment,id,data) values ('production',$1,$2)",[id,JSON.stringify({id,businessId:'reports',status:'confirmed',paymentStatus:'paid',paidAt:stamp,totalPrice:amount})]);
 }
 for(const [from,expected,days] of [['2030-01-24',20,7],['2030-01-01',30,30],['2030-01-31',50,1]] as const){
   const result=await salesReport('reports',from,days===1?from:'2030-01-30','00:00','23:59');
   assert.equal(result?.total,expected);assert.equal(result?.current.length,days);
 }
 assert.equal((await salesReport('other','2030-01-01','2030-01-31','00:00','23:59'))?.total,0);
 assert.equal(await salesReport('reports','2030-02-30','2030-03-01','00:00','23:59'),null);
 console.log('SALES 7-day, 30-day, custom range, UAE midnight, invalid date and merchant isolation passed');
 const sec=await securityReport();assert.equal(sec.businessAccess,true);assert.equal(sec.unpaidPasses,true);
 assert.equal((await salesReport(null,'2029-12-01','2030-01-02','00:00','23:59'))?.total,0);
 assert.ok((await auditPage(null,null,null,'owner@example.invalid',200)).length<=200);
 console.log('REPORTS '+JSON.stringify({accountsPerPage:accountResult.accounts.length,bookingsPerPage:bookingResult.bookings.length,totalBookings:bookingResult.stats.totalBookings,merchantIsolation:true,security:sec}));
 // Customer authentication must work independently of the owner and CMS credentials.
 delete process.env.ADMIN_PASSWORD_HASH;
 const post=(path:string,data:object,cookie='',origin=base.replace('http:','https:'))=>fetch(base+path,{
   method:'POST',headers:{'content-type':'application/json',cookie,origin},body:JSON.stringify(data)
 });
 const data={email:'new@example.invalid',name:'Test Customer',password:crypto.randomUUID()};
 assert.equal((await post('/api/auth/register',data,'','https://untrusted.invalid')).status,403);
 const registered=await post('/api/auth/register',{...data,role:'ADMIN'});
 assert.equal(registered.status,200);
 const registration=await registered.json();
 assert.equal(registration.user.role,'CUSTOMER');assert.equal(registration.user.hash,undefined);
 assert.equal((await post('/api/auth/register',data)).status,409);
 assert.equal((await post('/api/auth/login',{...data,password:'wrong'})).status,401);
 const login=await post('/api/auth/login',data);assert.equal(login.status,200);
 const header=login.headers.getSetCookie()[0];
 assert.match(header,/HttpOnly; Secure; SameSite=Strict/);
 const cookie=header.split(';')[0];
 const me=async(value:string)=>(await fetch(base+'/api/auth/me',{headers:{cookie:value}})).json();
 assert.equal((await me(cookie)).user.id,registration.user.id);
 assert.equal((await me(cookie+'x')).authenticated,false);
 const health=await (await fetch(base+'/api/health')).json();
 assert.equal(health.databaseReady,true);assert.equal(health.accountsConfigured,true);
 assert.equal(health.paymentsConfigured,false);
 assert.equal((await post('/api/payments/verify',{sessionId:'cs_test_fixture12345'})).status,401);
 assert.equal((await post('/api/payments/verify',{sessionId:'cs_test_fixture12345'},cookie)).status,404);
 assert.equal((await post('/api/bookings',{expectedAmountMinor:5000},cookie)).status,503);
 assert.equal((await post('/api/bookings',{expectedAmountMinor:5000,usePoints:true},cookie)).status,503);
 assert.equal((await post('/api/bookings/cancel',{id:'load-book-1'},cookie)).status,403);
 assert.equal((await post('/api/vouchers/redeem',{code:'synthetic'},cookie)).status,403);
 assert.equal((await post('/api/vip/test',{start:true},cookie)).status,403);
 console.log('ACCESS database ready, unauthorized checkout, payment off, cross-account cancellation, redemption and VIP blocked');
 const logout=await post('/api/auth/logout',{},cookie);
 assert.match(logout.headers.getSetCookie().join(' '),/spotera_account=;.*Max-Age=0/);
 assert.equal((await me('')).authenticated,false);
 console.log('AUTH registration, duplicate, role isolation, origin, login, cookie, tampering and logout passed');
 console.log('PASS: isolated HTTP, PostgreSQL, rate limits, booking capacity, redemption and refunds');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{server.closeAllConnections();server.close();await dbPool().end().catch(()=>{});await owner.end()});
