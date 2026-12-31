// Run once from a trusted environment with the production Blob token and database URL.
// Never log customer records or credentials. The source is frozen via conditional write.
import 'dotenv/config';
import {prepareDatabaseMigration} from '../src/server/commerce';
import {dbPool} from '../src/server/postgresCommerce';
import {readFileSync} from 'node:fs';
if(process.env.SPOTERA_ALLOW_MIGRATION!=='true'||!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('Migration requires explicit enablement and authorized source credentials.');
const database=dbPool();
try{
 await database.query(readFileSync('db/commerce-postgres.sql','utf8'));
 await database.query(readFileSync('db/commerce-scale-indexes.sql','utf8'));
 const result=await prepareDatabaseMigration();
 console.log(JSON.stringify(result));
}finally{await database.end()}
