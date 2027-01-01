import {Pool,type PoolClient} from 'pg';
import {createHash} from 'node:crypto';
import type {Commerce} from './commerce.js';

export const tables={
 users:'users',bookings:'bookings',auditLogs:'audit_logs',pointsLedger:'points_ledger',familyRequests:'family_requests',familyQuotes:'family_quotes',verifiedRatings:'verified_ratings',merchantApplications:'merchant_applications',partnerTickets:'partner_tickets',paymentReversals:'payment_reversals',
} as const;
export type Collection=keyof typeof tables;
type Condition={field:string;value:string};
export type Filter={where?:Condition[];limit?:number;related?:{collection:Collection;field:string;targetField?:string;match:Condition[];limit?:number}};
export type Scope=Partial<Record<Collection,Filter>>;
type Row={id:string;data:any};
export interface Queryable {query(sql:string,params?:any[]):Promise<{rows:any[];rowCount?:number|null}>}
const keys=Object.keys(tables) as Collection[];
const appendOnly=new Set<Collection>(['auditLogs','pointsLedger','paymentReversals','verifiedRatings']);
const fields=new Set(['id','email','userId','businessId','ownerId','bookingId','requestId','intent','eventId','paymentIntentId','checkoutSessionId','bookingCode','dealId','date','timeSlot','status','city','actorId']);
export const envName=()=>process.env.VERCEL_ENV==='production'?'production':'sandbox';
export const usingPostgres=()=>process.env.SPOTERA_COMMERCE_BACKEND==='postgres';
export const eq=(field:string,value:unknown):Condition=>{if(!fields.has(field)||typeof value!=='string'||value.length>512)throw new Error('INVALID_DATABASE_FILTER');return {field,value}};
export const by=(...where:Condition[]):Filter=>({where});
export const append=():Filter=>({limit:0});
export const fullScope:Scope=Object.fromEntries(keys.map(k=>[k,{}]));
// Fixed categories only: never expose connection strings, hosts, raw messages or credentials.
export function databaseFailureKind(error:unknown){
 const code=(error as {code?:unknown}|null)?.code;
 const message=error instanceof Error?error.message:'';
 if(message==='DATABASE_URL_MISSING')return 'missing_configuration';
 if(message==='DATABASE_NOT_IMPORTED')return 'not_imported';
 if(code==='28P01'||code==='28000')return 'authentication';
 if(code==='ENOTFOUND'||code==='EAI_AGAIN'||code==='ENETUNREACH'||code==='ECONNREFUSED'||code==='ECONNRESET'||code==='ETIMEDOUT'||message==='timeout exceeded when trying to connect')return 'network';
 if(code==='SELF_SIGNED_CERT_IN_CHAIN'||code==='DEPTH_ZERO_SELF_SIGNED_CERT'||code==='UNABLE_TO_VERIFY_LEAF_SIGNATURE'||code==='UNABLE_TO_GET_ISSUER_CERT_LOCALLY'||code==='CERT_HAS_EXPIRED')return 'tls';
 if(code==='42P01'||code==='3F000'||code==='42501')return 'schema_or_permissions';
 return 'other';
}
let lastDatabaseWarning=0;
export function reportDatabaseFailure(error:unknown){
 const now=Date.now();
 if(now-lastDatabaseWarning<60000)return;
 lastDatabaseWarning=now;
 console.warn('Spotera database health:',databaseFailureKind(error));
}
// Public CA downloaded from the official Supabase certificate endpoint:
// https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt
const SUPABASE_POOLER_CA=`-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----`;
// pg parses URL parameters after explicit connection options. Keep remote
// certificate validation under server control, including for sslmode=require.
export function databaseOptions(raw:string){
 const url=new URL(raw);
 if(!['postgres:','postgresql:'].includes(url.protocol))throw new Error('INVALID_DATABASE_URL');
 const local=['127.0.0.1','localhost','[::1]'].includes(url.hostname);
 const localPlain=local&&url.searchParams.get('sslmode')==='disable';
 for(const key of [...url.searchParams.keys()]){
   if(/^(ssl|uselibpqcompat|host|port|connectionString)/i.test(key))url.searchParams.delete(key);
 }
 const ssl=localPlain?false:url.hostname.endsWith('.pooler.supabase.com')
   ?{rejectUnauthorized:true,ca:SUPABASE_POOLER_CA}:{rejectUnauthorized:true};
 return {connectionString:url.toString(),ssl};
}
let pool:Pool|undefined;
export function dbPool(){
 const connectionString=process.env.SPOTERA_DATABASE_URL||process.env.DATABASE_URL;
 if(!connectionString)throw new Error('DATABASE_URL_MISSING');
 if(!pool){
   // Supabase's managed pooler uses its own published CA; keep hostname and certificate checks enabled.
   pool=new Pool({...databaseOptions(connectionString),max:3,connectionTimeoutMillis:7000,idleTimeoutMillis:10000,statement_timeout:12000,application_name:'spotera-commerce'});pool.on('error',reportDatabaseFailure);
 }
 return pool;
}
// Generated lookup columns let the production RLS role use ordinary btree equality indexes.
const lookupColumns:Partial<Record<Collection,Record<string,string>>> = {
 users:{email:'lookup_email'},
 bookings:{userId:'lookup_user_id',businessId:'lookup_business_id',dealId:'lookup_deal_id',date:'lookup_booking_date',timeSlot:'lookup_time_slot',bookingCode:'lookup_booking_code',checkoutSessionId:'lookup_checkout_session_id',paymentIntentId:'lookup_payment_intent_id'},
 pointsLedger:{userId:'lookup_user_id'},familyRequests:{ownerId:'lookup_owner_id'},familyQuotes:{requestId:'lookup_request_id',businessId:'lookup_business_id'},
 partnerTickets:{businessId:'lookup_business_id'},verifiedRatings:{dealId:'lookup_deal_id'},paymentReversals:{intent:'lookup_intent'}
};
function fieldSql(collection:Collection,field:string,alias:string){
 if(!fields.has(field))throw new Error('INVALID_DATABASE_FIELD');
 if(field==='id')return alias+'.id';
 const column=lookupColumns[collection]?.[field];
 if(column)return alias+'.'+column;
 return field==='email'?'lower('+alias+".data->>'email')":alias+".data->>'"+field+"'";
}
function empty():Commerce{return {users:[],bookings:[],auditLogs:[]}}
function identifier(k:Collection,d:any){const id=k==='verifiedRatings'?d.bookingId:k==='paymentReversals'?d.eventId:d.id;if(typeof id!=='string'||!id||id.length>256)throw new Error('INVALID_ROW_ID');return id}
export function recordCounts(state:Commerce){return Object.fromEntries(keys.map(k=>[k,(state[k]||[]).length]))}
export function canonicalChecksum(state:Commerce){
 const records=keys.map(k=>[k,(state[k]||[]).map((d:any)=>[identifier(k,d),canonical(d)]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))]);
 return createHash('sha256').update(JSON.stringify(records)).digest('hex');
}
function canonical(value:any):any{if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>[k,canonical(value[k])]));return value}
// Keep all predicates parameterized and shared by transactional and snapshot reads.
function selectedSql(k:Collection,filter:Filter,args:any[]){
 if(filter.limit===0)return 'select null::text as id,null::jsonb as data where false';
 let query='select r.id,r.data from spotera.'+tables[k]+' r where r.environment=$1';
 for(const c of filter.where||[]){args.push(c.value);query+=' and '+fieldSql(k,c.field,'r')+'=$'+args.length}
 if(filter.related){
  const rel=filter.related;query+=' and '+fieldSql(k,rel.targetField||'id','r')+' in (select '+fieldSql(rel.collection,rel.field,'z')+' from spotera.'+tables[rel.collection]+' z where z.environment=$1';
  for(const c of rel.match){args.push(c.value);query+=' and '+fieldSql(rel.collection,c.field,'z')+'=$'+args.length}
  if(rel.limit!==undefined){
   if(!Number.isInteger(rel.limit)||rel.limit<1||rel.limit>10000)throw new Error('INVALID_LIMIT');
   args.push(rel.limit);query+=" order by coalesce(z.data->>'createdAt',z.data->>'at','') desc,z.id limit $"+args.length;
  }
  query+=')';
 }
 query+=" order by coalesce(r.data->>'createdAt',r.data->>'at','') desc,r.id";
 if(filter.limit!==undefined){if(!Number.isInteger(filter.limit)||filter.limit<0||filter.limit>10000)throw new Error('INVALID_LIMIT');args.push(filter.limit);query+=' limit $'+args.length}
 return query;
}
async function selected(client:Queryable,k:Collection,filter:Filter,environment:string):Promise<Row[]>{
 if(filter.limit===0)return [];
 const args:any[]=[environment];
 return (await client.query(selectedSql(k,filter,args),args)).rows;
}
export async function readRows(client:Queryable,scope:Scope,environment=envName()){
 const state=empty();for(const k of keys){if(scope[k]!==undefined)(state as any)[k]=(await selected(client,k,scope[k]!,environment)).map(r=>r.data)}return state;
}
export async function ensureImported(client:Queryable,environment=envName()){
 if(!(await client.query('select 1 from spotera.migration_state where environment=$1',[environment])).rows.length)throw new Error('DATABASE_NOT_IMPORTED');
}
// One SQL statement is an atomic, consistent MVCC snapshot. For scoped reads it
// replaces BEGIN + migration guard + N SELECTs + COMMIT, without caching private
// account data or skipping the migration guard. Do not aggregate unbounded admin
// exports into a single giant JSON object; keep their existing transaction path.
export function isScopedSnapshot(scope:Scope){
 return keys.every(k=>{const f=scope[k];return f===undefined||f.limit!==undefined||!!f.where?.length||!!f.related});
}
export async function readScopedSnapshot(client:Queryable,scope:Scope,environment=envName()){
 const args:any[]=[environment];
 const columns=["exists(select 1 from spotera.migration_state where environment=$1) as imported"];
 const collections=keys.filter(k=>scope[k]!==undefined);
 for(const k of collections){const sql=selectedSql(k,scope[k]!,args);
  columns.push(`(select coalesce(jsonb_agg(s.data order by coalesce(s.data->>'createdAt',s.data->>'at','') desc,s.id),'[]'::jsonb) from (${sql}) s) as "${k}"`);
 }
 const row=(await client.query('select '+columns.join(','),args)).rows[0];
 if(!row?.imported)throw new Error('DATABASE_NOT_IMPORTED');
 const state=empty();
 for(const k of collections)(state as any)[k]=row[k]||[];
 return state;
}
export async function readPostgres(scope=fullScope){
 const p=dbPool();
 if(isScopedSnapshot(scope))return readScopedSnapshot(p,scope);
 const c=await p.connect();try{await c.query('begin isolation level repeatable read read only');await ensureImported(c);const state=await readRows(c,scope);await c.query('commit');return state}catch(e){await c.query('rollback').catch(()=>{});throw e}finally{c.release()}
}
export async function writeChanges(client:Queryable,before:Commerce,after:Commerce,scope:Scope,environment=envName()){
 for(const k of keys){
  const old=new Map((before[k]||[]).map((d:any)=>[identifier(k,d),JSON.stringify(canonical(d))]));
  const next=(after[k]||[]) as any[];
  if(scope[k]===undefined&&next.length)throw new Error('UNDECLARED_WRITE_SCOPE:'+k);
  const seen=new Set<string>();
  for(const d of next){const id=identifier(k,d);if(seen.has(id))throw new Error('DUPLICATE_ROW');seen.add(id);const json=JSON.stringify(canonical(d));if(old.get(id)===json)continue;
   if(old.has(id)){if(appendOnly.has(k))throw new Error('IMMUTABLE_RECORD');await client.query('update spotera.'+tables[k]+' set data=$3::jsonb where environment=$1 and id=$2',[environment,id,json])}
   else await client.query('insert into spotera.'+tables[k]+'(environment,id,data) values($1,$2,$3::jsonb)',[environment,id,json]);
  }
  for(const id of old.keys())if(!seen.has(id)){if(appendOnly.has(k))throw new Error('IMMUTABLE_RECORD');await client.query('delete from spotera.'+tables[k]+' where environment=$1 and id=$2',[environment,id])}
 }
}
export async function transactPostgres<T>(change:(state:Commerce)=>T,scope=fullScope){
 const pool=dbPool();
 for(let attempt=0;attempt<5;attempt++){
  let client:PoolClient|undefined;
  try{client=await pool.connect();await client.query('begin isolation level serializable');const before=isScopedSnapshot(scope)?await readScopedSnapshot(client,scope):await (async()=>{await ensureImported(client!);return readRows(client!,scope)})();const after=structuredClone(before);const value=change(after);await writeChanges(client,before,after,scope);await client.query('commit');return value}
  catch(e){if(client)await client.query('rollback').catch(()=>{});const code=(e as {code?:string}).code;if(!['40001','40P01'].includes(code||'')||attempt===4)throw e;client?.release();client=undefined;await new Promise(r=>setTimeout(r,15+Math.random()*50*(attempt+1)))}
  finally{client?.release()}
 }
 throw new Error('TRANSACTION_RETRY_LIMIT');
}
// Migration imports into an empty namespace exactly once, and validates every row by canonical hash before marking ready.
export async function importSnapshot(client:Queryable,state:Commerce,environment=envName()){
 if(Object.keys(state).some(k=>!keys.includes(k as Collection)))throw new Error('UNKNOWN_SOURCE_COLLECTION');
 const checksum=canonicalChecksum(state);const counts=recordCounts(state);
 const ready=(await client.query('select source_checksum,source_counts from spotera.migration_state where environment=$1',[environment])).rows[0];
 if(ready){if(ready.source_checksum!==checksum)throw new Error('SOURCE_CHANGED_AFTER_IMPORT');return {checksum,counts,alreadyImported:true}}
 const existing=await readRows(client,fullScope,environment);if(Object.values(recordCounts(existing)).some(n=>n!==0))throw new Error('TARGET_NOT_EMPTY');
 await writeChanges(client,empty(),state,fullScope,environment);
 const imported=await readRows(client,fullScope,environment);
 if(canonicalChecksum(imported)!==checksum)throw new Error('IMPORT_VERIFICATION_FAILED');
 await client.query('insert into spotera.migration_state(environment,source_checksum,source_counts) values($1,$2,$3::jsonb)',[environment,checksum,JSON.stringify(counts)]);
 return {checksum,counts,alreadyImported:false}
}
export async function importBlobSnapshot(state:Commerce){
 const c=await dbPool().connect();try{await c.query('begin isolation level serializable');const result=await importSnapshot(c,state);await c.query('commit');return result}catch(e){await c.query('rollback').catch(()=>{});throw e}finally{c.release()}
}
export async function postgresRatingSummary(){
 const p=dbPool();await ensureImported(p);const {rows}=await p.query(`select r.data->>'dealId' as id,round(avg((r.data->>'rating')::numeric),1) as rating,count(*) as count
 from spotera.verified_ratings r join spotera.bookings b on b.environment=r.environment and b.id=r.id
 where r.environment=$1 and b.data->>'dealId'=r.data->>'dealId' and b.data->>'status' in ('redeemed','completed') and b.data->>'paymentStatus' in ('paid','paid_points') and b.data->>'redeemedAt' is not null and r.data->>'rating' in ('1','2','3','4','5') group by 1`,[envName()]);
 return new Map(rows.map(r=>[r.id,{rating:Number(r.rating),reviewCount:Number(r.count)}]));
}
export async function reserveQuota(key:string,limit:number,periodMs:number,now=Date.now()){
 const p=dbPool();const window=Math.floor(now/periodMs)*periodMs;const bucket=createHash('sha256').update(key).digest('hex');
 const {rows}=await p.query(`insert into spotera.request_limits(environment,bucket,window_start,hits) values($1,$2,$3,1)
 on conflict(environment,bucket,window_start) do update set hits=spotera.request_limits.hits+1 where spotera.request_limits.hits<$4 returning hits`,[envName(),bucket,window,limit]);
 // Bounded housekeeping; expiry uses milliseconds for every quota.
 if(Math.random()<0.01)await p.query('delete from spotera.request_limits where window_start<$1',[now-2*86400000]).catch(()=>{});
 if(!rows.length)return null;
 // Successful authentication returns only its own reserved attempt; repeated release is harmless.
 let released=false;
 return {release:async()=>{if(released)return;released=true;await p.query(
  'update spotera.request_limits set hits=greatest(hits-1,0) where environment=$1 and bucket=$2 and window_start=$3',
  [envName(),bucket,window]).catch(reportDatabaseFailure)}};
}
export async function consumeQuota(key:string,limit:number,periodMs:number,now=Date.now()){
 return Boolean(await reserveQuota(key,limit,periodMs,now));
}
