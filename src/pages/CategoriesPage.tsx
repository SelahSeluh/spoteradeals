import React, { useState, useMemo } from 'react';
import { Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/PageHeader';
import { SearchField } from '../components/SearchField';
import { CategoryCard, CategoryInfo } from '../components/CategoryCard';
import { EmptyState } from '../components/EmptyState';
import {translateLiteral} from '../components/LocaleText';
import {isOfferAvailable} from '../utils/offerAvailability';
import {matchesCategory} from '../utils/categoryMatching';
import type {Category} from '../types';

export const CategoriesPage: React.FC = () => {
  const { setSelectedCategory, setActiveView, language, deals, selectedCity } = useApp();
  const label=(value:string)=>translateLiteral(value,language);
  const [query, setQuery] = useState('');

  const definitions: Array<{id:Category;name:string;color:string}> = [
    {id:'Kids Play Areas',name:'Kids Play Areas',color:'#1A4FBF'},
    {id:'Restaurants',name:'Restaurants',color:'#F5820A'},
    {id:'Entertainment',name:'Entertainment',color:'#E94C78'},
    {id:'Family Experiences',name:'Family Experiences',color:'#00B5A5'},
    {id:'Shopping',name:'Shopping',color:'#7655D5'},
    {id:'Services & Wellness',name:'Services & Wellness',color:'#E94C78'},
    {id:'Hotels',name:'Hotels',color:'#1A4FBF'},
    {id:'Attractions',name:'Attractions',color:'#00B5A5'},
    {id:'Birthday Parties',name:'Birthday Parties',color:'#F5820A'},
    {id:'Workshops',name:'Workshops',color:'#1A4FBF'},
  ];
  // Include actual catalogue categories not already listed, and count exactly the
  // published offers that Explore will show for this city/category.
  const known = new Set<string>(definitions.map(category=>category.id));
  for(const deal of deals)if(!known.has(deal.category)){
    definitions.push({id:deal.category,name:deal.category,color:'#1A4FBF'});
    known.add(deal.category);
  }
  const available=deals.filter(deal=>isOfferAvailable(deal)&&(selectedCity==='All'||deal.city===selectedCity));
  const initialCategories:CategoryInfo[]=definitions.map(category=>({
    ...category,name:label(category.name),dealCount:available.filter(deal=>matchesCategory(deal,category.id)).length
  }));

  const filteredCategories = useMemo(() => {
    if (!query.trim()) return initialCategories;
    const q = query.trim().toLowerCase();
    return initialCategories.filter((c) => c.name.toLowerCase().includes(q));
  }, [query, initialCategories]);

  const handleCategoryPress = (category: CategoryInfo) => {
    setSelectedCategory(category.id as Category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveView('explore');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-28">
      {/* Page Header */}
      <PageHeader title={label('Categories')} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1 space-y-5">
        {/* Intro */}
        <p className="text-[13px] text-[#5F6B82] font-normal leading-5">
          {label('Find your next reason to get together across UAE family attractions and dining.')}
        </p>

        {/* Search Field */}
        <div className="max-w-md">
          <SearchField
            value={query}
            onChangeText={setQuery}
            onSubmit={() => {}}
            placeholder={label('Search categories')}
          />
        </div>

        {/* Categories Grid (2 cols mobile, 3 tablet, 4 desktop) */}
        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5 pt-1">
            {filteredCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onPress={() => handleCategoryPress(category)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="search"
            title={label('No category found')}
            description={label('Try a shorter search or browse all of our family-friendly categories.')}
            actionText={label('Show all categories')}
            onAction={() => setQuery('')}
          />
        )}

        {/* Help Card */}
        <button type="button"
          onClick={() => {
            setSelectedCategory('All');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setActiveView('explore');
          }}
          className="w-full text-start rounded-[18px] bg-white border border-[#E7EBF2] p-4 flex items-center gap-3.5 shadow-[0_4px_14px_rgba(16,43,100,0.08)] cursor-pointer hover:border-[#1A4FBF] transition-all"
        >
          <div className="w-10 h-10 rounded-[14px] bg-[#FFF1E3] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-[#F5820A]" />
          </div>
          <div>
            <h4 className="text-[13px] font-bold text-[#0D1B3E]">
              {label('Not sure where to start?')}
            </h4>
            <p className="text-[11px] text-[#5F6B82] mt-0.5">
              {label('Browse our most-loved deals for a little inspiration.')}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};
