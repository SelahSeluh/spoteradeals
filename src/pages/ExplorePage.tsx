import {PriceRange} from '../components/PriceRange';
import {emptyPriceRange,filterPrice,hasPriceRange,sortByPrice,invalidPriceRange} from '../utils/priceDiscovery';
import {compareDistance} from '../lib/locationPreference';
import {openInRange} from '../utils/catalogDates';
import {getDealCoordinates,nearVenue} from '../lib/geoUtils';
import {customerText as discoveryCopy} from '../lib/customerLocale';
import {directoryMapPoints} from '../lib/directoryLocations';
import {searchPlaces,matchesWords} from '../lib/venueSearch';
import { matchesChildrenAges } from '../components/ChildrenAgeFilter';
import {VenueDirectory} from '../components/VenueDirectory';

import {offerSearchText} from '../utils/i18nHelper';
import {translateLiteral} from '../components/LocaleText';
import {useDesignText} from '../components/DesignPrimitives';
import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Heart, Map, LayoutGrid, X, Utensils, Landmark, Waves, Compass, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {FamilyOptions,useDiscoveryLabels} from '../components/DiscoveryControls';
import { DealCard } from '../components/DealCard';
import { EmptyState } from '../components/EmptyState';
import { DateRangeFilter } from '../components/DateRangeFilter';
import { Deal, DateFilterPreset } from '../types';
import {isOfferAvailable} from '../utils/offerAvailability';
import {matchesCategory} from '../utils/categoryMatching';

const DealsMap = React.lazy(() => import('../components/DealsMap').then(module => ({ default: module.DealsMap })));

