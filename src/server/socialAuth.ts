import {createHash,randomBytes,randomUUID} from 'node:crypto';
import {by,eq} from './postgresCommerce.js';
import {transact,type Account} from './commerce.js';

export function socialProviders(){
 const url=process.env.SUPABASE_AUTH_URL||'';
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!process.env.SUPABASE_PUBLISHABLE_KEY||
    !process.env.ADMIN_SESSION_SECRET)return [];
 const enabled=(process.env.SPOTERA_SOCIAL_PROVIDERS||'').split(',');
 return ['google','apple'].filter(p=>enabled.includes(p));
}
export const socialCookie='__Host-spotera_pkce';
export const clearSocial=socialCookie+'=; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=0';

export function startSocial(provider:string,origin:string,register:boolean){
 if(!socialProviders().includes(provider))throw new Error('Provider unavailable');
 const verifier=randomBytes(48).toString('base64url');
 const url=new URL('/auth/v1/authorize',process.env.SUPABASE_AUTH_URL);
 url.search=new URLSearchParams({provider,redirect_to:origin+'/api/auth/social/callback',
   code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'s256'}).toString();
 return {url:url.href,cookie:socialCookie+'='+[provider,register?'register':'login',verifier].join('.')+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=600'};
}

export async function finishSocial(code:string,cookie:string,exchange=fetch,persist:typeof transact=transact){
 const [provider,mode,verifier,...extra]=cookie.split('.');
 if(!socialProviders().includes(provider)||!['register','login'].includes(mode)||extra.length||
    !/^[\w-]{64}$/.test(verifier||'')||!/^[\w-]{16,512}$/.test(code))throw new Error('Invalid callback');
 const response=await exchange(process.env.SUPABASE_AUTH_URL+'/auth/v1/token?grant_type=pkce',{
   method:'POST',headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY!,'Content-Type':'application/json'},
   redirect:'error',signal:AbortSignal.timeout(8000),body:JSON.stringify({auth_code:code,code_verifier:verifier})
 });
 if(!response.ok)throw new Error('Exchange failed');
 const {user}=await response.json();
 const email=String(user?.email||'').trim().toLowerCase();
 if(!user?.email_confirmed_at||!Array.isArray(user.identities)||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||
   email===process.env.ADMIN_EMAIL?.toLowerCase()||!user.identities?.some((i:any)=>i.provider===provider)||
   !/^[a-f0-9-]{36}$/i.test(user.id))throw new Error('Unverified customer');
 // Bind only to this project's stable user ID. Never link an existing account by email.
 const socialId=createHash('sha256').update(process.env.SUPABASE_AUTH_URL+':'+user.id).digest('hex');
 return persist(state=>{
   const existing=state.users.find(u=>u.email===email);
   if(existing){
     if(existing.disabled||existing.role!=='CUSTOMER'||existing.socialId!==socialId)throw new Error('Account conflict');
     return existing;
   }
   if(mode!=='register')throw new Error('Registration required');
   const account:Account={id:randomUUID(),email,name:email.split('@')[0].slice(0,120),role:'CUSTOMER',
     socialId,hash:randomBytes(48).toString('base64url')};
   state.users.push(account);
   return account;
 },{users:by(eq('email',email))});
}
