import {get,put,list} from '@vercel/blob';
import {createHash,randomUUID} from 'node:crypto';
import {contentPath,readPublished,safeContent} from './cms.js';
import {readCommerce} from './commerce.js';
const snapshots=()=>contentPath('recovery/snapshots/');
const hash=(data:unknown)=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
export const validSnapshotId=(id:unknown):id is string=>typeof id==='string'&&/^[0-9]{13}-[a-f0-9-]{36}$/.test(id);
export async function createSnapshot(description:string){
 const cms=await readPublished(),commerce=await readCommerce();
 const id=Date.now()+'-'+randomUUID();
 const data={version:1,id,createdAt:new Date().toISOString(),description:description.slice(0,150),cms:cms.data,commerce:commerce.data};
 const record={data,checksum:hash(data)};
 await put(snapshots()+id+'.json',JSON.stringify(record),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
 return {id,createdAt:data.createdAt,description:data.description};
}
export async function listSnapshots(){
 const prefix=snapshots();
 const result=await list({prefix,limit:1000});return result.blobs.map(b=>({id:b.pathname.slice(prefix.length,-5),createdAt:b.uploadedAt,size:b.size})).filter(b=>validSnapshotId(b.id)).sort((a,b)=>b.id.localeCompare(a.id)).slice(0,100);
}
export async function restoreContent(id:string){
 if(!validSnapshotId(id))throw new Error('INVALID_SNAPSHOT');
 const target=await get(snapshots()+id+'.json',{access:'private',useCache:false});
 if(!target||target.statusCode!==200)throw new Error('SNAPSHOT_NOT_FOUND');
 const record=JSON.parse(await new Response(target.stream).text());
 if(record.data?.version!==1||record.data.id!==id||record.checksum!==hash(record.data)||!record.data.cms||!safeContent(record.data.cms))throw new Error('INVALID_SNAPSHOT');
 // Never revert payment, QR, wallet or credentials. Keep them in the private archive for supervised disaster recovery.
 const current=await readPublished();
 await createSnapshot('Safety snapshot before content rollback');
 await put(contentPath('cms/published.json'),JSON.stringify(record.data.cms),{access:'private',allowOverwrite:!!current.etag,addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:0,...(current.etag?{ifMatch:current.etag}:{})});
}
