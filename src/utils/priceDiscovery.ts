import type {Deal} from '../types';
export type PriceRange={min:string;max:string};
export const emptyPriceRange:PriceRange={min:'',max:''};
export function priceBounds(range:PriceRange){const read=(s:string)=>s.trim()!==''&&Number.isFinite(Number(s))&&Number(s)>=0?Number(s):undefined;return {min:read(range.min),max:read(range.max)}}
export function invalidPriceRange(range:PriceRange){const {min,max}=priceBounds(range);return min!==undefined&&max!==undefined&&min>max}
export function hasPriceRange(range:PriceRange){const {min,max}=priceBounds(range);return min!==undefined||max!==undefined}
export function filterPrice(deals:Deal[],range:PriceRange){if(invalidPriceRange(range))return deals;const {min,max}=priceBounds(range);return deals.filter(d=>Number.isFinite(d.discountPrice)&&(min===undefined||d.discountPrice>=min)&&(max===undefined||d.discountPrice<=max))}
export function sortByPrice(deals:Deal[],sort:string){return [...deals].sort((a,b)=>(sort==='high'?b.discountPrice-a.discountPrice:a.discountPrice-b.discountPrice)||a.title.localeCompare(b.title))}
