import type {User} from '../types';
export type LaunchSession = {kind:'signed-in';user:User}|{kind:'signed-out'}|{kind:'unavailable'};
// Cookie verification is authoritative, even when local storage has been cleared.
export async function readLaunchSession(signal?:AbortSignal, request:typeof fetch=fetch):Promise<LaunchSession>{
 try{
  const response=await request('/api/auth/me',{credentials:'same-origin',cache:'no-store',signal});
  if(response.status===401)return {kind:'signed-out'};
  if(!response.ok)return {kind:'unavailable'};
  const data=await response.json();
  if(data.authenticated===false)return {kind:'signed-out'};
  if(data.authenticated===true&&data.user?.id&&data.user?.email&&['CUSTOMER','customer','ADMIN','PARTNER'].includes(data.user.role))return {kind:'signed-in',user:data.user};
  return {kind:'unavailable'};
 }catch{return {kind:'unavailable'}}
}

// Prime the authoritative cookie check while the React bundle is downloading.
// A short-lived promise also deduplicates React StrictMode's initial effects.
let initialSession: {started:number; promise:Promise<LaunchSession>}|undefined;
export function primeLaunchSession(){
 if(initialSession)return;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),8000);
 initialSession={started:Date.now(),promise:readLaunchSession(controller.signal).finally(()=>clearTimeout(timeout))};
}
export function readInitialLaunchSession(signal?:AbortSignal):Promise<LaunchSession>{
 return initialSession&&Date.now()-initialSession.started<10000?initialSession.promise:readLaunchSession(signal);
}

export function launchDestination<T extends string>(requested:T,role:string|undefined,explicit:boolean,guest:boolean,reset:boolean):T|'auth'|'home'|'admin'|'partners'{
 if(reset)return 'auth';
 if(role==='ADMIN')return 'admin';
 if(role==='PARTNER')return 'partners';
 if(role)return requested==='auth'?'home':requested;
 if(requested==='admin')return 'admin';
 const publicViews=['home','explore','family','requests','deal-detail','business-detail','about','faq','contact','privacy','terms','categories','search','partners','auth'];
 if(explicit&&publicViews.includes(requested))return requested;
 // Browsing as a guest is explicit. A fresh app launch always starts at sign-in.
 if(!explicit)return 'auth';
 if(requested==='profile')return 'auth';
 if(guest)return requested;
 if(explicit&&requested!=='home')return 'auth';
 return 'home';
}


