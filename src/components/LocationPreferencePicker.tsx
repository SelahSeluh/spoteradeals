import React,{useEffect,useRef,useState} from 'react';
import {MapPin,LocateFixed,X} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {customerText} from '../lib/customerLocale';
import {translateLiteral} from './LocaleText';
import {approximateLocation,districtPreference,LOCATION_AREAS,LOCATION_CITIES,type LocationPreference} from '../lib/locationPreference';
import {UAE_CITY_CENTERS,type LatLng} from '../lib/geoUtils';
import type {City} from '../types';
function PinMap({center,onPick}:{center:LatLng;onPick:(p:LatLng)=>void}){
 const {language}=useApp();const el=useRef<HTMLDivElement>(null),callback=useRef(onPick);callback.current=onPick;
 const [failed,setFailed]=useState(false);
 useEffect(()=>{let disposed=false;let remove:(()=>void)|undefined;void import('leaflet').then(({default:L})=>{
 if(disposed||!el.current)return;
 const map=L.map(el.current,{scrollWheelZoom:false}).setView([center.lat,center.lng],12);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:18}).addTo(map);
 const marker=L.circleMarker([center.lat,center.lng],{radius:9,color:'#08458e',fillColor:'#ff771c',fillOpacity:1}).addTo(map);
 map.on('click',e=>{const point=approximateLocation(e.latlng);if(point){marker.setLatLng([point.lat,point.lng]);callback.current(point)}});map.invalidateSize();remove=()=>map.remove();
 }).catch(()=>{if(!disposed)setFailed(true)});return()=>{disposed=true;remove?.()}},[center.lat,center.lng]);
 return <div className="spotera-location-map" ref={el}>{failed?customerText('Map unavailable. Choose an area instead.',language):null}</div>;
}
export function LocationPreferencePicker({onClose}:{onClose:()=>void}){
 const {language,selectedCity,savedLocation,saveLocationPreference}=useApp();const tr=(s:string)=>customerText(s,language);
 const initial=selectedCity==='All'?'Dubai':selectedCity;
 const [city,setCity]=useState<City|'All'>(savedLocation?.city||initial);
 const [draft,setDraft]=useState<LocationPreference|null>(savedLocation||null);
 const [query,setQuery]=useState('');const [map,setMap]=useState(false);const [mapOrigin,setMapOrigin]=useState<LatLng|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);const alive=useRef(true);
 useEffect(()=>{alive.current=true;dialog.current?.showModal?.();return()=>{alive.current=false}},[]);
 const areas=city==='All'?[]:[city,...(LOCATION_AREAS[city]||[])];
 const center=UAE_CITY_CENTERS[city==='All'?'Dubai':city];
 function useGPS(){setError(false);setBusy(true);
 if(!navigator.geolocation){setBusy(false);setError(true);return}
 navigator.geolocation.getCurrentPosition(p=>{if(!alive.current)return;const point=approximateLocation({lat:p.coords.latitude,lng:p.coords.longitude});setBusy(false);if(!point){setError(true);return}setDraft({...point,city:'All',label:'Current area',source:'device'});setCity('All');setMap(false)},()=>{if(alive.current){setBusy(false);setError(true)}},{enableHighAccuracy:false,timeout:8000,maximumAge:600000});
 }
 return <dialog className="spotera-location-dialog" ref={dialog} onCancel={onClose} aria-labelledby="nearby-heading"><div className="spotera-location-content"><header><div><h2 id="nearby-heading">{tr('Choose your nearby area')}</h2><p>{tr('Discover experiences closer to you.')}</p></div><button className="fn-icon" type="button" aria-label={tr('Close')} onClick={onClose}><X/></button></header>
 <label>{tr('Choose city')}<select value={city} onChange={e=>{setCity(e.target.value as City|'All');setDraft(null);setQuery('');setMap(false)}} disabled={busy}><option value="All">{tr('All UAE')}</option>{LOCATION_CITIES.map(c=><option key={c}>{translateLiteral(c,language)}</option>)}</select></label>
 <button type="button" className="spotera-location-gps" disabled={busy} onClick={useGPS}><LocateFixed size={18}/>{tr(busy?'Locating…':'Use current location')}</button>
 {error&&<p role="status">{tr('Location unavailable. Choose a city instead.')}</p>}
 {city!=='All'&&<><label>{tr('Search area')}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr('Search area')}/></label><div className="spotera-area-list">{areas.filter(a=>a.toLowerCase().includes(query.toLowerCase())||translateLiteral(a,language).toLowerCase().includes(query.toLowerCase())).map(a=><button type="button" aria-pressed={draft?.label===a&&draft.source==='area'} key={a} onClick={()=>{setDraft(districtPreference(city,a));setMap(false)}}><MapPin size={15}/>{translateLiteral(a,language)}</button>)}</div></>}
 <button type="button" className="spotera-location-gps" onClick={()=>{if(!map)setMapOrigin(draft||center);setMap(v=>!v)}} aria-expanded={map}>{tr('Choose on map')}</button>
 {map&&<><p>{tr('Tap the map to select an approximate area.')}</p><PinMap center={mapOrigin||center} onPick={point=>setDraft({...point,city,label:'Selected area',source:'pin'})}/></>}
 {draft&&draft.source!=='area'&&<label>{tr('Area name (optional)')}<input maxLength={60} value={['Selected area','Current area'].includes(draft.label)?'':draft.label} onChange={e=>setDraft({...draft,label:e.target.value|| (draft.source==='device'?'Current area':'Selected area')})} placeholder={tr('Area name (optional)')}/></label>}{draft&&<p className="spotera-location-selected"><MapPin size={16}/>{translateLiteral(tr(draft.label),language)}</p>}
 <p className="spotera-location-privacy">{tr('Only an approximate area is saved on this device. You can change or remove it anytime.')}</p>
 <button type="button" className="spotera-location-confirm" disabled={!draft||busy} onClick={()=>{if(draft){saveLocationPreference(draft);onClose()}}}>{tr('Confirm location')}</button>
 <button type="button" className="spotera-location-clear" onClick={()=>{saveLocationPreference(null);onClose()}}>{tr('Clear nearby area')}</button>
 </div></dialog>;
}
