import {readStoredJson} from './storedJson.js';
import {get, put, del, BlobPreconditionFailedError} from '@vercel/blob';
import {createHmac, timingSafeEqual} from 'node:crypto';
import {reserveQuota,usingPostgres} from './postgresCommerce.js';

export const CMS_SCOPES = ['homepage','branding','footer','intro','deals','categories','locations','media','businesses','holidays','loyaltyRules','loyaltyTiers'] as const;
export type CmsScope = typeof CMS_SCOPES[number];
// CDN compression can prefix a storage ETag with W/. Conditional writes need the strong tag.
export function strongEtag(etag:string){return etag.replace(/^W\//,'')}
export function contentPath(file:string){
 return (process.env.VERCEL_ENV==='production'?'':'sandbox/')+file;
}
// Automatically completed directory profiles are display data, never a merchant approval.
export async function approvedMerchant(id:unknown){
  if(typeof id!=='string'||!id)return false;
  const {data}=await readStoredJson<{businesses?:{id:string;status:string}[]}>(contentPath('cms/published.json'),()=>({}));
  return Array.isArray(data.businesses)&&data.businesses.some(b=>b.id===id&&b.status==='approved');
}
export async function readPublished() {
  const current=await readStoredJson<Record<string,any>>(contentPath('cms/published.json'),()=>({}));
  if (Array.isArray(current.data.deals)) {
    // These admission offers sell individual tickets, including the older catalog records.
    current.data.deals = current.data.deals.map(deal =>
      (deal.id === 'deal_kidzania_1' && deal.priceMode == null) ||
      (['deal_yas_waterworld_1','deal_kidz_climbing','deal_ski_dubai_1'].includes(deal.id) && deal.priceMode !== 'guest')
        ? { ...deal, priceMode: 'guest' }
        : deal
    );
  }
  current.data.businesses=completeBusinessProfiles(current.data.businesses,current.data.deals);
  return current;
}
export async function readContent(scope:string) { return (await readPublished()).data[scope] ?? null; }
export class ContentConflict extends Error {}
export async function writeContents(patch:Record<string,unknown>,expectedVersion?:string|null) {
  for(let attempt=0;attempt<4;attempt++){
    const current=await readPublished();
    if(expectedVersion!==undefined&&(current.etag??null)!==expectedVersion)throw new ContentConflict('Content has changed since it was loaded. Review the latest version before publishing.');
    try{
      const saved=await put(contentPath('cms/published.json'),JSON.stringify({...current.data,...patch}),{access:'private',allowOverwrite:!!current.etag,addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:0,...(current.etag?{ifMatch:current.etag}:{})});return saved.etag.replace(/^W\//,'');
    }catch(error){ if(attempt===3)throw error; if(!(error instanceof BlobPreconditionFailedError) && current.etag)throw error; }
  }
}
export async function writeContent(scope:string,data:unknown) { await writeContents({[scope]:data}); }
export function authStoragePath(file:string){
  return (process.env.VERCEL_ENV==='production'?'auth/':'sandbox/auth/')+file;
}
export function recoveryOrigin(){
  if(process.env.VERCEL_ENV==='production')return 'https://www.spoteradeals.com';
  const host=process.env.VERCEL_URL;
  if(process.env.VERCEL_ENV==='preview'&&host&&/^[a-z0-9-]+\.vercel\.app$/.test(host))return 'https://'+host;
  return null;
}
export function credentialVersion(id:string,hash:string){
  if(!process.env.ADMIN_SESSION_SECRET||!id||!hash)throw new Error('ACCOUNT_NOT_CONFIGURED');
  return createHmac('sha256',process.env.ADMIN_SESSION_SECRET).update(JSON.stringify([authStoragePath(''),id,hash])).digest('hex');
}
export async function adminPasswordRecord(){
  const {data,etag}=await readStoredJson<{hash:string}>(authStoragePath('password.json'),()=>({hash:process.env.ADMIN_PASSWORD_HASH!}));
  if(typeof data.hash!=='string')throw new Error('INVALID_PASSWORD_RECORD');
  return {hash:data.hash,etag};
}
export async function saveAdminPassword(hash:string,etag?:string){
  await put(authStoragePath('password.json'),JSON.stringify({hash}),{access:'private',addRandomSuffix:false,
    allowOverwrite:!!etag,...(etag?{ifMatch:etag}:{}),contentType:'application/json',cacheControlMaxAge:0});
}
export async function adminPasswordHash(){
  // An explicit recovery override allows the owner to recover access using a
  // freshly generated Vercel hash without deleting the persisted credentials.
  // Remove ADMIN_PASSWORD_RECOVERY_HASH after changing the password in the CMS.
  const recovery=process.env.ADMIN_PASSWORD_RECOVERY_HASH;
  if(recovery && /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(recovery))return recovery;
  return (await adminPasswordRecord()).hash;
}
function signingKey(hash=process.env.ADMIN_PASSWORD_HASH){return `${authStoragePath('')}:${process.env.ADMIN_SESSION_SECRET}:${hash}`}
export function issueAdminSession(email:string,now=Date.now(),hash?:string){
  const body=Buffer.from(JSON.stringify({email,exp:now+8*60*60*1000})).toString('base64url');
  return `${body}.${createHmac('sha256',signingKey(hash)).update(body).digest('base64url')}`;
}
export function verifyAdminSession(token:string|undefined,now=Date.now(),hash?:string):boolean{
  if(!token || token.length>2048 || !process.env.ADMIN_SESSION_SECRET || !process.env.ADMIN_PASSWORD_HASH)return false;
  try{
    const [body,sig,...extra]=token.split('.');if(extra.length || !body || !sig)return false;
    const expected=createHmac('sha256',signingKey(hash)).update(body).digest();
    const actual=Buffer.from(sig,'base64url');if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return false;
    const data=JSON.parse(Buffer.from(body,'base64url').toString());
    return data.email===process.env.ADMIN_EMAIL && data.exp>now && data.exp<=now+8*60*60*1000;
  }catch{return false}
}
// Atomic PostgreSQL quota in production. Legacy create-only slots remain for Blob-backed previews.
export async function reserveLoginAttempt(ip:string,now=Date.now(),limit=5){
  const fingerprint=createHmac('sha256',signingKey()).update(ip).digest('hex').slice(0,32);
  if(usingPostgres())return reserveQuota('auth:'+fingerprint,limit,900000,now);
  for(let slot=0;slot<limit;slot++){
    const name=contentPath(`auth-attempts/${Math.floor(now/900000)}/${fingerprint}-${slot}`);
    try{await put(name,'1',{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'text/plain'});return {release:async()=>{await del(name).catch(()=>{})}}}
    catch(error){const existing=await get(name,{access:'private',useCache:false});if(!existing)throw error}
  }
  return null;
}
export async function consumeLoginAttempt(ip:string,now=Date.now(),limit=5){return Boolean(await reserveLoginAttempt(ip,now,limit))}
export function safeContent(data:unknown,depth=0):boolean{
  if(depth>25)return false;
  if(!data||typeof data!=='object')return true;
  return Object.entries(data).every(([key,val])=>!['__proto__','constructor','prototype'].includes(key)&&safeContent(val,depth+1));
}

// Every administrator-managed venue needs a profile, including imported legacy offers.
export function completeBusinessProfiles(businesses:any[]=[],deals:any[]=[]){
 const profiles=Array.isArray(businesses)?[...businesses]:[];for(const deal of (Array.isArray(deals)?deals:[])){if(!deal.businessId||profiles.some(b=>b.id===deal.businessId))continue;profiles.push({id:deal.businessId,name:deal.businessName,category:deal.category,city:deal.city,district:deal.district,address:deal.location||deal.district||deal.city,coordinates:{lat:0,lng:0},description:`Explore the latest offers at ${deal.businessName}.`,images:deal.images?.length?deal.images:deal.imageUrl?[deal.imageUrl]:[],videoUrl:deal.videoUrl||'',openingHours:deal.openingHours||'Contact the venue for opening hours',phone:'',email:'',rating:0,reviewCount:0,status:'approved',verified:false,isFeatured:false})}return profiles;
}



// Only the assigned approved venue may edit schedule fields, not price, approval or ownership.
export function applyMerchantSchedule(data:Record<string,any>,businessId:string,dealId:string,schedule:import('../utils/merchantSchedule.js').MerchantSchedule){
 if(!businessId||!data.businesses?.some((b:any)=>b.id===businessId&&b.status==='approved'))return null;
 const deal=data.deals?.find((d:any)=>d.id===dealId&&d.businessId===businessId&&d.isPublished!==false);
 if(!deal)return null;
 return data.deals.map((d:any)=>d.id===dealId?{...d,...schedule,bookingUnlimited:schedule.bookingUnlimited===true}:d);
}
export async function updateMerchantSchedule(businessId:string,dealId:string,schedule:import('../utils/merchantSchedule.js').MerchantSchedule){
 for(let attempt=0;attempt<4;attempt++){
  const current=await readPublished();
  const deals=applyMerchantSchedule(current.data,businessId,dealId,schedule);
  if(!deals)return false;
  try{await put(contentPath('cms/published.json'),JSON.stringify({...current.data,deals}),{access:'private',allowOverwrite:!!current.etag,addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:0,...(current.etag?{ifMatch:current.etag}:{})});return true}
  catch(error){if(attempt===3||(!(error instanceof BlobPreconditionFailedError)&&current.etag))throw error}
 }
 return false;
}
