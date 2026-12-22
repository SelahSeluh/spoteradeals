import type {Deal} from '../types.js';
import {isOfferAvailable} from '../utils/offerAvailability.js';
export const cities=['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Umm Al Quwain'] as const;
export const experiences=['Play & attractions','Dining & cafés','Birthday party','Travel & staycation','Any family activity'] as const;
export type Experience=typeof experiences[number];
export type PlanInput={city:string;experience:Experience;guests:number;budget:number};
export function parsePlan(value:unknown):PlanInput|null{
 if(!value||typeof value!=='object')return null;const x=value as Record<string,unknown>;
 if(!cities.includes(x.city as any)||!experiences.includes(x.experience as any)||typeof x.guests!=='number'||!Number.isInteger(x.guests)||x.guests<1||x.guests>50||typeof x.budget!=='number'||!Number.isFinite(x.budget)||x.budget<1||x.budget>100000||Math.abs(x.budget*100-Math.round(x.budget*100))>0.00001)return null;
 return {city:x.city as string,experience:x.experience as Experience,guests:x.guests,budget:x.budget};
}
export function categoryMatches(experience:Experience,category:string){
 if(experience==='Any family activity')return /kids|family|entertainment|attraction|water\s*park|restaurant|cafe|café|dining|food|birthday|hotel|resort|staycation|camp|workshop|travel|outdoor|play/i.test(category);
 if(experience==='Play & attractions')return /kids|family|entertainment|attraction|water\s*park|camp|workshop|outdoor|play/i.test(category);
 if(experience==='Dining & cafés')return /restaurant|cafe|café|dining|food/i.test(category);
 if(experience==='Birthday party')return /birthday|event|kids|family|entertainment|attraction|restaurant|cafe|food|play/i.test(category);
 return /hotel|staycation|travel|resort/i.test(category);
}
export function budgetMatches(input:PlanInput,deals:unknown,now=Date.now()){
 if(!Array.isArray(deals))return [];
 return deals.filter((d):d is Deal=>!!d&&typeof d.id==='string'&&typeof d.title==='string'&&typeof d.businessName==='string'&&d.city===input.city&&typeof d.category==='string'&&categoryMatches(input.experience,d.category)&&d.isPublished!==false&&typeof d.expiryDate==='string'&&/^\d{4}-\d{2}-\d{2}/.test(d.expiryDate)&&[d.startDate,d.flashDealStartsAt,d.flashDealExpiresAt].every(v=>v==null||typeof v==='string')&&isOfferAvailable(d,now)&&d.priceMode==='guest'&&Number.isFinite(d.discountPrice)&&d.discountPrice>0)
 .map(d=>({id:d.id,title:d.title,venue:d.businessName,city:d.city,perGuest:d.discountPrice,total:Math.round(d.discountPrice*100)*input.guests/100,budgetLeft:Math.round(input.budget*100-Math.round(d.discountPrice*100)*input.guests)/100}))
 .filter(d=>d.budgetLeft>=0).sort((a,b)=>a.total-b.total||a.title.localeCompare(b.title)).slice(0,12);
}
export type BudgetMatch=ReturnType<typeof budgetMatches>[number];
export const dubaiDate=(now=Date.now())=>new Date(now+4*3600000).toISOString().slice(0,10);
