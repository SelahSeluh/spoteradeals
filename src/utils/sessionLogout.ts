import {safeStorage} from './storage';

// The server uses an HttpOnly cookie. Clearing cached UI state alone cannot sign out.
// Persist only a non-secret intent so an interrupted/offline logout cannot revive a session.
const key='spotera_logout_pending_v1';
let revision=0;
let inFlight:Promise<boolean>|null=null;
export const logoutRevision=()=>revision;
export const hasPendingLogout=()=>safeStorage.getItem(key)==='true';

export function completePendingLogout(request:typeof fetch=fetch):Promise<boolean>{
  if(inFlight)return inFlight;
  if(!hasPendingLogout())return Promise.resolve(true);
  // Never abandon a dispatched logout and then race a new login against its cookie response.
  inFlight=(async()=>{
    try{
      const response=await request('/api/auth/logout',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:'{}'});
      if(!response.ok||(await response.json()).success!==true)return false;
      safeStorage.removeItem(key);
      return true;
    }catch{return false;}
  })().finally(()=>{inFlight=null});
  return inFlight;
}

export function requestSessionLogout(request:typeof fetch=fetch):Promise<boolean>{
  revision++;
  safeStorage.setItem(key,'true');
  return completePendingLogout(request);
}
