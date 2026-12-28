import type {Deal} from '../types';
import {offerBoundary} from './bookingSchedule';
import {dubaiDate} from '../lib/familyPlanner';

export function renewalState(deal:Pick<Deal,'isPublished'|'expiryDate'|'flashDealExpiresAt'>,now=Date.now()){
  if(deal.isPublished===false)return 'hidden';
  const end=Math.min(offerBoundary(deal.expiryDate,true)??Infinity,offerBoundary(deal.flashDealExpiresAt,true)??Infinity);
  if(end<=now)return 'expired';
  if(!Number.isFinite(end))return 'undated';
  return dubaiDate(end-1)<=dubaiDate(now+7*86400000)?'soon':'later';
}
export function openInRange(deal:Pick<Deal,'bookingWeekdays'|'expiryDate'|'startDate'|'flashDealExpiresAt'>,start:string,end:string,now=Date.now()){
  const from=[dubaiDate(now),start,deal.startDate?.slice(0,10)||''].sort().pop()!;
  const expires=offerBoundary(deal.flashDealExpiresAt,true);
  const until=[end||start,deal.expiryDate?.slice(0,10),expires?dubaiDate(expires-1):null].filter(Boolean).sort()[0];
  if(!until||until<from)return false;
  if(!deal.bookingWeekdays)return true;
  const first=Date.parse(from+'T00:00:00Z');
  for(let i=0;i<7;i++){
    const date=new Date(first+86400000*i);
    if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)>until)break;
    if(deal.bookingWeekdays.includes(date.getUTCDay()))return true;
  }
  return false;
}

// HTML datetime-local values must stay in UAE time even when an admin travels.
export function uaeInput(iso?:string){
  if(!iso||!Number.isFinite(Date.parse(iso)))return '';
  return new Date(Date.parse(iso)+14400000).toISOString().slice(0,16);
}
export function fromUaeInput(input:string){
  if(!input)return undefined;
  const time=Date.parse(input+':00+04:00');
  return Number.isFinite(time)?new Date(time).toISOString():undefined;
}