interface ExplorePageProps {
  onClaimCoupon: (deal: Deal) => void;
  onBookNow: (deal: Deal) => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({ onClaimCoupon, onBookNow }) => {
  const {
    deals, businesses, userLocation, requestUserLocation,
    selectedCity,
    setSelectedCity,
    selectedCategory,
    setSelectedCategory,
    user,
    toggleFavoriteDeal,
    setActiveView,
    setSelectedDealId,
    holidays,
    language,
    isRtl,
    t,
  } = useApp();
  const [denied,setDenied]=useState(false);
  const [locating,setLocating]=useState(false);
  async function locate(){
    if(userLocation){setDenied(false);return true}
    setLocating(true);
    try {const ok=await requestUserLocation();setDenied(!ok);return ok}
    finally {setLocating(false)}
  }
  const locationNote=denied?<p role="status" className="p-3 text-sm text-blue-900">{discoveryCopy('Location unavailable. Choose a city instead.',language)}</p>:null;

  const d=useDesignText();
  const labels=useDiscoveryLabels();
  const panel=React.useRef<HTMLDialogElement>(null);
  // Older Safari/WKWebView versions render the dialog element but lack showModal().
  // Keep the same filter UI available with a keyboard-accessible modal fallback.
  const [fallbackPanelOpen,setFallbackPanelOpen]=useState(false);
  const openPanel=()=>{
    const dialog=panel.current;
    if(!dialog)return;
    if(typeof dialog.showModal==='function'){
      if(!dialog.open)dialog.showModal();
    }else setFallbackPanelOpen(true);
  };
  const closePanel=()=>{
    const dialog=panel.current;
    if(dialog&&typeof dialog.close==='function'&&dialog.open)dialog.close();
    setFallbackPanelOpen(false);
  };
  React.useEffect(()=>{
    if(!fallbackPanelOpen||!panel.current)return;
    const dialog=panel.current;
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const focusable=()=>Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],summary,[tabindex="0"]')).filter(e=>e.getClientRects().length>0);
    (focusable()[0]||dialog).focus();
    const onKey=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();setFallbackPanelOpen(false);return}
      if(e.key!=='Tab')return;
      const items=focusable(),first=items[0],last=items[items.length-1];
      if(!first){e.preventDefault();dialog.focus();return}
      const active=document.activeElement;
      if(e.shiftKey&&(active===first||!dialog.contains(active))){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&(active===last||!dialog.contains(active))){e.preventDefault();first.focus()}
    };
    document.addEventListener('keydown',onKey);
    return ()=>{document.removeEventListener('keydown',onKey);document.body.style.overflow=overflow;previous?.focus()};
  },[fallbackPanelOpen]);
  const [childrenAges, setChildrenAges] = useState<number[]>([]);
  const [query,setQuery]=useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [filter, setFilter] = useState<'All' | 'Nearby' | 'Featured' | 'Popular'>('All');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'limited'>('all');
  const [sort,setSort]=useState('recommended');
  const [range,setRange]=useState(emptyPriceRange);
  const [filterResetKey,setFilterResetKey]=useState(0);

  // Date Range Filter State
  const [dateFilter, setDateFilter] = useState<{
    startDate: string;
    endDate: string;
    preset: DateFilterPreset;
    selectedHolidayId?: string;
  }>({
    startDate: '',
    endDate: '',
    preset: 'all',
  });

  const filters: ('All' | 'Nearby' | 'Featured' | 'Popular')[] = [
    'All',
    'Nearby',
    'Featured',
    'Popular',
  ];

  const savedDealIds = user.savedDealIds || [];

  const filteredDeals = useMemo(() => {
    // 1. Base published deals
    let list = deals.filter((d) => isOfferAvailable(d) && matchesChildrenAges(d, childrenAges));
    if (String(selectedCity).toLowerCase() !== 'all') {
      list = list.filter(d => d.city.toLowerCase() === String(selectedCity).toLowerCase());
    }

    if(query.trim())list=list.filter(d=>matchesWords(query,offerSearchText(d)));
    // 2. Favorites only toggle
    if (onlyFavorites) {
      list = list.filter((deal) => savedDealIds.includes(deal.id));
    }

    // 3. Category filtering
    if (selectedCategory && selectedCategory !== 'All') {
      list = list.filter((deal) =>
        matchesCategory(deal,selectedCategory)
      );
    }

    // 4. Availability filtering
    if (availabilityFilter === 'available') {
      list = list.filter((deal) => deal.merchantConfirmed===true && (!deal.availability || deal.availability === 'available'));
    } else if (availabilityFilter === 'limited') {
      list = list.filter((deal) => deal.merchantConfirmed===true && deal.availability === 'limited');
    }

    // 5. Chip filters

    list = list.filter((deal) => {
      if (filter === 'Nearby') {
        return nearVenue(deal,businesses,userLocation);
      }
      if (filter === 'Featured') {
        return deal.isFeatured;
      }
      if (filter === 'Popular') {
        return deal.merchantConfirmed===true && (deal.reviewCount>0 && deal.rating>=4.7);
      }
      return true;
    });

    // 6. Date Range & Availability filtering
    if(dateFilter.startDate||dateFilter.endDate){
      list=list.filter(deal=>openInRange(deal,dateFilter.startDate,dateFilter.endDate));
    }

    list=filterPrice(list,range);
    if(sort==='low'||sort==='high')return sortByPrice(list,sort);
    if(sort==='discount')return list.sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)||b.discountPercent-a.discountPercent);
    // Rotate categories so the first screen has a mix of experiences.
    const rank=(deal:Deal)=>matchesCategory(deal,'Restaurants')?0:deal.category==='Attractions'?1:deal.category==='Entertainment'?2:3;
    const buckets=[0,1,2,3].map(n=>list.filter(deal=>rank(deal)===n));
    const mixed:Deal[]=[];
    for(let i=0;i<Math.max(...buckets.map(group=>group.length));i++){
      for(const group of buckets)if(group[i])mixed.push(group[i]);
    }
    return mixed.sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)||compareDistance(a,b,businesses,userLocation));
  }, [businesses,userLocation,deals, selectedCategory, selectedCity, query, filter, onlyFavorites, availabilityFilter, dateFilter, sort, range, savedDealIds, childrenAges]);

  const mapped=filteredDeals.filter(deal=>getDealCoordinates(deal,businesses));
  const unmapped=filteredDeals.filter(deal=>!getDealCoordinates(deal,businesses));
  const hasVerifiedDiscount=filteredDeals.some(deal=>deal.merchantConfirmed===true&&deal.discountPercent>0);
  React.useEffect(()=>{if(sort==='discount'&&!hasVerifiedDiscount)setSort('recommended')},[sort,hasVerifiedDiscount]);


  const places=!hasPriceRange(range)&&!onlyFavorites&&!childrenAges.length&&filter==='All'&&availabilityFilter==='all'&&!dateFilter.startDate&&!dateFilter.endDate?searchPlaces(query,selectedCity,selectedCategory,language):[];
  const showDirectory=places.length>0;
  const directoryPoints=directoryMapPoints(places);
  const canMap=mapped.length>0||showDirectory;
  const unpinned=places.length-directoryPoints.length;
  const mapOpen=viewMode==='map'&&canMap;
  const viewBar=React.useRef<HTMLDivElement>(null);
  React.useEffect(()=>{if(mapOpen)viewBar.current?.scrollIntoView?.({block:'start',behavior:'instant'});},[mapOpen]);
  const count=[onlyFavorites,filter!=='All',availabilityFilter!=='all',!!childrenAges.length,dateFilter.preset!=='all'||!!dateFilter.startDate,sort!=='recommended',hasPriceRange(range)].filter(Boolean).length;
  const categories=[
    {id:'All',title:t('filterAll'),icon:Compass},
    {id:'Restaurants',title:labels.dining,icon:Utensils},
    {id:'Attractions',title:d('attractions'),icon:Landmark},
    {id:'Waterparks',title:discoveryCopy('Waterparks',language),icon:Waves},
    {id:'Entertainment',title:translateLiteral('Entertainment',language),icon:Compass},
    {id:'Shopping',title:translateLiteral('Shopping',language),icon:ShoppingBag},
    {id:'Kids Play Areas',title:discoveryCopy('Indoor Play',language),icon:ShoppingBag}
  ];
  function reset(){
    panel.current?.querySelectorAll('details').forEach(section=>section.open=false);
    setFilterResetKey(k=>k+1);setChildrenAges([]);setFilter('All');setSort('recommended');setRange(emptyPriceRange);
    setDateFilter({startDate:'',endDate:'',preset:'all'});setDenied(false);
    setOnlyFavorites(false);setAvailabilityFilter('all');
  }
  React.useEffect(()=>{if(viewMode==='map'&&!canMap)setViewMode('grid')},[canMap,viewMode]);
  const previews=filteredDeals.length>0&&filteredDeals.every(d=>!d.merchantConfirmed);
  return (
    <div className="paper-explore sd-discovery" dir={isRtl?'rtl':'ltr'}>
      <section className="sd-controls">
        <div className="sd-title"><h1>{d('explore')}</h1></div>
        <div className="fn-explore-search sd-search">
          <label><Search size={20}/><input type="search" aria-label={labels.search} placeholder={labels.search} value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <button type="button" aria-haspopup="dialog" className="sd-filter-btn" onClick={openPanel}><SlidersHorizontal size={17}/>{labels.filters}{count>0&&<b>{count}</b>}</button>
        </div>
        <div className="sd-cats" role="group" aria-label={t('filterByCategory')}>
          {categories.map(({id,title,icon:Icon})=><button type="button" key={id} aria-pressed={selectedCategory===id} onClick={()=>setSelectedCategory(id as typeof selectedCategory)}><Icon size={16}/>{title}</button>)}
          {!categories.some(c=>c.id===selectedCategory)&&<button type="button" aria-pressed="true" onClick={()=>setSelectedCategory('All')}>{translateLiteral(selectedCategory,language)} ×</button>}
        </div>
        {fallbackPanelOpen&&<div className="sd-filter-fallback-backdrop" aria-hidden="true" onClick={closePanel}/>}
        <dialog className={`sd-filter-panel${fallbackPanelOpen?' sd-filter-fallback':''}`} ref={panel} open={fallbackPanelOpen||undefined} role="dialog" aria-modal="true" tabIndex={-1} aria-labelledby="sd-filter-name" onClick={e=>{if(e.target===panel.current)closePanel()}}>
          <div className="sd-panel-inner">
            <div className="sd-panel-top"><h2 id="sd-filter-name">{labels.filters}</h2><button type="button" aria-label={t('close')} onClick={closePanel}><X size={20}/></button></div>
            <div className="sd-fields">
              <label>{t('sortBy')}<select value={sort} onChange={e=>setSort(e.target.value)}>
                <option value="recommended">{labels.recommended}</option>
                <option value="low">{t('sortPriceLow')}</option>
                <option value="high">{t('sortPriceHigh')}</option>
                {hasVerifiedDiscount&&<option value="discount">{t('sortDiscount')}</option>}
              </select></label>
              <PriceRange value={range} onChange={setRange}/>
              <div className="sd-options">
                {filters.map(item=><button key={item} type="button" aria-pressed={filter===item} disabled={locating} onClick={async()=>{
                  if(item==='Nearby'&&!await locate())return;
                  setDenied(false);setFilter(item);
                }}>{item==='All'?t('filterAll'):item==='Nearby'?discoveryCopy('Within 10 km',language):item==='Featured'?t('filterFeatured'):t('filterPopular')}</button>)}
                <button type="button" aria-pressed={onlyFavorites} onClick={()=>setOnlyFavorites(!onlyFavorites)}><Heart size={16}/>{t('favorites')}</button>
              </div>
              {locationNote}
              <label>{labels.availability}<select value={availabilityFilter} onChange={e=>setAvailabilityFilter(e.target.value as typeof availabilityFilter)}>
                <option value="all">{t('filterAll')}</option><option value="available">{t('filterAvailable')}</option><option value="limited">{t('filterLimited')}</option>
              </select></label>
              <details className="sd-family-options"><summary>{translateLiteral('Date',language)}{dateFilter.startDate&&' · '+dateFilter.startDate}</summary><DateRangeFilter
          key={filterResetKey}
          startDate={dateFilter.startDate}
          endDate={dateFilter.endDate}
          preset={dateFilter.preset}
          selectedHolidayId={dateFilter.selectedHolidayId}
          holidays={holidays}
          onApplyFilter={(range) => setDateFilter(range)}
          onClearFilter={() =>
            setDateFilter({
              startDate: '',
              endDate: '',
              preset: 'all',
              selectedHolidayId: undefined,
            })
          }
          resultsCount={filteredDeals.length}
        /></details>
              <FamilyOptions ages={childrenAges} onChange={setChildrenAges}/>
            </div>
            <div className="sd-panel-actions">
              <button type="button" onClick={reset}>{t('resetAll')}</button>
              <button type="button" disabled={locating||invalidPriceRange(range)} onClick={closePanel}>{labels.show}</button>
            </div>
          </div>
        </dialog>
        <div className="sd-view" ref={viewBar}>
          <span role="status">{mapOpen?labels.onMap:!filteredDeals.length&&places.length?discoveryCopy('Places to discover',language):previews?discoveryCopy('Offer previews',language):labels.results} · {mapOpen?(mapped.length+directoryPoints.length)+'/'+(filteredDeals.length+places.length):filteredDeals.length||places.length}</span>
          <label className="spotera-quick-sort">{t('sortBy')}<select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">{labels.recommended}</option><option value="low">{t('sortPriceLow')}</option><option value="high">{t('sortPriceHigh')}</option>{hasVerifiedDiscount&&<option value="discount">{t('sortDiscount')}</option>}</select></label>
          <div className="sd-segment">
            <button type="button" title={t('gridMode')} aria-pressed={!mapOpen} onClick={()=>setViewMode('grid')}><LayoutGrid size={16}/>{t('gridMode')}</button>
            <button type="button" title={t('mapMode')} disabled={!canMap} aria-pressed={mapOpen} onClick={()=>setViewMode('map')}><Map size={16}/>{t('mapMode')}</button>
          </div>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {mapOpen ? (
          <div className="sd-map-wrap w-full">
            <React.Suspense fallback={<p role="status">{t('loading')}</p>}>
              <DealsMap
                deals={filteredDeals}
                places={places}
                onSelectDeal={(deal) => {
                  setSelectedDealId(deal.id);
                  setActiveView('deal-detail');
                }}
                onClaimCoupon={onClaimCoupon}
                onBookNow={onBookNow}
                onCloseMap={() => setViewMode('grid')}
              />
            </React.Suspense>
            {unpinned>0&&<p className="mt-3 text-sm text-slate-600" role="status">{unpinned} · {({en:'Places without a verified pin — use the map links below.',ar:'أماكن دون نقطة موثقة — استخدم روابط الخريطة أدناه.',fr:'Lieux sans repère vérifié — utilisez les liens ci-dessous.',ru:'Места без проверенной метки — используйте ссылки ниже.',ur:'تصدیق شدہ پن کے بغیر مقامات — نیچے نقشے کے لنکس استعمال کریں۔',af:'Plekke sonder ’n bevestigde pen — gebruik die skakels hieronder.',zh:'尚无已核实标记的地点，请使用下方地图链接。'} as const)[language]}</p>}
            {unmapped.length>0&&<section className="mt-5 space-y-3" aria-label={discoveryCopy('Offers without a verified map location',language)}>
              <h2 className="text-lg font-bold">{discoveryCopy('Offers without a verified map location',language)}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{unmapped.map(deal=><DealCard key={deal.id} deal={deal}/>)}</div>
            </section>}
          </div>
        ) : (
          /* Responsive Deals Grid (1 col mobile, 2 col tablet, 3-4 col desktop) */
          filteredDeals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filteredDeals.map((deal,index) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  priorityImage={index<3}
                  saved={savedDealIds.includes(deal.id)}
                  onPress={() => {
                    setSelectedDealId(deal.id);
                    setActiveView('deal-detail');
                  }}
                  onToggleFavorite={() => toggleFavoriteDeal(deal.id)}
                />
              ))}
            </div>
          ) : showDirectory ? null : (
            <EmptyState
              icon="search"
              title={t('noOffersFound')}
              description={onlyFavorites ? t('emptyStateFavoritesDesc') : t('noOffersDesc')}
              actionText={onlyFavorites ? t('emptyStateBrowseDeals') : t('emptyStateResetFilters')}
              onAction={() => {
                reset();setQuery('');setSelectedCity('All');setSelectedCategory('All');
              }}
            />
          )
        )}
      </div>

      {showDirectory&&<div className="max-w-7xl mx-auto px-4"><VenueDirectory query={query} city={selectedCity} category={selectedCategory}/></div>}
    </div>
  );
};
