import {PriceRange} from '../components/PriceRange';
import {emptyPriceRange,filterPrice,hasPriceRange,sortByPrice,invalidPriceRange} from '../utils/priceDiscovery';
import {compareDistance} from '../lib/locationPreference';
import {FamilyOptions,useDiscoveryLabels} from '../components/DiscoveryControls';
import {searchPlaces,matchesWords} from '../lib/venueSearch';
import {nearVenue} from '../lib/geoUtils';
import {customerText as discoveryCopy} from '../lib/customerLocale';
import { matchesChildrenAges } from '../components/ChildrenAgeFilter';
import {VenueDirectory} from '../components/VenueDirectory';
import {offerSearchText} from '../utils/i18nHelper';
import {isOfferAvailable} from '../utils/offerAvailability';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DealCard } from '../components/DealCard';
import { SmartFilterChips, FilterState } from '../components/SmartFilterChips';
import { SearchHistoryDropdown } from '../components/SearchHistoryDropdown';
import { useSearchHistory } from '../hooks/useSearchHistory';

export const SearchPage: React.FC = () => {
  const {
    deals, selectedCity, businesses, userLocation, requestUserLocation,
    searchQuery,
    setSearchQuery,
    setActiveView,
    setSelectedDealId,
    toggleFavoriteDeal,
    user,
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

  const labels=useDiscoveryLabels();
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [childrenAges, setChildrenAges] = useState<number[]>([]);
  const [range,setRange]=useState(emptyPriceRange);
  const [sort,setSort]=useState('recommended');
  const [filterState, setFilterState] = useState<FilterState>({});
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const { history, addSearch, removeSearch, clearAll } = useSearchHistory(user?.id);

  // Close history dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsHistoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSearch = (query: string) => {
    setLocalQuery(query);
    setSearchQuery(query);
    addSearch(query);
    setIsHistoryOpen(false);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (localQuery.trim()) {
      addSearch(localQuery.trim());
      setSearchQuery(localQuery.trim());
    }
    setIsHistoryOpen(false);
  };

  const handleClear = () => {
    setLocalQuery('');
    setSearchQuery('');
    setFilterState({});setChildrenAges([]);setDenied(false);setRange(emptyPriceRange);setSort('recommended');
  };

  // Comprehensive multi-filter matching logic
  const results = useMemo(() => {
    let list = deals.filter(deal => (selectedCity==='All'||deal.city===selectedCity) && isOfferAvailable(deal) && matchesChildrenAges(deal, childrenAges));

    // 1. Text keyword search across title, description, category, business, location, tags
    const q = localQuery.trim().toLowerCase();
    if (q) {
      list=list.filter(deal=>matchesWords(q,offerSearchText(deal)));
    }

    // 2. Smart Filter Chips evaluation
    if (filterState.nearMe) {
      list = list.filter((d) => nearVenue(d,businesses,userLocation));
    }
    if (filterState.mostPopular) {
      list = list.filter((d) => d.merchantConfirmed && d.reviewCount>0 && d.rating>=4.7);
    }
    if (filterState.bestRated) {
      list = list.filter((d) => d.reviewCount>0 && d.rating >= 4.7);
    }
    if (filterState.kidsOnly) {
      list = list.filter(
        (d) =>
          d.category.toLowerCase().includes('kids') ||
          d.category.toLowerCase().includes('play') ||
          (d.tags && d.tags.some((t) => t.toLowerCase().includes('kids')))
      );
    }
    if (filterState.familyOnly) {
      list = list.filter(
        (d) =>
          d.category.toLowerCase().includes('family') ||
          (d.tags && d.tags.some((t) => t.toLowerCase().includes('family')))
      );
    }
    if (filterState.attractionsOnly) {
      list = list.filter((d) => d.category.toLowerCase().includes('attraction'));
    }
    if (filterState.foodOnly) {
      list = list.filter(
        (d) =>
          d.category.toLowerCase().includes('restaurant') ||
          d.category.toLowerCase().includes('food') ||
          d.category.toLowerCase().includes('dining')
      );
    }
    if (filterState.activitiesOnly) {
      list = list.filter(
        (d) =>
          d.category.toLowerCase().includes('activit') ||
          d.category.toLowerCase().includes('sport') ||
          d.category.toLowerCase().includes('entertain')
      );
    }
    if (filterState.under100Aed) {
      list = list.filter((d) => (d.discountPrice || 0) < 100);
    }
    if (filterState.highDiscount) {
      list = list.filter((d) => d.merchantConfirmed && (d.discountPercent || 0) >= 35);
    }
    if (filterState.isNew) {
      list = list.filter((d) => d.isFeatured || d.isTrending);
    }

    list=filterPrice(list,range);
    if(sort==='low'||sort==='high')return sortByPrice(list,sort);
    if(sort==='discount')return list.sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)||b.discountPercent-a.discountPercent);
    return list.sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)||compareDistance(a,b,businesses,userLocation));
  }, [selectedCity,businesses,userLocation,deals, localQuery, filterState, childrenAges,range,sort]);

  const directoryCount=!hasPriceRange(range)&&!childrenAges.length&&!Object.values(filterState).some(Boolean)?searchPlaces(localQuery,selectedCity,'All',language).length:0;
  const showDirectory=directoryCount>0;
  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Search Header Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 sm:top-20 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            {/* Input Container with Search History Dropdown */}
            <div ref={searchContainerRef} className="flex-1 min-w-0 relative">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-slate-100 rounded-2xl px-3.5 py-2.5 border border-slate-200/80 focus-within:border-[#0D9CFD] focus-within:bg-white transition-all shadow-inner"
              >
                <Search className="w-4 h-4 text-slate-400 ltr:mr-2 rtl:ml-2 shrink-0" />
                <input
                  type="text"
                  value={localQuery}
                  onFocus={() => setIsHistoryOpen(true)}
                  onKeyUp={e => { if (e.key === "Escape") setIsHistoryOpen(false); }}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    setSearchQuery(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchSubmit();
                    }
                  }}
                  aria-label={labels.search} placeholder={labels.search}
                  className="w-full min-w-0 bg-transparent text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  autoFocus={!searchQuery}
                />
                {localQuery && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer ltr:ml-1 rtl:mr-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>

              {/* Search History Dropdown */}
              <SearchHistoryDropdown
                isOpen={isHistoryOpen && !localQuery.trim() && history.length > 0}
                popularSearches={[]}
                history={history}
                onSelectSearch={handleSelectSearch}
                onRemoveSearch={removeSearch}
                onClearAll={clearAll}
                isRtl={isRtl}
              />
            </div>
          </div>

          <details className="sd-search-options">
            <summary><SlidersHorizontal size={16}/>{labels.filters} {(childrenAges.length||Object.values(filterState).some(Boolean))?'•':''}</summary>
            {locationNote}
            <PriceRange value={range} onChange={setRange}/>

          {/* Smart Filter Chips Bar */}
          <div className="mt-3">
            <SmartFilterChips
              filterState={filterState}
              onFilterChange={async next=>{
                if(locating)return;
                if(next.nearMe&&!filterState.nearMe&&!await locate())return;
                setFilterState(next);
              }}
              totalResultsCount={results.length}
              isRtl={isRtl}
            />
          </div>
          <FamilyOptions ages={childrenAges} onChange={setChildrenAges}/>
          </details>
        </div>
      </div>

      {/* Main Results Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div>
            <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {localQuery
                ? `${t('resultsFor') || 'Results for'} "${localQuery}"`
                : (t('allDeals') || 'All UAE Deals & Passes')}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {results.length>0?labels.results+' · '+results.length:showDirectory?discoveryCopy('Places to discover',language)+' · '+directoryCount:labels.results+' · 0'}
            </p>
          </div>
          <label className="spotera-quick-sort">{t('sortBy')}<select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">{labels.recommended}</option><option value="low">{t('sortPriceLow')}</option><option value="high">{t('sortPriceHigh')}</option>{deals.some(d=>d.merchantConfirmed===true&&d.discountPercent>0)&&<option value="discount">{t('sortDiscount')}</option>}</select></label>
        </div>
        {/* Responsive Grid for Deals */}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {results.map((deal) => {
              const isSaved = user.savedDealIds?.includes(deal.id);
              return (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  saved={isSaved}
                  onPress={() => {
                    setSelectedDealId(deal.id);
                    setActiveView('deal-detail');
                  }}
                  onToggleFavorite={() => toggleFavoriteDeal(deal.id)}
                />
              );
            })}
          </div>
        ) : showDirectory ? null : (
          /* Empty State */
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-4 shadow-xs max-w-xl mx-auto my-6">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 text-[#0D9CFD] flex items-center justify-center">
              <Search className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {t('emptyStateSearchTitle') || 'No deals found'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                {t('emptyStateSearchDesc') || 'Try searching for a different keyword or explore trending categories below.'}
              </p>
            </div>

            <button
              onClick={handleClear}
              className="px-5 py-2.5 rounded-xl bg-[#0D9CFD] hover:bg-[#0284C7] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              {t('emptyStateBrowseDeals') || 'Browse All Deals'}
            </button>
          </div>
        )}
        {showDirectory&&<VenueDirectory query={localQuery} city={selectedCity} initialLimit={12}/>}
      </div>
    </div>
  );
};
