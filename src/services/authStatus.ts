// Only public feature flags. Account and session responses must never use this cache.
type Status={adminConfigured?:boolean;providers?:string[];vipTest?:boolean};
export function statusReader(request:typeof fetch){
 let current:Promise<Status>|undefined;
 let validUntil=0;
 return function read(){
   if(current&&Date.now()<validUntil)return current;
   validUntil=Date.now()+30000;
   const pending=request('/api/auth/status',{cache:'no-store',signal:AbortSignal.timeout(6000)})
     .then(async response=>{
       if(!response.ok)throw new Error('Account settings unavailable');
       const value=await response.json();
       return {adminConfigured:value.adminConfigured===true,vipTest:value.vipTest===true,
         providers:Array.isArray(value.providers)?value.providers.filter((p:string)=>p==='apple'||p==='google'):[]};
     });
   current=pending;
   pending.catch(()=>{if(current===pending)current=undefined});
   return pending;
 };
}
export const readAuthStatus=statusReader((url,init)=>fetch(url,init));
