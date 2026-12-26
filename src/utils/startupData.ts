// Public content only, kept in memory briefly to overlap the initial app download.
let initial: {started:number; promise:Promise<Record<string,any>>}|undefined;
export async function fetchPublicConfig():Promise<Record<string,any>>{
 const response=await fetch('/api/app-config',{cache:'no-store'});
 if(!response.ok)throw new Error('Public content unavailable');
 const data=await response.json();
 if(!data.success)throw new Error('Public content unavailable');
 return data;
}
export function primePublicConfig(){
 if(initial)return;
 const promise=fetchPublicConfig();
 // Prevent an unhandled rejection before React subscribes.
 void promise.catch(()=>{});
 initial={started:Date.now(),promise};
}
export function readInitialPublicConfig(){
 return initial&&Date.now()-initial.started<10000?initial.promise:fetchPublicConfig();
}
