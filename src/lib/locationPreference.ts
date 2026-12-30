import type {City,Deal} from '../types';
import {UAE_CITY_CENTERS,UAE_DISTRICT_CENTERS,getDealCoordinates,calculateHaversineKm,type LatLng} from './geoUtils';
import {safeStorage} from '../utils/storage';
export const LOCATION_KEY='spotera_nearby_preference_v1';
export const LOCATION_CITIES=Object.keys(UAE_CITY_CENTERS) as City[];
export const LOCATION_AREAS:Partial<Record<City,string[]>>={
  Dubai:['Majan','Dubai Marina','JBR','Downtown Dubai','Al Quoz','Palm Jumeirah','Jumeirah','Deira','Mirdif','Dubai Hills','Business Bay','Al Barsha','Arabian Ranches','City Walk','Festival City'],
  'Abu Dhabi':['Yas Island','Saadiyat Island','Corniche','Al Reem Island'],
  Sharjah:['Al Majaz','Al Qasba','Al Zahia'],
};
export type LocationPreference=LatLng&{city:City|'All';label:string;source:'area'|'pin'|'device'};
export function approximateLocation(point:LatLng):LatLng|null{
 if(!Number.isFinite(point.lat)||!Number.isFinite(point.lng)||point.lat<22||point.lat>26.6||point.lng<51||point.lng>56.7)return null;
 return {lat:Math.round(point.lat*100)/100,lng:Math.round(point.lng*100)/100};
}
export function validatePreference(value:unknown):LocationPreference|null{
 if(!value||typeof value!=='object')return null;
 const p=value as LocationPreference;
 if(!(p.city==='All'||LOCATION_CITIES.includes(p.city))||!['area','pin','device'].includes(p.source)||typeof p.label!=='string'||!p.label.trim()||p.label.length>80)return null;
 const point=approximateLocation(p);return point?{...point,city:p.city,label:p.label,source:p.source}:null;
}
export function readLocationPreference(){try{return validatePreference(JSON.parse(safeStorage.getItem(LOCATION_KEY)||'null'))}catch{return null}}
export function storeLocationPreference(p:LocationPreference|null){if(p)safeStorage.setItem(LOCATION_KEY,JSON.stringify(p));else safeStorage.removeItem(LOCATION_KEY)}
export function districtPreference(city:City,area:string):LocationPreference|null{
 const point=area===city?UAE_CITY_CENTERS[city]:LOCATION_AREAS[city]?.includes(area)?UAE_DISTRICT_CENTERS[area]:null;
 return point?validatePreference({...point,city,label:area,source:'area'}):null;
}
export function compareDistance(a:Deal,b:Deal,businesses:Parameters<typeof getDealCoordinates>[1],origin:LatLng|null|undefined){
 if(!origin)return 0;
 const distance=(deal:Deal)=>{const p=getDealCoordinates(deal,businesses);return p?calculateHaversineKm(origin.lat,origin.lng,p.lat,p.lng,false):Number.POSITIVE_INFINITY};
 const x=distance(a),y=distance(b);return x===y?0:x-y;
}
