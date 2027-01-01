// Standalone API integration. No provider SDK storage, DNS, email or real keys.
const {build}=require('esbuild');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const host='spotera-fixture.vercel.app',password=randomUUID();
const files=new Map();
class Conflict extends Error{}
let message='';
const storage={
 BlobPreconditionFailedError:Conflict,
 async get(path){const item=files.get(path);return item?{statusCode:200,stream:item.value,blob:item}:null},
 async del(path){files.delete(path)},
 async put(path,value,opts){
   assert.ok(path.startsWith('sandbox/'),path);
   const old=files.get(path);
   if((old&&!opts.allowOverwrite)||(opts.ifMatch&&old?.etag!==opts.ifMatch))throw new Conflict();
   const item={pathname:path,value,etag:randomUUID(),size:value.length,uploadedAt:new Date()};
   files.set(path,item);return item;
 },
 async list({prefix}){return {blobs:[...files.values()].filter(x=>x.pathname.startsWith(prefix))}}
};
async function main(){
 const result=await build({stdin:{contents:"export {default as handler} from './api/status'; export {hashPassword} from './src/server/security'",resolveDir:process.cwd()},
  platform:'node',format:'cjs',bundle:true,packages:'external',write:false});
 const output={};
 const localRequire=name=>name==='@vercel/blob'?storage:require(name);
 new Function('module','exports','require',result.outputFiles[0].text)(output,{},localRequire);
 const {handler,hashPassword}=output.exports;
 process.env={VERCEL_ENV:'preview',VERCEL_URL:host,ADMIN_SESSION_SECRET:randomUUID(),ADMIN_EMAIL:'owner@example.invalid',
   ADMIN_PASSWORD_HASH:hashPassword(password),BLOB_READ_WRITE_TOKEN:'offline',RESEND_API_KEY:'offline',PASSWORD_RESET_FROM:'test@example.invalid'};
 global.fetch=async(url,opts)=>{
   assert.equal(url,'https://api.resend.com/emails');
   message=JSON.parse(opts.body).text;return Response.json({ok:true});
 };
 async function call(path,body,cookie='',status=200){
   const res={headers:{},setHeader(n,v){this.headers[n]=v},end(data){this.data=JSON.parse(data)}};
   await handler({url:'/api/'+path,method:body?'POST':'GET',body,headers:{cookie,host,origin:'https://'+host,'content-type':'application/json'}},res);
   assert.equal(res.statusCode,status,path+' '+res.statusCode+' '+(res.data.message||res.data.error||''));
   return {...res.data,cookie:res.headers['Set-Cookie']?.[0].split(';')[0]};
 }
 const admin=(await call('auth/login',{email:process.env.ADMIN_EMAIL,password})).cookie;
 const email='user@example.invalid';
 const customer=(await call('auth/register',{email,password,name:'Guest'})).cookie;
 await call('admin/users',null,customer,401);
 await call('admin/content',{version:null,data:{}},'',401);
 const venue={id:'venue',name:'Sample Cafe',status:'pending',images:['/paper-family.webp']};
 const partner={businessId:venue.id,email:'partner@example.invalid',password};
 const offer={id:'offer',businessId:venue.id,businessName:venue.name,isPublished:true,title:'Sample admission',discountPrice:10};
 const write=(version,data,status)=>call('admin/content',{version,data},admin,status);
 const added=await write(null,{businesses:[venue],deals:[]});
 await call('admin/business-account',partner,admin,400);
 await write(null,{businesses:[]},409);
 await write(added.contentVersion,{businesses:[{...venue,status:'approved'}],deals:[offer]});
 const account=await call('admin/business-account',partner,admin,200);
 const merchant=(await call('auth/login',partner)).cookie;
 await call('admin/users',null,merchant,401);
 const schedule={dealId:offer.id,bookingWeekdays:[1,2],bookingTimeSlots:['12:00'],bookingSlotCapacity:4,discountPrice:1};
 await call('partner/schedule',schedule,customer,403);
 await call('partner/schedule',{...schedule,dealId:'other'},merchant,404);
 await call('partner/schedule',schedule,merchant);
 const updated=(await call('admin/content/deals',null,admin)).data[0];
 assert.equal(updated.discountPrice,10);assert.equal(updated.bookingSlotCapacity,4);
 const backup=(await call('admin/backups/create',{description:'Test'},admin,201)).snapshot;
 await call('admin/content/deals',{data:[{...updated,title:'Updated title'}]},admin);
 await call('admin/content/deals',{data:[]},admin);
 await call('admin/content/businesses',{data:[]},admin);
 assert.equal((await call('admin/content/businesses',null,admin)).data.length,0);
 assert.equal((await call('auth/me',null,merchant)).authenticated,false);
 await call('partner/schedule',schedule,merchant,403);
 await call('admin/backups/restore',{backupId:backup.id,confirm:'RESTORE CONTENT'},admin);
 assert.equal((await call('admin/content/deals',null,admin)).data[0].title,offer.title);
 await call('admin/business-access',{id:account.user.id,disabled:true},admin);
 assert.equal((await call('auth/me',null,merchant)).authenticated,false);
 await call('auth/forgot-password',{email});
 const token=message.match(/reset_token=([0-9a-f]{64})/)[1];
 assert.ok(message.includes('https://'+host+'/'));
 const reset={token,password:randomUUID()};
 await call('auth/reset-password',reset);
 await call('auth/reset-password',reset,'',400);
 assert.equal((await call('auth/me',null,customer)).authenticated,false);
 await call('auth/login',{email,password},'',401);
 await call('auth/login',{email,password:reset.password});
 console.log('PASS offline API roles, customer and merchant isolation, venue approval, content versions, offer edits, merchant schedule, deletion, snapshot restore, disabled account, email reset, replay and session invalidation');
}
main().catch(error=>{console.error(error.message,error.stack.split('\n').filter(x=>x.includes('portal-audit')).slice(-2));process.exitCode=1});
