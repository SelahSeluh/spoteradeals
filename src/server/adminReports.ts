import {dbPool,envName,ensureImported,type Queryable} from './postgresCommerce.js';
import type {Account,StoredBooking} from './commerce.js';
export const PAGE_SIZE=100;
export function reportPage(value:string|null){const p=Number(value||'0');return Number.isSafeInteger(p)&&p>=0&&p<=100000?p:0}
export function reportQuery(value:string|null){return String(value||'').trim().toLowerCase().slice(0,254)}
// All queries remain in the app's private schema. Parameters are never interpolated.
export async function accountPage(q:string,page:number,client:Queryable=dbPool(),environment=envName()){
 await ensureImported(client,environment);
 const {rows}=await client.query(`select data from spotera.users where environment=$1 and
 ($2='' or position($2 in lower(coalesce(data->>'email',''))) > 0 or position($2 in lower(coalesce(data->>'name',''))) > 0)
 order by id limit $3 offset $4`,[environment,q,PAGE_SIZE+1,page*PAGE_SIZE]);
 return {accounts:rows.slice(0,PAGE_SIZE).map(r=>r.data as Account),hasMore:rows.length>PAGE_SIZE,page};
}
const amount="case when jsonb_typeof(data->'totalPrice')='number' then (data->>'totalPrice')::numeric else 0 end";
const guests="case when jsonb_typeof(data->'childrenCount')='number' then (data->>'childrenCount')::numeric else 0 end";
const paid="data->>'paymentStatus' in ('paid','paid_points') and data->>'status'<>'cancelled'";
const card="data->>'paymentStatus'='paid' and data->>'status'<>'cancelled'";
const displayStatus="case when data->>'status'='confirmed' and data->>'paymentStatus' in ('paid','paid_points') and data->>'date'<$3 then 'no_show' when data->>'status'='confirmed' and coalesce(data->>'paymentStatus','') not in ('paid','paid_points') then 'pending_payment' else data->>'status' end";
export type BookingReportStats={totalBookings:number;totalValue:number;confirmed:number;redeemed:number;paidBookings:number;paidGuests:number;paidValue:number;redeemedValue:number;cardRevenue:number};
export async function bookingReport(businessId:string|null,q:string,status:string,page:number,client:Queryable=dbPool(),environment=envName(),today=new Date(Date.now()+4*3600000).toISOString().slice(0,10)){
 await ensureImported(client,environment);
 const base="from spotera.bookings where environment=$1 and ($2::text is null or lookup_business_id=$2)";
 // Count/aggregate complete data in Postgres. Only one page of records enters application memory.
 const {rows:[summary]}=await client.query(`select count(*) as "totalBookings",coalesce(sum(${amount}),0) as "totalValue",
 count(*) filter(where ${displayStatus}='confirmed') as confirmed,count(*) filter(where data->>'status'='redeemed') as redeemed,
 count(*) filter(where ${paid}) as "paidBookings",coalesce(sum(${guests}) filter(where ${paid}),0) as "paidGuests",
 coalesce(sum(${amount}) filter(where ${paid}),0) as "paidValue",
 coalesce(sum(${amount}) filter(where data->>'status'='redeemed'),0) as "redeemedValue",
 coalesce(sum(${amount}) filter(where ${card}),0) as "cardRevenue" ${base}`,[environment,businessId,today]);
 const {rows}=await client.query(`select data ${base}
 and ($4='all' or ${displayStatus}=$4) and ($5='' or position($5 in lower(concat_ws(' ',data->>'userName',data->>'userEmail',data->>'userPhone',data->>'bookingCode',data->>'dealTitle',data->>'businessName')))>0)
 order by coalesce(data->>'createdAt','') desc,id limit $6 offset $7`,[environment,businessId,today,status,q,PAGE_SIZE+1,page*PAGE_SIZE]);
 // Separate queries must not produce financially inconsistent values: these are informational
 // dashboard snapshots, never authorization or payment/booking decisions.
 return {stats:Object.fromEntries(Object.entries(summary).map(([k,v])=>[k,Number(v)])) as BookingReportStats,bookings:rows.slice(0,PAGE_SIZE).map(r=>r.data as StoredBooking),hasMore:rows.length>PAGE_SIZE,page};
}
export async function securityReport(client:Queryable=dbPool(),environment=envName()){
 await ensureImported(client,environment);
 const {rows:[result]}=await client.query(`select
 not exists(select 1 from spotera.users where environment=$1 and data->>'role'='PARTNER' and coalesce(data->>'disabled','false')<>'true' and coalesce(data->>'businessId','')='') as "businessAccess",
 not exists(select 1 from spotera.bookings where environment=$1 and coalesce(data->>'paymentStatus','') not in ('paid','paid_points') and coalesce(data->>'bookingCode','')<>'') as "unpaidPasses"`,[environment]);
 return result as {businessAccess:boolean;unpaidPasses:boolean};
}
export async function auditPage(status:string|null,action:string|null,actor:string|null,ownerEmail:string,limit:number,client:Queryable=dbPool(),environment=envName()){
 await ensureImported(client,environment);
 if(status&&status!=='SUCCESS')return [];
 const {rows}=await client.query(`select a.data,case when a.data->>'actorId'='spotera-owner' then $2 else coalesce(u.data->>'email',a.data->>'actorId') end as email,coalesce(u.data->>'role','ADMIN') as role
 from spotera.audit_logs a left join spotera.users u on u.environment=a.environment and u.id=a.data->>'actorId'
 where a.environment=$1 and ($3::text is null or a.data->>'action'=$3) and ($4::text is null or position($4 in lower(case when a.data->>'actorId'='spotera-owner' then $2 else coalesce(u.data->>'email',a.data->>'actorId','') end))>0)
 order by coalesce(a.data->>'at','') desc,a.id limit $5`,[environment,ownerEmail,action,actor?.toLowerCase()||null,limit]);
 return rows.map(r=>({...r.data,timestamp:r.data.at,actorEmail:r.email,role:r.role,status:'SUCCESS',resource:r.data.bookingId?'booking':undefined,resourceId:r.data.bookingId}));
}
export async function salesReport(businessId:string|null,from:string,to:string,startTime:string,endTime:string,client:Queryable=dbPool(),environment=envName()){
 // Strict date/time validation, bounded query and output (up to 366 days).
 const valid=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString().slice(0,10)===s;
 if(!valid(from)||!valid(to)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime))return null;
 const start=Date.parse(from+'T'+startTime+'+04:00'),end=Date.parse(to+'T'+endTime+'+04:00')+60000,days=(Date.parse(to)-Date.parse(from))/86400000+1;
 if(end<=start||days<1||days>366)return null;
 await ensureImported(client,environment);
 const {rows}=await client.query(`with source as (
 select ${amount} as value,case when pg_input_is_valid(coalesce(nullif(data->>'paidAt',''),data->>'createdAt'),'timestamp with time zone') then coalesce(nullif(data->>'paidAt',''),data->>'createdAt')::timestamptz end as stamp
 from spotera.bookings where environment=$1 and ($2::text is null or lookup_business_id=$2) and ${card}
 ) select case when stamp >= $3::timestamptz then to_char(stamp at time zone 'Asia/Dubai','YYYY-MM-DD') else 'prior' end as day,sum(value) as value,count(*) as count
 from source where stamp >= $4::timestamptz and stamp < $5::timestamptz group by 1`,[environment,businessId,new Date(start).toISOString(),new Date(start-(end-start)).toISOString(),new Date(end).toISOString()]);
 const byDay=new Map(rows.map(r=>[r.day,r]));
 const current=Array.from({length:days},(_,i)=>{const date=new Date(Date.parse(from)+i*86400000).toISOString().slice(0,10);return {date,value:Number(byDay.get(date)?.value||0)}});
 return {current,total:current.reduce((sum,r)=>sum+r.value,0),prior:Number(byDay.get('prior')?.value||0),bookingCount:rows.filter(r=>r.day!=='prior').reduce((sum,r)=>sum+Number(r.count),0)};
}
