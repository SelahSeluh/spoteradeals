import {safeStorage} from './storage';

// Hosted checkout happens in an external browser on native devices. Its browser
// cookie and return URL are not the app's cookie or location. Remember only the
// server-issued checkout identifier for the current account, never card data.
const key='spotera_pending_native_checkouts_v1';
const ttl=45*60*1000;
const maxEntries=8;
const validSession=(id:unknown):id is string=>typeof id==='string'&&/^cs_[A-Za-z0-9_]{10,250}$/.test(id);
type Pending={account:string;sessionId:string;createdAt:number};
function records(now:number):Pending[]{
 try{
  const stored:unknown=JSON.parse(safeStorage.getItem(key)||'[]');
  if(!Array.isArray(stored))return [];
  return stored.filter((v):v is Pending=>v&&typeof v.account==='string'&&v.account.length>0&&validSession(v.sessionId)&&Number.isSafeInteger(v.createdAt)&&v.createdAt<=now&&now-v.createdAt<ttl).slice(-maxEntries);
 }catch{return [];}
}
function save(entries:Pending[]){
 if(entries.length)safeStorage.setItem(key,JSON.stringify(entries.slice(-maxEntries)));
 else safeStorage.removeItem(key);
}
export function rememberNativeCheckout(account:string,sessionId:unknown,now=Date.now()):boolean{
 if(!account||!validSession(sessionId))return false;
 save([...records(now).filter(v=>v.sessionId!==sessionId),{account,sessionId,createdAt:now}]);
 return true;
}
export function pendingNativeCheckouts(account:string,now=Date.now()):string[]{
 const entries=records(now);save(entries);
 return account?entries.filter(v=>v.account===account).map(v=>v.sessionId):[];
}
export function forgetNativeCheckout(account:string,sessionId:string,now=Date.now()){
 save(records(now).filter(v=>v.account!==account||v.sessionId!==sessionId));
}
export function clearNativeCheckouts(account:string,now=Date.now()){
 save(records(now).filter(v=>v.account!==account));
}
