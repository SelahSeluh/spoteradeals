import {randomBytes, scrypt, scryptSync, timingSafeEqual} from 'node:crypto';

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
}
export function verifyPassword(password: unknown, encoded: unknown): boolean {
  if (typeof password !== 'string' || password.length > 1024 || typeof encoded !== 'string') return false;
  const parts = encoded.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt' || !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{128}$/.test(parts[2])) return false;
  return timingSafeEqual(Buffer.from(parts[2], 'hex'), scryptSync(password, parts[1], 64));
}
export function sessionIsValid(session: {createdAt:number} | undefined, token:string, now=Date.now()): boolean {
  return Boolean(session && /^spt_sess_[a-f0-9]{64}$/.test(token) && now >= session.createdAt && now-session.createdAt < 12*60*60*1000);
}

// Offload password work from the request event loop; bounded per-instance queue
// prevents large login bursts from accumulating unbounded memory/CPU pressure.
let passwordWork=0;
function derive(password:string,salt:string):Promise<Buffer>{
 if(passwordWork>=16)return Promise.reject(new Error('PASSWORD_WORK_BUSY'));
 passwordWork++;
 return new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,(error,key)=>error?reject(error):resolve(key))).finally(()=>{passwordWork--});
}
export async function hashPasswordAsync(password:string):Promise<string>{
 const salt=randomBytes(16).toString('hex');
 return `scrypt$${salt}$${(await derive(password,salt)).toString('hex')}`;
}
export async function verifyPasswordAsync(password:unknown,encoded:unknown):Promise<boolean>{
 if(typeof password!=='string'||password.length>1024||typeof encoded!=='string')return false;
 const [algorithm,salt,digest,...extra]=encoded.split('$');
 if(extra.length||algorithm!=='scrypt'||!(/^[a-f0-9]{32}$/.test(salt))||!(/^[a-f0-9]{128}$/.test(digest)))return false;
 return timingSafeEqual(Buffer.from(digest,'hex'),await derive(password,salt));
}
