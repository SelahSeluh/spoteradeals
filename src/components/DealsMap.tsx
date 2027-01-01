import {customerText,localizedAED,localizedNumber} from '../lib/customerLocale';
import {getLocalizedTitle} from '../utils/i18nHelper';
import {translateLiteral} from './LocaleText';
import {offerImages,offerImageFallback,isIllustrativeImage} from '../utils/expeditionImages';
import {LocaleText} from './LocaleText';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import {
  Navigation,
  MapPin,
  Star,
  Compass,
  Maximize2,
  ChevronRight,
  ExternalLink,
  Ticket,
  Calendar,
  X,
  Crosshair,

  Filter,
} from 'lucide-react';
import { Deal } from '../types';
import type {DirectoryVenue} from '../lib/venueDirectory';
import {directoryMapPoints} from '../lib/directoryLocations';
import {mapsLink} from '../lib/outing';
import {PlanToggle,useStops} from './Outing';
import { useApp } from '../context/AppContext';
import { getDealCoordinates, calculateHaversineKm, UAE_CITY_CENTERS } from '../lib/geoUtils';

// Leaflet div icons expose role="button" but lack native button activation.
function enableMarkerKeyboard(marker:L.Marker){
  const node=marker.getElement();
  if(!node)return;
  if(marker.options.title)node.setAttribute('aria-label',marker.options.title);
  node.onkeydown=e=>{
    if(e.key!=='Enter' && e.key!==' ')return;
    e.preventDefault();
    e.stopPropagation();
    if(!e.repeat)node.click();
  };
}

interface DealsMapProps {
  deals: Deal[];
  places?: DirectoryVenue[];
  onSelectDeal: (deal: Deal) => void;
  onClaimCoupon?: (deal: Deal) => void;
  onBookNow?: (deal: Deal) => void;
  selectedDealId?: string | null;
  onCloseMap?: () => void;
}

type ProximityFilter = 'all' | 5 | 10 | 25 | 50;

