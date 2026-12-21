import type {Deal,Category} from '../types';
export function matchesCategory(deal:Pick<Deal,'title'|'description'|'category'> & Partial<Pick<Deal,'businessName'>>,category:Category|'All'|string):boolean {
 if(category==='All')return true;
 if(category==='Waterparks')return /water[ -]?(?:park|world)|aquatic|aquaplay/i.test(`${deal.title} ${deal.description} ${deal.category} ${deal.businessName ?? ''}`);
 if(category==='Restaurants')return /restaurant|cafe|café|dining|brunch|food & beverage/i.test(`${deal.title} ${deal.category}`);
 return deal.category.toLowerCase().includes(category.toLowerCase());
}
