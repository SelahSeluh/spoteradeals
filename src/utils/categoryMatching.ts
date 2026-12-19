import type {Deal,Category} from '../types';
export function matchesCategory(deal:Pick<Deal,'title'|'description'|'category'>,category:Category|'All'|string):boolean {
 if(category==='All')return true;
 if(category==='Waterparks')return /waterpark|water park|aquatic|aquaplay/i.test(`${deal.title} ${deal.description} ${deal.category}`);
 if(category==='Restaurants')return /restaurant|cafe|café|dining|brunch|food & beverage/i.test(`${deal.title} ${deal.category}`);
 return deal.category.toLowerCase().includes(category.toLowerCase());
}