export const DealsMap: React.FC<DealsMapProps> = ({
  deals,
  places=[],
  onSelectDeal,
  onClaimCoupon,
  onBookNow,
  selectedDealId,
  onCloseMap,
}) => {
  const { businesses, language, t, userLocation, requestUserLocation, setSelectedDealId, setActiveView } = useApp();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);

  const outing=useStops();
  const [activePlaceId,setActivePlaceId]=useState<string|null>(null);
  const [activeDealId, setActiveDealId] = useState<string | null>(selectedDealId || null);
  const [proximityRadius, setProximityRadius] = useState<ProximityFilter>('all');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [tilesUnavailable,setTilesUnavailable]=useState(false);
  const fittedBounds=useRef("");


  // Fallback default center: Dubai Marina / JBR hub if user location not granted
  const effectiveUserCoords = useMemo(() => {
    if (userLocation) return userLocation;
    return { lat: 25.0805, lng: 55.1403 }; // Dubai Marina
  }, [userLocation]);

  // Compute deal items with coordinates and distance
  const dealsWithDistance = useMemo(() => {
    return deals.flatMap(deal=>{
      const coords=getDealCoordinates(deal,businesses);
      if(!coords)return [];
      const distanceKm=userLocation?calculateHaversineKm(userLocation.lat,userLocation.lng,coords.lat,coords.lng,false):undefined;
      return [{...deal,coords,distanceKm}];
    });
  },[deals,businesses,userLocation]);

  const placePoints=useMemo(()=>directoryMapPoints(places).filter(({coords})=>proximityRadius==='all'||!!userLocation&&calculateHaversineKm(userLocation.lat,userLocation.lng,coords.lat,coords.lng,false)<=proximityRadius),[places,userLocation,proximityRadius]);
  const activePlace=placePoints.find(p=>p.venue.id===activePlaceId);
  const selectPlace=(id:string)=>{setActiveDealId(null);setActivePlaceId(id)};
  const selectDeal=(id:string)=>{setActivePlaceId(null);setActiveDealId(id)};

  // Filter deals based on proximity radius if set
  const filteredDeals = useMemo(() => {
    let result = dealsWithDistance;
    if (proximityRadius !== 'all') {
      result = result.filter((d) => (d.distanceKm ?? 999) <= proximityRadius);
    }
    // Sort closest first
    return [...result].sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  }, [dealsWithDistance, proximityRadius]);

  const activeDeal = useMemo(() => {
    if (!activeDealId) return null;
    return filteredDeals.find((d) => d.id === activeDealId) || null;
  }, [activeDealId, filteredDeals]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // already initialized

    // Default center around first deal or Dubai Marina
    const initialLat = effectiveUserCoords.lat;
    const initialLng = effectiveUserCoords.lng;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false,
      // A pending Leaflet zoom transition can access a removed pane on navigation.
      zoomAnimation: false,
      fadeAnimation: false,
    });

    // Load the map layer only once.
    const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    const tiles = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });
    tiles.on("tileerror",()=>setTilesUnavailable(true));
    tiles.on("tileload",()=>setTilesUnavailable(false));
    tiles.addTo(map);

    // Zoom control on top right
    L.control
      .zoom({
        position: 'topright',
      })
      .addTo(map);

    // Layer group for deal markers
    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Handle map click to deselect
    map.on('click', (e) => {
      // If clicked on canvas background
      const target = e.originalEvent.target as HTMLElement;
      if (target.classList.contains('leaflet-container')) {
        setActiveDealId(null);setActivePlaceId(null);
      }
    });

    const onEscape=(event:KeyboardEvent)=>{
      if(event.key!=='Escape')return;
      map.closePopup();
      setActiveDealId(null);
      setActivePlaceId(null);
    };
    document.addEventListener('keydown',onEscape);
    // Invalidate size after mount to prevent grey tiles
    const resizeTimer=window.setTimeout(()=>map.invalidateSize({pan:false}),150);
    const resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>map.invalidateSize({pan:false})):undefined;
    resizeObserver?.observe(mapContainerRef.current);

    return () => {
      document.removeEventListener('keydown',onEscape);
      fittedBounds.current='';
      window.clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      tiles.off("tileerror").off("tileload");
      map.stop();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current=null;userMarkerRef.current=null;radiusCircleRef.current=null;
    };
  }, []);

  // Update user location pin and proximity circle
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }
    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
      radiusCircleRef.current = null;
    }

    if (userLocation) {
      // Pulsing user location marker
      const userHtml = `
        <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
          <div class="absolute w-8 h-8 rounded-full bg-[#0D9CFD]/30 animate-ping"></div>
          <div class="w-4 h-4 rounded-full bg-[#0D9CFD] border-2 border-white shadow-md z-10"></div>
        </div>
      `;
      const userIcon = L.divIcon({
        className: 'custom-user-marker',
        html: userHtml,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([userLocation.lat, userLocation.lng], {
        icon: userIcon,
        zIndexOffset: 1000,
      }).addTo(map);
      marker.bindTooltip('Your Location', { permanent: false, direction: 'top' });
      userMarkerRef.current = marker;

      // Draw circle if proximity radius is active
      if (proximityRadius !== 'all') {
        const radiusMeters = proximityRadius * 1000;
        const circle = L.circle([userLocation.lat, userLocation.lng], {
          radius: radiusMeters,
          color: '#0D9CFD',
          weight: 1.5,
          opacity: 0.7,
          fillColor: '#0D9CFD',
          fillOpacity: 0.08,
          dashArray: '6, 6',
        }).addTo(map);
        radiusCircleRef.current = circle;
      }
    }
  }, [userLocation, proximityRadius]);

  // Render Deal Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;

    layer.clearLayers();

    const bounds = L.latLngBounds([]);
    const pins:L.Marker[]=[];

    filteredDeals.forEach((deal) => {
      const isSelected = deal.id === activeDealId;
      const { lat, lng } = deal.coords;
      bounds.extend([lat, lng]);

      // Category / price custom HTML pin
      const priceText = `${deal.merchantConfirmed===true?'':'≈ '}${localizedAED(Number(deal.discountPrice),language)}`;
      const bgClass = isSelected
        ? 'bg-gradient-to-r from-[#0D9CFD] to-[#0284C7] text-white ring-4 ring-blue-300 scale-110 shadow-lg'
        : 'bg-white text-[#0D1B3E] hover:bg-slate-50 border border-slate-200 shadow-md';

      const iconHtml = `
        <div class="group cursor-pointer select-none transition-all duration-200 whitespace-nowrap">
          <div class="relative flex flex-col items-center">
            <div class="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black tracking-tight ${bgClass}">
              <span>${priceText}</span>
              ${
                deal.merchantConfirmed===true && Number.isFinite(deal.discountPercent) && deal.discountPercent >= 25
                  ? `<span class="${isSelected ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-600'} text-[9px] font-bold px-1 rounded-full">-${deal.discountPercent}%</span>`
                  : ''
              }
            </div>
            <!-- Marker Arrow Pointer -->
            <div class="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] ${
              isSelected ? 'border-t-[#0284C7]' : 'border-t-white'
            } -mt-[1px]"></div>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: iconHtml,
        iconSize: [80, 36],
        iconAnchor: [40, 36],
      });

      const marker = L.marker([lat, lng], {
        icon: customIcon,
        title: [deal.businessName,getLocalizedTitle(deal,language),priceText,deal.merchantConfirmed?'':customerText('Offer previews',language)].filter(Boolean).join(' · '),
        zIndexOffset: isSelected ? 900 : 100,
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        selectDeal(deal.id);
        map.panTo([lat, lng], { animate: true, duration: 0.5 });
      });

      marker.addTo(layer);
      enableMarkerKeyboard(marker);
      pins.push(marker);
    });

    // Group venues sharing a documented mall location, keeping the true location unchanged.
    const groups=new Map<string,typeof placePoints>();
    for(const point of placePoints){
      const key=point.coords.lat+':'+point.coords.lng;
      groups.set(key,[...(groups.get(key)||[]),point]);
    }
    for(const group of groups.values()){
      const {coords}=group[0];
      bounds.extend([coords.lat,coords.lng]);
      const selected=group.some(x=>x.venue.id===activePlaceId);
      const marker=L.marker([coords.lat,coords.lng],{
        icon:L.divIcon({className:'spotera-venue-marker',html:'<div style="width:30px;height:30px;border:2px solid white;border-radius:50%;display:grid;place-items:center;background:'+(selected?'#164b93':'#e46e15')+';color:white;font:700 12px system-ui;box-shadow:0 2px 6px #0004">'+(group.length>1?group.length:'●')+'</div>',iconSize:[30,30],iconAnchor:[15,15]}),
        title:group.map(x=>x.venue.name).join(' / '),alt:group.map(x=>x.venue.name).join(' / '),zIndexOffset:selected?850:200
      });
      marker.on('click',e=>{L.DomEvent.stopPropagation(e);if(group.length===1)selectPlace(group[0].venue.id);map.panTo([coords.lat,coords.lng])});
      if(group.length>1){
        const menu=document.createElement('div');
        for(const {venue} of group){const btn=document.createElement('button');btn.type='button';btn.textContent=venue.name;btn.style.cssText='display:block;text-align:left;min-height:36px;color:#164b93;font-weight:700';btn.onclick=()=>{selectPlace(venue.id);map.closePopup()};menu.appendChild(btn)}
        marker.bindPopup(menu);
      }
      marker.addTo(layer);
      enableMarkerKeyboard(marker);
    }

    // Shift overlapping labels in screen space only. A line retains the true anchor.
    const arrange=()=>{
      const occupied:L.Point[]=[];
      for(const pin of pins){
        const el=pin.getElement();
        if(!el)continue;
        const anchor=map.latLngToContainerPoint(pin.getLatLng());
        let offset=0;
        while(Math.abs(offset)<200&&occupied.some(p=>Math.abs(p.x-anchor.x)<108&&Math.abs(p.y-anchor.y-offset)<46)){
          offset+=anchor.y>map.getSize().y/2?-50:50;
        }
        occupied.push(L.point(anchor.x,anchor.y+offset));
        el.style.marginTop=(offset-36)+'px';
        el.querySelector('[data-stem]')?.remove();
        if(offset){
          const line=document.createElement('span');
          line.dataset.stem='true';
          line.style.cssText=`pointer-events:none;position:absolute;left:39px;top:${offset>0?36-offset:31}px;height:${Math.abs(offset)}px;border-left:1px dashed #195994;z-index:-1`;
          el.appendChild(line);
        }
      }
    };
    map.on('zoomend moveend resize',arrange);
    // If initial load or radius changed and bounds are valid, fit view
    const boundsKey=filteredDeals.map(d=>d.id+":"+d.coords.lat+":"+d.coords.lng).join("|")+placePoints.map(p=>p.venue.id).join('|');
    if ((filteredDeals.length>0||placePoints.length>0) && fittedBounds.current!==boundsKey && mapInstanceRef.current) {
      fittedBounds.current=boundsKey;
      map.fitBounds(bounds, {
        paddingTopLeft: [55, 130], paddingBottomRight: [78, 118],
        maxZoom: 14, animate:false,
      });
    }
    arrange();
    return ()=>{map.off('zoomend moveend resize',arrange)};
  }, [filteredDeals, activeDealId,language,placePoints,activePlaceId]);

  // When active deal changes, smoothly center
  useEffect(() => {
    if (!mapInstanceRef.current || !activeDeal) return;
    mapInstanceRef.current.panTo([activeDeal.coords.lat, activeDeal.coords.lng], {
      animate: true,
      duration: 0.4,
    });
  }, [activeDeal]);

  const [denied,setDenied]=useState(false);
  const handleLocateMe = async () => {
    setIsLocating(true);
    try { const ok=await requestUserLocation(); setDenied(!ok); return ok; }
    catch {setDenied(true);return false}
    finally {setIsLocating(false)}
  };
  useEffect(()=>{if(userLocation)mapInstanceRef.current?.setView([userLocation.lat,userLocation.lng],13)},[userLocation]);

  const handleFitAll = () => {
    if (!mapInstanceRef.current || (!filteredDeals.length&&!placePoints.length)) return;
    const bounds = L.latLngBounds([...filteredDeals.map((d):L.LatLngTuple=>[d.coords.lat,d.coords.lng]),...placePoints.map(({coords}):L.LatLngTuple=>[coords.lat,coords.lng])]);
    mapInstanceRef.current.fitBounds(bounds, { paddingTopLeft: [55, 130], paddingBottomRight: [78, 118], maxZoom: 14 });
    setActiveDealId(null);setActivePlaceId(null);
  };

  const openGoogleDirections = (deal: Deal & { coords: { lat: number; lng: number } }) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${deal.coords.lat},${deal.coords.lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="relative w-full h-[calc(100vh-210px)] sm:h-[calc(100vh-230px)] min-h-[360px] sm:min-h-[440px] rounded-3xl overflow-hidden border border-[#E7EBF2] shadow-sm bg-slate-100 flex flex-col">
      {tilesUnavailable&&<p role="status" className="pointer-events-none absolute z-[500] top-28 left-3 right-14 bg-white/95 p-3 rounded-xl text-sm">{customerText("Map tiles are temporarily unavailable. You can still browse offers in the list.",language)}</p>}
      {!filteredDeals.length&&!placePoints.length&&<p role="status" className="absolute bottom-4 left-3 right-3 z-[400] bg-white/95 p-3 rounded-xl text-sm">{customerText("No offers with confirmed map locations match these filters.",language)}</p>}
      {denied&&<p role="status" className="pointer-events-none absolute z-[500] top-16 left-3 right-3 bg-white p-2 rounded-xl text-sm">{customerText('Location unavailable. Choose a city instead.',language)}</p>}
      {/* 1. Floating Top Bar with Proximity Controls & Info */}
      <div className="sd-map-radius absolute top-3 left-3 right-14 z-[400] flex items-center gap-2 overflow-x-auto no-scrollbar pointer-events-none">
        {/* Proximity Radius Selector */}
        <div className="pointer-events-auto flex items-center bg-white/95 backdrop-blur-md px-1 py-1 rounded-full border border-slate-200/80 shadow-md">
          <div className="px-2.5 text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-[#0D9CFD]" />
            <span className="hidden sm:inline"><LocaleText value={"Radius:"}/></span>
          </div>
          {(['all', 5, 10, 25] as ProximityFilter[]).map((r) => {
            const isSelected = proximityRadius === r;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={isSelected} disabled={isLocating} onClick={async()=>{if(r==='all'||userLocation||await handleLocateMe())setProximityRadius(r)}}
                className={`px-3 py-1 text-[11px] font-bold rounded-full transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[#0D9CFD] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {r === 'all' ? t('filterAll') : `${r} km`}
              </button>
            );
          })}
        </div>

      </div>

      {/* 2. Floating Action Controls (Right Side) */}
      <div className="sd-map-tools absolute top-24 right-3 z-[400] flex flex-col gap-2">
        {/* Locate Me Button */}
        <button
          type="button"
          onClick={handleLocateMe} disabled={isLocating} aria-busy={isLocating}
          title={customerText('Find my location',language)} aria-label={customerText('Find my location',language)}
          className="w-11 h-11 rounded-2xl bg-white text-slate-700 hover:text-[#0D9CFD] hover:bg-slate-50 border border-slate-200 shadow-md flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
        >
          <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin text-[#0D9CFD]' : ''}`} />
        </button>

        {/* Fit Bounds Button */}
        <button
          type="button"
          onClick={handleFitAll}
          title={customerText('Show all deals on map',language)} aria-label={customerText('Show all deals on map',language)}
          className="w-11 h-11 rounded-2xl bg-white text-slate-700 hover:text-[#0D9CFD] hover:bg-slate-50 border border-slate-200 shadow-md flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

      </div>

      {/* 3. The Leaflet Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0 flex-1" />

      {/* 4. Active Deal Floating Preview Card (Bottom Drawer) */}
      {activePlace&&<div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-96 z-[450] bg-white rounded-2xl p-4 border border-slate-200 shadow-xl"><button type="button" aria-label={t('close')} className="absolute right-2 top-2 p-2" onClick={()=>setActivePlaceId(null)}><X size={18}/></button><p className="text-xs font-bold text-orange-700">{customerText('Places to discover',language)}</p><h3 className="pr-8 font-bold text-slate-900">{activePlace.venue.name}</h3><p className="text-xs text-slate-600">{activePlace.venue.area}, {activePlace.venue.city}{activePlace.coords.approximate?' · '+({en:'Approximate mall location',ar:'موقع المركز التجاري التقريبي',fr:'Emplacement approximatif du centre commercial',ru:'Примерное местоположение ТЦ',ur:'مال کا اندازاً مقام',af:'Benaderde winkelsentrumligging',zh:'商场大致位置'} as const)[language]:''}</p><div className="flex flex-wrap gap-3 text-sm font-bold text-blue-800 mt-2"><a href={mapsLink(activePlace.venue)} target="_blank" rel="noopener noreferrer">{customerText('Open map',language)}</a><a href={activePlace.venue.source} target="_blank" rel="noopener noreferrer">{customerText('Official source & photos',language)}</a></div><PlanToggle id={activePlace.venue.id} {...outing}/></div>}
      {activeDeal && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-[450] animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="bg-white/98 backdrop-blur-md rounded-3xl p-3.5 border border-slate-200 shadow-2xl relative">
            {/* Close Button */}
            <button
              type="button"
              aria-label={t('close')}
              onClick={() => setActiveDealId(null)}
              className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex gap-3">
              {/* Thumbnail */}
              <button type="button" aria-label={getLocalizedTitle(activeDeal,language)}
                onClick={() => onSelectDeal(activeDeal)}
                className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 bg-slate-100 relative cursor-pointer group"
              >
                <img
                  src={offerImages(activeDeal)[0]}
                  alt={isIllustrativeImage(offerImages(activeDeal)[0])?customerText('Illustrative category photo',language):getLocalizedTitle(activeDeal,language)}
                  onError={e=>{const fallback=offerImageFallback(activeDeal);if(e.currentTarget.getAttribute('src')!==fallback){e.currentTarget.src=fallback;e.currentTarget.alt=customerText('Illustrative category photo',language)}else e.currentTarget.style.visibility='hidden'}}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-1.5 left-1.5 bg-[#FD9302] text-white text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-xs">
                  {activeDeal.merchantConfirmed===true?`-${localizedNumber(activeDeal.discountPercent,language)}%`:customerText("Preview",language)}
                </div>
              </button>

              {/* Info Column */}
              <div className="flex-1 min-w-0 pr-6">
                <div className="flex items-center gap-1 text-[11px] font-bold text-[#0D9CFD] truncate">
                  <span>{translateLiteral(activeDeal.category,language)}</span>
                  {Boolean(activeDeal.district||activeDeal.city)&&<><span>•</span><span>{translateLiteral(activeDeal.district||activeDeal.city,language)}</span></>}
                </div>

                <button type="button"
                  onClick={() => onSelectDeal(activeDeal)}
                  className="text-sm font-black text-slate-900 line-clamp-1 hover:text-[#0D9CFD] cursor-pointer transition-colors mt-0.5"
                >
                  {getLocalizedTitle(activeDeal,language)}
                </button>

                {/* Proximity Distance & Rating */}
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span className="flex items-center gap-0.5 font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-md text-[11px]">
                    <MapPin className="w-3 h-3 text-[#FD9302]" />
                    {activeDeal.distanceKm !== undefined ? `${localizedNumber(Number(activeDeal.distanceKm.toFixed(1)),language)} km` : activeDeal.city}
                  </span>
                  {activeDeal.reviewCount>0&&activeDeal.rating>0&&<span className="flex items-center gap-1 font-bold text-slate-800 text-[11px]">
                    <Star className="w-3 h-3 fill-[#FD9302] text-[#FD9302]" />
                    {activeDeal.rating}
                  </span>}
                </div>

                {/* Price Row */}
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="text-base font-black text-[#0D9CFD]">
                    {localizedAED(activeDeal.discountPrice,language)}
                  </span>
                  {activeDeal.merchantConfirmed&&<span className="text-xs text-slate-400 line-through">{localizedAED(activeDeal.originalPrice,language)}</span>}
                </div>
              </div>
            </div>

            {/* Quick Action Footer */}
            <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onSelectDeal(activeDeal)}
                className="flex-1 min-h-[38px] px-3 bg-[#0D9CFD] hover:bg-[#0284C7] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <span><LocaleText value={"View Deal"}/></span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => openGoogleDirections(activeDeal)}
                title="Get driving / transit directions"
                className="min-h-[38px] px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#0D9CFD]" />
                <span className="hidden sm:inline"><LocaleText value={"Directions"}/></span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Horizontal Deal Mini Carousel on Map Bottom (When no single card is expanded) */}
      {!activeDeal && !activePlace && (filteredDeals.length > 0||placePoints.length>0) && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] pointer-events-none">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar p-1 scroll-p-1 pointer-events-auto">
            {placePoints.map(({venue,coords})=><button type="button" key={venue.id} onClick={()=>{selectPlace(venue.id);mapInstanceRef.current?.panTo([coords.lat,coords.lng])}} className="bg-white rounded-xl p-3 text-start border border-slate-200 shadow-md shrink-0 w-52 min-h-16"><span className="text-xs font-bold text-orange-700 block">{customerText('Places to discover',language)}</span><span className="text-sm font-bold text-slate-900 block truncate">{venue.name}</span><span className="text-xs text-slate-600 block truncate">{venue.area}</span></button>)}
            {filteredDeals.map((deal) => (
              <div
                key={deal.id}
                role="button" tabIndex={0}
                onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectDeal(deal.id)}}}
                onClick={() => selectDeal(deal.id)}
                className="bg-white/95 backdrop-blur-md rounded-2xl p-2 border border-slate-200 shadow-lg flex items-center gap-2.5 shrink-0 w-64 hover:border-[#0D9CFD] cursor-pointer transition-all active:scale-98"
              >
                <img
                  src={offerImages(deal)[0]}
                  alt={isIllustrativeImage(offerImages(deal)[0])?customerText('Illustrative category photo',language):getLocalizedTitle(deal,language)}
                  onError={e=>{const fallback=offerImageFallback(deal);if(e.currentTarget.getAttribute('src')!==fallback){e.currentTarget.src=fallback;e.currentTarget.alt=customerText('Illustrative category photo',language)}else e.currentTarget.style.visibility='hidden'}}
                  loading="lazy" decoding="async" className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-[10px] font-bold text-[#0D9CFD] truncate">
                    {translateLiteral(deal.district || deal.city,language)}{deal.distanceKm!==undefined?` · ${localizedNumber(Number(deal.distanceKm.toFixed(1)),language)} km`:''}
                  </div>
                  <div className="text-xs font-bold text-slate-900 truncate">{getLocalizedTitle(deal,language)}</div>
                  <div className="text-xs font-black text-slate-800">
                    {localizedAED(deal.discountPrice,language)}{' '}
                    {deal.merchantConfirmed?<span className="text-[10px] text-slate-400 line-through">{localizedAED(deal.originalPrice,language)}</span>:<LocaleText value="Indicative price"/>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

