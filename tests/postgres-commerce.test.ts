import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {importSnapshot,canonicalChecksum,readRows,writeChanges,by,eq,append,fullScope,ensureImported,recordCounts,databaseFailureKind} from '../src/server/postgresCommerce';
import {emptyCommerce,reserve,cancel,payWithPoints,redeem} from '../src/server/commerce';
const ddl=readFileSync('db/commerce-postgres.sql','utf8')+readFileSync('db/commerce-scale-indexes.sql','utf8');
const fixture={id:'u1',role:'CUSTOMER' as const,email:'test@example.invalid',name:'Test',hash:'fixture',refundPoints:10000};
test('Postgres schema preserves exact account, wallet, booking and audit contents; repeated import does not overwrite rows',async()=>{
 const db=new PGlite();try{
  await db.exec(ddl);
  const state=emptyCommerce();state.users.push(fixture);
  state.bookings.push({id:'b1',userId:'u1',businessId:'venue',dealId:'d',date:'2030-01-02',timeSlot:'12:00',status:'confirmed',paymentStatus:'paid',bookingCode:'SP-fixture',amountMinor:1000});
  state.pointsLedger=[{id:'l1',userId:'u1',bookingId:'old',type:'cancellation_credit',points:10000}];state.auditLogs=[{id:'a1',at:'2026-01-01T00:00:00Z',action:'test'}];
  await assert.rejects(ensureImported(db,'production'));
  const imported=await db.transaction(async tx=>importSnapshot(tx,state,'production'));
  assert.equal(imported.checksum,canonicalChecksum(state));await ensureImported(db,'production');
  assert.deepEqual(recordCounts(await readRows(db,fullScope,'production')),recordCounts(state));
  assert.equal(canonicalChecksum(await readRows(db,fullScope,'production')),canonicalChecksum(state));
  assert.equal((await db.transaction(async tx=>importSnapshot(tx,state,'production'))).alreadyImported,true);
  assert.equal((await readRows(db,fullScope,'sandbox')).users.length,0);
  assert.equal((await readRows(db,{users:by(eq('id','u1'))},'production')).users[0].email,fixture.email);
  const different=structuredClone(state);different.users[0].refundPoints=1;await assert.rejects(db.transaction(tx=>importSnapshot(tx,different,'production')),/SOURCE_CHANGED/);
 }finally{await db.close()}
});
test('scoped database mutations preserve unrelated rows, enforce unique voucher and append-only ledger',async()=>{
 const db=new PGlite();try{
  await db.exec(ddl);const state=emptyCommerce();state.users.push(fixture,{...fixture,id:'u2',email:'other@example.invalid'});
  await db.transaction(tx=>importSnapshot(tx,state,'sandbox'));
  const scope={users:by(eq('id','u1')),bookings:by(eq('dealId','d'),eq('date','2030-01-02'),eq('timeSlot','12:00')),pointsLedger:append(),auditLogs:append()};
  const now=Date.parse('2030-01-01T00:00:00Z');
  const deal={id:'d',businessId:'venue',title:'Test',businessName:'Venue',discountPrice:50,priceMode:'guest',bookingSlotCapacity:1,bookingTimeSlots:['12:00'],expiryDate:'2030-12-31',isPublished:true};
  const input={date:'2030-01-02',timeSlot:'12:00',childrenCount:1,refundPolicyVersion:'points-v1'};
  let id='';
  await db.transaction(async tx=>{const before=await readRows(tx,scope,'sandbox');const after=structuredClone(before);const b=reserve(after,after.users[0],deal,input,now);id=b.id;payWithPoints(after,id,after.users[0],now);await writeChanges(tx,before,after,scope,'sandbox')});
  assert.equal((await readRows(db,{users:by(eq('id','u2'))},'sandbox')).users[0].refundPoints,10000);
  const loaded=await readRows(db,scope,'sandbox');assert.equal(loaded.users[0].refundPoints,5000);assert.equal(loaded.bookings[0].paymentStatus,'paid_points');
  assert.throws(()=>reserve(loaded,loaded.users[0],deal,input,now),/Not enough availability/);
  await assert.rejects(db.query("insert into spotera.bookings(environment,id,data) values('sandbox','duplicate',$1::jsonb)",[JSON.stringify(loaded.bookings[0])]));
  const cancelScope={users:{related:{collection:'bookings' as const,field:'userId',match:[eq('id',id)]}},bookings:by(eq('id',id)),auditLogs:append(),pointsLedger:append()};
  await db.transaction(async tx=>{const before=await readRows(tx,cancelScope,'sandbox');const after=structuredClone(before);cancel(after,after.users[0],id,now);await writeChanges(tx,before,after,cancelScope,'sandbox')});
  const full=await readRows(db,fullScope,'sandbox');assert.equal(full.users.find(u=>u.id==='u1')?.refundPoints,10000);assert.equal(full.pointsLedger?.length,2);assert.equal(full.bookings[0].bookingCode,'');
  const altered=structuredClone(full);altered.pointsLedger![0].points=999;await assert.rejects(db.transaction(tx=>writeChanges(tx,full,altered,fullScope,'sandbox')),/IMMUTABLE/);
 }finally{await db.close()}
});
test('indexed scoped access stays bounded for synthetic catalogue growth',async()=>{
 const db=new PGlite();try{await db.exec(ddl);
  await db.exec("insert into spotera.users(environment,id,data) select 'sandbox','user-'||i,jsonb_build_object('id','user-'||i,'email','user-'||i||'@example.invalid','name','Test','hash','fixture','role','CUSTOMER') from generate_series(1,20000) i");
  await db.exec("insert into spotera.bookings(environment,id,data) select 'sandbox','book-'||i,jsonb_build_object('id','book-'||i,'userId','user-'||i,'dealId','offer-'||(i%100),'date','2030-01-01','timeSlot','12:00') from generate_series(1,20000) i");
  for(let i=1;i<=100;i++){const result=await readRows(db,{users:by(eq('id','user-'+i)),bookings:by(eq('userId','user-'+i))},'sandbox');assert.equal(result.users.length,1);assert.equal(result.bookings.length,1);assert.equal(result.auditLogs.length,0)}
  const plan=await db.query("explain select data from spotera.bookings where environment='sandbox' and lookup_user_id='user-1'");assert.match(JSON.stringify(plan.rows),/spotera_lookup_bookings_user_id/);
 }finally{await db.close()}
});

