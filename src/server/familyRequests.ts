import {randomUUID} from 'node:crypto';
import {CommerceError,type Account,type Commerce} from './commerce.js';
import {parsePlan,categoryMatches,dubaiDate,type PlanInput} from '../lib/familyPlanner.js';
export type FamilyRequest=PlanInput&{id:string;ownerId:string;date:string;details:string;createdAt:string;status:'open'|'selected'|'cancelled';selectedQuoteId?:string;targetVenueId?:string};
export type FamilyQuote={id:string;requestId:string;businessId:string;businessName:string;price:number;includes:string;createdAt:string;validUntil?:string};
export type VenueAccount={id:string;name:string;city:string;category:string;status:string};
export type MarketplaceResponse={requests:Array<Omit<FamilyRequest,'ownerId'>&{quotes:FamilyQuote[]}>};
const fail=(status:number,message:string):never=>{throw new CommerceError(status,message)};
const requestList=(s:Commerce)=>s.familyRequests??=[];
const quoteList=(s:Commerce)=>s.familyQuotes??=[];
function actor(s:Commerce,a:Account,role:Account['role']){
 const current=s.users.find(u=>u.id===a.id&&u.role===role&&!u.disabled);
 if(!current||current.businessId!==a.businessId)fail(403,'Account access denied.');
 return current!;
}
function cleanDetails(x:unknown,min:number,max:number){
 if(typeof x!=='string')return null;
 const value=x.trim();
 // Normalize Unicode digits and width for privacy checks; preserve original display text.
 const contactCheck=value.normalize('NFKC').replace(/[٠-٩۰-۹]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.includes(d)?'٠١٢٣٤٥٦٧٨٩'.indexOf(d):'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,'');
 if(value.length<min||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)||/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]*){7,}/i.test(contactCheck))return null;
 return value;
}
function eligible(r:FamilyRequest,v:VenueAccount,now:number){return v.status==='approved'&&r.city===v.city&&(!r.targetVenueId||r.targetVenueId===v.id)&&categoryMatches(r.experience,v.category)&&r.date>=dubaiDate(now);}
export function createFamilyRequest(s:Commerce,a:Account,input:unknown,now=Date.now(),venues:VenueAccount[]=[]){
 actor(s,a,'CUSTOMER');const plan=parsePlan(input);const x=input as Record<string,unknown>;const details=cleanDetails(x?.details,5,700);const date=x?.date;
 if(!plan||!details||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<dubaiDate(now)||date>dubaiDate(now+366*86400000))return fail(400,'Enter a valid future date, budget, group size and request without contact details.');
 const targetVenueId=x.targetVenueId;
 if(targetVenueId!==undefined&&targetVenueId!==''&&(typeof targetVenueId!=='string'||!venues.some(v=>v.id===targetVenueId&&v.status==='approved'&&v.city===plan.city&&categoryMatches(plan.experience,v.category))))return fail(400,'Choose an approved matching business.');
 const requests=requestList(s);
 if(requests.filter(r=>r.ownerId===a.id&&Date.parse(r.createdAt)>now-86400000).length>=5||requests.filter(r=>r.ownerId===a.id&&r.status==='open'&&r.date>=dubaiDate(now)).length>=10)return fail(429,'You have reached the request limit. Please cancel an open request or try tomorrow.');
 if(requests.length>=10000)return fail(503,'Request service is at capacity. Please contact support.');
 const r:FamilyRequest={...plan,id:randomUUID(),ownerId:a.id,date,details,createdAt:new Date(now).toISOString(),status:'open',...(typeof targetVenueId==='string'&&targetVenueId?{targetVenueId}:{})};
 requests.unshift(r);s.auditLogs.unshift({id:randomUUID(),action:'FAMILY_REQUEST_CREATED',actorId:a.id,requestId:r.id,at:r.createdAt});return {id:r.id};
}
export function viewFamilyRequests(s:Commerce,a:Account,v?:VenueAccount,now=Date.now()):MarketplaceResponse{
 const current=actor(s,a,a.role);
 const requests=requestList(s),quotes=quoteList(s);
 if(current.role==='PARTNER'&&(!v||v.id!==current.businessId||v.status!=='approved'))return fail(403,'Approved venue access required.');
 const visible=current.role==='CUSTOMER'?requests.filter(r=>r.ownerId===a.id):requests.filter(r=>(r.status==='open'&&eligible(r,v!,now))||quotes.some(q=>q.requestId===r.id&&q.businessId===v!.id));
 return {requests:visible.slice(0,200).map(({ownerId,...r})=>({...r,quotes:quotes.filter(q=>q.requestId===r.id&&(current.role==='CUSTOMER'||q.businessId===v!.id)),...(current.role==='PARTNER'&&r.selectedQuoteId&&!quotes.some(q=>q.id===r.selectedQuoteId&&q.businessId===v!.id)?{selectedQuoteId:undefined}:{})}))};
}
export function submitFamilyQuote(s:Commerce,a:Account,v:VenueAccount,input:unknown,now=Date.now()){
 const current=actor(s,a,'PARTNER');if(!v||current.businessId!==v.id||v.status!=='approved')return fail(403,'Approved venue access required.');
 const x=input as Record<string,unknown>;const request=requestList(s).find(r=>r.id===x?.requestId);
 if(!request||request.status!=='open'||!eligible(request,v,now))return fail(404,'Open matching request not found.');
 const price=x.price,includes=cleanDetails(x.includes,5,700);
 if(typeof price!=='number'||!Number.isFinite(price)||price<=0||Math.abs(price*100-Math.round(price*100))>0.00001||price>request.budget||!includes)return fail(400,'Quote the full group price within the budget and describe what is included without contact details.');
 const validUntil=x.validUntil===undefined?request.date:x.validUntil;
 if(typeof validUntil!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)||!Number.isFinite(Date.parse(validUntil))||new Date(validUntil).toISOString().slice(0,10)!==validUntil||validUntil<dubaiDate(now)||validUntil>request.date)return fail(400,'Choose a validity date between today and the event date.');
 const quotes=quoteList(s);if(quotes.some(q=>q.requestId===request.id&&q.businessId===v.id))return fail(409,'This venue already sent a quote.');
 if(quotes.filter(q=>q.businessId===v.id&&Date.parse(q.createdAt)>now-86400000).length>=50||quotes.length>=50000)return fail(429,'Quote limit reached.');
 const q:FamilyQuote={id:randomUUID(),requestId:request.id,businessId:v.id,businessName:v.name,price,includes,validUntil,createdAt:new Date(now).toISOString()};quotes.unshift(q);s.auditLogs.unshift({id:randomUUID(),action:'FAMILY_QUOTE_SENT',actorId:a.id,requestId:request.id,quoteId:q.id,at:q.createdAt});return {id:q.id};
}
export function finishFamilyRequest(s:Commerce,a:Account,input:unknown,now=Date.now()){
 actor(s,a,'CUSTOMER');const x=input as Record<string,unknown>;const r=requestList(s).find(r=>r.id===x?.requestId&&r.ownerId===a.id);
 if(!r)return fail(404,'Request not found.');
 if(r.status!=='open')return fail(409,'This request is closed.');
 if(x.action==='cancel'){r.status='cancelled';s.auditLogs.unshift({id:randomUUID(),action:'FAMILY_REQUEST_CANCELLED',actorId:a.id,requestId:r.id,at:new Date(now).toISOString()});return {status:r.status};}
 if(x.action!=='select'||r.date<dubaiDate(now))return fail(400,'Invalid or expired request.');
 const q=quoteList(s).find(q=>q.id===x.quoteId&&q.requestId===r.id);if(!q)return fail(404,'Quote not found for this request.');if(q.validUntil&&q.validUntil<dubaiDate(now))return fail(409,'This offer has expired.');
 r.status='selected';r.selectedQuoteId=q.id;s.auditLogs.unshift({id:randomUUID(),action:'FAMILY_QUOTE_SELECTED',actorId:a.id,requestId:r.id,quoteId:q.id,at:new Date(now).toISOString()});return {status:r.status};
}
