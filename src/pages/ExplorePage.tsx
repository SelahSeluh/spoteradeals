import {openInRange} from '../utils/catalogDates';
import {getDealCoordinates,nearVenue} from '../lib/geoUtils';
import {customerText as discoveryCopy} from '../lib/customerLocale';
import {searchPlaces,matchesWords} from '../lib/venueSearch';
import { ChildrenAgeFilter, matchesChildrenAges } from '../components/ChildrenAgeFilter';
import {VenueDirectory} from '../components/VenueDirectory';
import {discoveryPathForFilters,publicSeoPages} from '../lib/publicSeo';
import {offerSearchText} from '../utils/i18nHelper';
import {translateLiteral} from '../components/LocaleText';
import {useDesignText} from '../components/DesignPrimitives';
import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Heart, CheckCircle2, Map, LayoutGrid, Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/PageHeader';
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
    setLocating(true);
    try {const ok=await requestUserLocation();setDenied(!ok);return ok}
    finally {setLocating(false)}
  }
  const locationNote=denied?<p role="status" className="p-3 text-sm text-blue-900">{discoveryCopy('Location unavailable. Choose a city instead.',language)}</p>:null;

  const d=useDesignText();
  const discoveryPath=discoveryPathForFilters(selectedCity,selectedCategory);
  const landing=publicSeoPages[discoveryPath];
  const [childrenAges, setChildrenAges] = useState<number[]>([]);
  const [query,setQuery]=useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [filter, setFilter] = useState<'All' | 'Nearby' | 'Featured' | 'Popular'>('All');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'limited'>('all');
  const [sortHigh, setSortHigh] = useState(false);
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

    // 7. Sorting
    return [...list].sort((a, b) => Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)||(
      sortHigh
        ? b.discountPercent - a.discountPercent
        : a.discountPrice - b.discountPrice)
    );
  }, [businesses,userLocation,deals, selectedCategory, selectedCity, query, filter, onlyFavorites, availabilityFilter, dateFilter, sortHigh, savedDealIds, childrenAges]);

  const mapped=filteredDeals.filter(deal=>getDealCoordinates(deal,businesses));
  const showDirectory=(viewMode==='grid'||!mapped.length)&&!onlyFavorites&&!childrenAges.length&&filter==='All'&&availabilityFilter==='all'&&!dateFilter.startDate&&!dateFilter.endDate&&searchPlaces(query,selectedCity,selectedCategory,language).length>0;
  return (
    <div className="paper-explore min-h-screen bg-[#F5F7FA] pb-28">
      <div className="pp-explore-title"><h1>{language==='en'?(discoveryPath==='/dubai'?<>Explore Dubai<br/>Deals & Experiences</>:discoveryPath==='/abu-dhabi'?<>Explore Abu Dhabi<br/>Deals & Experiences</>:discoveryPath==='/dining'?<>Discover<br/>Dining Offers</>:<>Explore<br/>Amazing Experiences</>):d('explore')}</h1><span aria-hidden="true">☀</span></div><p className="pp-discovery-description">{language==='en'?landing.description:d('discovery')}</p><div className="fn-explore-search"><label className="fn-search"><Search size={18}/><input aria-label={d('search')} placeholder={d('search')} value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
      <div className="pp-city-chips" aria-label={translateLiteral("Filter by city",language)}>{['All','Dubai','Abu Dhabi','Sharjah'].map(city=><button key={city} aria-pressed={selectedCity===city} onClick={()=>setSelectedCity(city as any)}>{city==='All'?t('filterAll'):translateLiteral(city,language)}</button>)}<label><span>{translateLiteral('More',language)}</span><select aria-label={translateLiteral('Choose city',language)} value={selectedCity} onChange={e=>setSelectedCity(e.target.value as any)}>{['All','Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Umm Al Quwain'].map(city=><option key={city} value={city}>{city==='All'?d('allCities'):translateLiteral(city,language)}</option>)}</select></label></div>
      <div className="mx-4 mt-2 mb-3 flex items-center gap-2" aria-label={translateLiteral('Explore filters',language)}><button type="button" onClick={()=>setActiveView('requests')} className="inline-flex items-center gap-1.5 rounded-full border border-[#d7e2eb] bg-white px-3 py-2 text-xs font-semibold text-[#24517c] shadow-sm hover:bg-[#f2f8fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"><Calculator size={15}/>{translateLiteral('Budget',language)}</button></div>
      {locationNote}
      {/* Header */}
      <PageHeader
        title={onlyFavorites ? t('savedFavoritesTitle') : (selectedCategory && selectedCategory !== 'All' ? translateLiteral(selectedCategory,language) : d('explore'))}
        rightAction={
          <div className="flex items-center gap-2">
            {/* View Mode Segmented Switcher */}
            <div className="flex items-center bg-white border border-[#E7EBF2] p-0.5 rounded-full shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#1A4FBF] text-white shadow-xs'
                    : 'text-[#5F6B82] hover:text-[#0D1B3E]'
                }`}
                title={t('gridMode')}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('gridMode')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-[#1A4FBF] text-white shadow-xs'
                    : 'text-[#5F6B82] hover:text-[#0D1B3E]'
                }`}
                title={t('mapMode')}
              >
                <Map className="w-3.5 h-3.5" />
                <span>{t('mapMode')}</span>
              </button>
            </div>

            {/* Sort button */}
            <button
              type="button"
              onClick={() => setSortHigh(!sortHigh)}
              aria-label={t('sortBy')}
              className="w-10 h-10 rounded-full bg-white border border-[#E7EBF2] shadow-xs flex items-center justify-center text-[#0D1B3E] hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1 space-y-4">
        {/* Filter Pills & Quick Controls */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {/* Favorites Only Toggle */}
          <button
            type="button"
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`min-h-[38px] px-3.5 rounded-full text-[13px] font-bold flex items-center gap-1.5 transition-all cursor-pointer select-none shrink-0 ${
              onlyFavorites
                ? 'bg-[#F5820A] text-white shadow-xs'
                : 'bg-white text-[#5F6B82] border border-[#E7EBF2] hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white text-white' : 'text-[#F5820A]'}`} />
            <span>{t('favorites')} {savedDealIds.length > 0 ? `(${savedDealIds.length})` : ''}</span>
          </button>

          {/* Core filters */}
          {filters.map((item) => {
            const active = filter === item && !onlyFavorites;
            const filterLabel =
              item === 'All' ? t('filterAll') :
              item === 'Nearby' ? discoveryCopy('Within 10 km',language) :
              item === 'Featured' ? t('filterFeatured') :
              t('filterPopular');
            return (
              <button
                key={item}
                type="button"
                disabled={locating} aria-pressed={active} onClick={async () => {
                  if(item==='Nearby'&&!await locate())return;
                  setFilter(item);
                  if (onlyFavorites) setOnlyFavorites(false);
                }}
                className={`min-h-[38px] px-4 rounded-full text-[13px] font-bold transition-all cursor-pointer select-none shrink-0 ${
                  active
                    ? 'bg-[#1A4FBF] text-white shadow-xs'
                    : 'bg-white text-[#5F6B82] border border-[#E7EBF2] hover:bg-slate-50'
                }`}
              >
                {filterLabel}
              </button>
            );
          })}

          {/* Availability Filter Toggle */}
          <button
            type="button"
            onClick={() => {
              if (availabilityFilter === 'all') setAvailabilityFilter('available');
              else if (availabilityFilter === 'available') setAvailabilityFilter('limited');
              else setAvailabilityFilter('all');
            }}
            className={`min-h-[38px] px-3 rounded-full text-[12px] font-bold border transition-all cursor-pointer select-none shrink-0 flex items-center gap-1 ${
              availabilityFilter !== 'all'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-white text-[#5F6B82] border-[#E7EBF2]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {availabilityFilter === 'all' ? t('filterAll') : availabilityFilter === 'available' ? t('filterAvailable') : t('filterLimited')}
            </span>
          </button>

          {selectedCategory && selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="min-h-[38px] px-3.5 rounded-full text-[12px] font-bold bg-[#FFF1E3] text-[#F5820A] border border-[#F5820A]/30 hover:bg-[#ffe6cc] transition-all cursor-pointer shrink-0"
            >
              {t('clearFilters')} ×
            </button>
          )}
        </div>

        <ChildrenAgeFilter ages={childrenAges} onChange={setChildrenAges} language={language} />

        {/* Date Range & UAE Holiday Period Picker */}
        <details className="pp-date-picker"><summary>{translateLiteral('Date',language)} <span>⌄</span></summary><DateRangeFilter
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

        {/* Result Row */}
        <div className="flex items-center justify-between text-[12px] text-[#5F6B82] px-0.5">
          <span>{filteredDeals.length} {t('dealsCount')}</span>
          <span className="font-bold text-[#1A4FBF]">
            {sortHigh ? t('sortDiscount') : translateLiteral('Sort: Price low to high',language)}
          </span>
        </div>

        {/* View Mode Switching: Interactive Map or Deals Grid */}
        {viewMode==='map'&&mapped.length<filteredDeals.length&&<p role="status" className="text-sm text-blue-900">{mapped.length} / {filteredDeals.length} · {t('mapMode')} <button className="min-h-11 px-3 underline" onClick={()=>setViewMode('grid')}>{t('gridMode')}</button></p>}
        {viewMode === 'map' && mapped.length ? (
          <div className="w-full">
            <React.Suspense fallback={<p role="status">{t('loading')}</p>}>
              <DealsMap
                deals={filteredDeals}
                onSelectDeal={(deal) => {
                  setSelectedDealId(deal.id);
                  setActiveView('deal-detail');
                }}
                onClaimCoupon={onClaimCoupon}
                onBookNow={onBookNow}
                onCloseMap={() => setViewMode('grid')}
              />
            </React.Suspense>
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
                setFilterResetKey(key=>key+1);
                setQuery('');
                setChildrenAges([]);
                setSelectedCity('All');
                setDateFilter({startDate:'',endDate:'',preset:'all'});
                setSortHigh(false);
                setFilter('All');
                setOnlyFavorites(false);
                setAvailabilityFilter('all');
                setSelectedCategory('All');
              }}
            />
          )
        )}
      </div>

      {showDirectory&&<div className="max-w-7xl mx-auto px-4"><VenueDirectory query={query} city={selectedCity} category={selectedCategory}/></div>}
      {/* Floating View Switcher Pill for quick thumb access */}
      <div className="pp-map-shortcut fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={() => setViewMode(viewMode === 'grid' ? 'map' : 'grid')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D1B3E] hover:bg-[#1A4FBF] text-white font-bold text-xs shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-95 cursor-pointer border border-white/20 select-none"
        >
          {viewMode === 'grid' ? (
            <>
              <Map className="w-4 h-4 text-[#0D9CFD]" />
              <span>{t('openMap')}</span>
            </>
          ) : (
            <>
              <LayoutGrid className="w-4 h-4 text-[#FD9302]" />
              <span>{t('gridMode')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

