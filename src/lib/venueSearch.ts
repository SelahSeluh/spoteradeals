import {customerText} from './customerLocale';
import type {Language} from '../types';
import {venueDirectory, type DirectoryVenue} from './venueDirectory';

const normalize=(s:string)=>s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function matchesWords(query:string,text:string){
  const target=normalize(text);
  return normalize(query).split(' ').every(word=>target.includes(word));
}
const cache=new Map<Language, Map<DirectoryVenue,string>>();
export function searchPlaces(query='',city='All',category='All',language:Language='en'){
  let index=cache.get(language);
  if(!index){
    index=new Map(venueDirectory.map(v=>{
      const fields=[v.name,v.city,v.area,v.description,v.category];
      return [v,normalize([...fields,v.aliases||'',...fields.map(value=>customerText(value,language))].join(' '))];
    }));
    cache.set(language,index);
  }
  const terms=normalize(query).split(' ');
  return venueDirectory.filter(v=>(city==='All'||city===v.city)&&
    (category==='All'||(category==='Waterparks'?/water[ -]?(park|world)/i.test(v.name):category===v.category))&&
    terms.every(term=>index!.get(v)!.includes(term)));
}
