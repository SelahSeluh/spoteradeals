import {randomUUID} from 'node:crypto';
import {CommerceError,type Account,type Commerce} from './commerce.js';
export type PartnerTicket={id:string;businessId:string;subject:string;message:string;createdAt:string;reply?:string;repliedAt?:string};
function list(s:Commerce){return s.partnerTickets??=[]}
function check(s:Commerce,a:Account){if(a.role!=='PARTNER'||!a.businessId||!s.users.some(u=>u.id===a.id&&u.role==='PARTNER'&&!u.disabled&&u.businessId===a.businessId))throw new CommerceError(403,'Business access required.');return a.businessId}
function clean(v:unknown,min:number,max:number){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw new CommerceError(400,'Enter a valid subject and message.');return v.trim()}
export function partnerTickets(s:Commerce,a:Account){const id=check(s,a);return list(s).filter(t=>t.businessId===id).slice(0,100)}
export function openTicket(s:Commerce,a:Account,input:any,now=Date.now()){const businessId=check(s,a),tickets=list(s);if(tickets.filter(t=>t.businessId===businessId&&Date.parse(t.createdAt)>now-86400000).length>=10||tickets.length>=10000)throw new CommerceError(429,'Support request limit reached.');const t:PartnerTicket={id:randomUUID(),businessId,subject:clean(input.subject,3,100),message:clean(input.message,5,1500),createdAt:new Date(now).toISOString()};tickets.unshift(t);return t}
export function replyTicket(s:Commerce,input:any,now=Date.now()){const t=list(s).find(t=>t.id===input.id);if(!t)throw new CommerceError(404,'Support ticket not found.');t.reply=clean(input.reply,2,1500);t.repliedAt=new Date(now).toISOString();return t}
