import {put} from '@vercel/blob';
import {commercePath,prepareDatabaseMigration,readBlobCommerce} from '../src/server/commerce.js';
import {dbPool,databaseFailureKind,ensureImported,canonicalChecksum,readRows,fullScope} from '../src/server/postgresCommerce.js';

async function main(){
  // Non-production preview builds are deliberately read/write-free.
  if(process.env.VERCEL_ENV!=='production'){
    if(process.env.SPOTERA_COMMERCE_BACKEND==='postgres')throw new Error('CUTOVER_ENVIRONMENT_MISMATCH');
    console.log('Commerce cutover skipped outside production');return
  }
  if(process.env.SPOTERA_COMMERCE_BACKEND!=='postgres')throw new Error('CUTOVER_NOT_ARMED');
  const pool=dbPool();
  let sourceWasFrozen=true;
  try{
    const marker=await pool.query("select source_checksum from spotera.migration_state where environment='production'");
    if(marker.rows.length){await ensureImported(pool,'production');console.log('Commerce migration already present; no import attempted');return}
    const original=await readBlobCommerce();
    sourceWasFrozen=Boolean(original.data.migrationFrozen);
    const result=await prepareDatabaseMigration();
    await ensureImported(pool,'production');
    const imported=await readRows(pool,fullScope,'production');
    if(canonicalChecksum(imported)!==result.checksum)throw new Error('POST_IMPORT_CHECKSUM_MISMATCH');
    console.log('Commerce migration verified:',JSON.stringify({counts:result.counts,checksum:result.checksum}));
  }catch(error){
    // If the import did not commit, restore writes to Blob. Never unfreeze after a verified or uncertain commit.
    if(!sourceWasFrozen){
      try{
        const marker=await pool.query("select 1 from spotera.migration_state where environment='production'");
        if(!marker.rows.length){
          const snapshot=await readBlobCommerce();
          if(snapshot.data.migrationFrozen&&snapshot.etag){
            const {migrationFrozen,...unfrozen}=snapshot.data;
            await put(commercePath(),JSON.stringify(unfrozen),{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',cacheControlMaxAge:0,ifMatch:snapshot.etag});
            console.log('Uncommitted migration: Blob writes restored');
          }
        }
      }catch{console.error('Migration recovery requires review; source preserved')}
    }
    console.error('Commerce migration failed:',databaseFailureKind(error));
    process.exitCode=1;
  }finally{await pool.end()}
}
main().catch(()=>{console.error('Commerce migration configuration failure');process.exitCode=1});
