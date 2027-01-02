import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Pool} from 'pg';
import {importSnapshot,readRows,by,eq,append,transactWithPool,fullScope} from '../src/server/postgresCommerce';
import {emptyCommerce,reserve,confirmPaidBooking,redeem,CommerceError,type Account} from '../src/server/commerce';

// Never run against a remote or production DB. CI supplies an ephemeral PostgreSQL 17 service.
const connectionString=process.env.SPOTERA_ISOLATED_TEST_DB;
test('PostgreSQL concurrency: 32 simultaneous scans of one ticket, 64 distinct simultaneous scans', {skip:!connectionString,timeout:60000},async()=>{
 const connection=new URL(connectionString!);
 assert.equal(connection.hostname,'127.0.0.1');
 assert.equal(connection.pathname,'/spotera_test');
 assert.notEqual(process.env.VERCEL_ENV,'production');
 const pool=new Pool({connectionString,max:3,connectionTimeoutMillis:10000,statement_timeout:15000});
 const ddl=readFileSync('db/commerce-postgres.sql','utf8')+readFileSync('db/commerce-scale-indexes.sql','utf8');
 const now=Date.parse('2030-01-02T08:00:00Z'),actor={id:'merchant',role:'PARTNER',businessId:'test-venue'};
 const customer:Account={id:'test-customer',name:'Synthetic customer',email:'test@example.invalid',role:'CUSTOMER',hash:'synthetic'};
 const deal={id:'offer',businessId:'test-venue',businessName:'Synthetic venue',title:'QA offer',discountPrice:10,priceMode:'guest',bookingTimeSlots:['12:00'],expiryDate:'2030-12-31',isPublished:true,bookingSlotCapacity:1000};
 const input={date:'2030-01-02',timeSlot:'12:00',childrenCount:1,refundPolicyVersion:'points-v1'};
 try{
  await pool.query(ddl);
  const state=emptyCommerce();state.users.push(customer);
  const codes:string[]=[];
  for(let i=0;i<65;i++){
   const b=reserve(state,customer,deal,input,now);
   assert.equal(b.bookingCode,'');
   b.checkoutSessionId='cs_test_'+i;
   confirmPaidBooking(state,b.id,{sessionId:b.checkoutSessionId,amountMinor:1000,currency:'aed',paymentStatus:'paid'},now);
   assert.equal(b.qrCodeData,b.bookingCode);codes.push(b.bookingCode);
  }
  assert.equal(new Set(codes).size,65);
  const client=await pool.connect();
  try{await client.query('begin');await importSnapshot(client,state,'sandbox');await client.query('commit')}
  catch(error){await client.query('rollback');throw error}finally{client.release()}
  const scan=(code:string)=>transactWithPool(pool,s=>redeem(s,actor,code,now),{bookings:by(eq('bookingCode',code)),auditLogs:append()});
  await assert.rejects(transactWithPool(pool,s=>redeem(s,{...actor,businessId:'wrong-venue'},codes[0],now),{bookings:by(eq('bookingCode',codes[0])),auditLogs:append()}), (e:unknown)=>e instanceof CommerceError&&e.status===404);
  const start=performance.now();
  const duplicate=await Promise.allSettled(Array.from({length:32},()=>scan(codes[0])));
  assert.equal(duplicate.filter(x=>x.status==='fulfilled').length,1);
  for(const x of duplicate)if(x.status==='rejected'){assert.ok(x.reason instanceof CommerceError);assert.match(x.reason.message,/redeemed/);}
  const distinct=await Promise.all(codes.slice(1).map(scan));
  assert.equal(new Set(distinct.map(x=>x.id)).size,64);
  assert.ok(distinct.every(x=>x.status==='redeemed'));
  const saved=await readRows(pool,fullScope,'sandbox');
  assert.equal(saved.bookings.filter(b=>b.status==='redeemed').length,65);
  assert.equal(saved.auditLogs.filter(a=>a.action==='VOUCHER_REDEEMED').length,65);
  console.log('Postgres parallel scan QA: 32 duplicate requests, exactly 1 accepted; 64 unique requests, all accepted; 65 audit records; elapsed '+Math.round(performance.now()-start)+'ms on isolated CI.');
 }finally{await pool.end()}
});
