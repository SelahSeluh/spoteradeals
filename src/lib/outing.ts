import {venueDirectory} from './venueDirectory';
export type Stop = {id:string; cost:string};
export const planKey='spotera.outing.v1';
export const validCost=(s:string)=>/^[0-9]{1,6}(?:\.[0-9]{1,2})?$/.test(s);
export function readStops(raw:string|null):Stop[]{
  try{
    const data=JSON.parse(raw||'[]');
    if(!Array.isArray(data))return [];
    const ids=new Set<string>();
    return data.flatMap(item=>{
      if(!venueDirectory.some(v=>v.id===item?.id)||ids.has(item.id))return [];
      ids.add(item.id);
      return [{id:item.id,cost:typeof item.cost==='string'&&validCost(item.cost)?item.cost:''}];
    });
  }catch{return []}
}
export function outingTotal(stops:Stop[],budget:number){
  const total=stops.reduce((n,s)=>n+(validCost(s.cost)?Math.round(Number(s.cost)*100):0),0);
  return {total:total/100,remaining:(Math.round(budget*100)-total)/100,missing:stops.filter(s=>!validCost(s.cost)).length};
}
export const mapsLink=(v:{name:string;area:string;city:string})=>
  'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([v.name,v.area,v.city,'UAE'].join(', '));