test('database diagnostics classify failures without exposing raw error messages or credentials',()=>{assert.equal(databaseFailureKind(Object.assign(new Error('private host secret'),{code:'28P01'})),'authentication');assert.equal(databaseFailureKind(Object.assign(new Error('private host'),{code:'ENETUNREACH'})),'network');assert.equal(databaseFailureKind(new Error('DATABASE_NOT_IMPORTED')),'not_imported');assert.equal(databaseFailureKind(new Error('postgres://user:password@host')),'other');});

test('single-statement scoped snapshot preserves isolation, order, empty append scopes and migration guard',async()=>{
 const {readScopedSnapshot,isScopedSnapshot}=await import('../src/server/postgresCommerce');
 const db=new PGlite();
 try{
  await db.exec(ddl);
  await assert.rejects(readScopedSnapshot(db,{users:by(eq('id','u1'))},'production'),/DATABASE_NOT_IMPORTED/);
  const state=emptyCommerce();
  state.users.push(fixture,{...fixture,id:'u2',email:'second@example.invalid'});
  state.bookings.push({id:'b1',userId:'u1',businessId:'venue',createdAt:'2026-01-01T00:00:00Z'},{id:'b2',userId:'u1',businessId:'venue',createdAt:'2026-02-01T00:00:00Z'},{id:'private',userId:'u2',businessId:'other',createdAt:'2026-03-01T00:00:00Z'});
  await db.transaction(tx=>importSnapshot(tx,state,'production'));
  let calls=0;
  const scope={users:{related:{collection:'bookings' as const,field:'userId',match:[eq('id','b1')]}},bookings:{...by(eq('userId','u1')),limit:1},pointsLedger:append()};
  assert.equal(isScopedSnapshot(scope),true);assert.equal(isScopedSnapshot(fullScope),false);
  const result=await readScopedSnapshot({query:async(sql,params)=>{calls++;return db.query(sql,params)}},scope,'production');
  assert.equal(calls,1);assert.deepEqual(result,await readRows(db,scope,'production'));assert.equal(result.bookings[0].id,'b2');assert.equal(result.users[0].id,'u1');assert.deepEqual(result.pointsLedger,[]);
  await assert.rejects(readScopedSnapshot(db,scope,'sandbox'),/DATABASE_NOT_IMPORTED/);
 }finally{await db.close()}
});
