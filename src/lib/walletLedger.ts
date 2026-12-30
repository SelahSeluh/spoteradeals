export type WalletEntry={id:string;userId:string;bookingId:string;type:string;points:number;at:string};
export type WalletSnapshot={userId:string;balance:number;entries:WalletEntry[];status:'ready'|'unavailable'};
export function readWallet(userId:string,data:{refundPoints?:unknown;pointsLedger?:unknown}):WalletSnapshot{
 const balance=data.refundPoints;
 if(typeof balance!=='number'||!Number.isSafeInteger(balance)||balance<0||!Array.isArray(data.pointsLedger))return {userId,balance:0,entries:[],status:'unavailable'};
 const seen=new Set<string>();
 const entries=data.pointsLedger.filter((e):e is WalletEntry=>!!e&&e.userId===userId&&typeof e.id==='string'&&typeof e.bookingId==='string'&&typeof e.type==='string'&&Number.isSafeInteger(e.points)&&typeof e.at==='string'&&Number.isFinite(Date.parse(e.at))&&!seen.has(e.id)&&!!seen.add(e.id)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 return {userId,balance,entries,status:'ready'};
}
