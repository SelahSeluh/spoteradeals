import type {City} from '../types';
import type {ViewMode} from '../context/AppContext';
const cities:readonly (City|'All')[]=['All','Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Umm Al Quwain'];
export function discoveryCity(path:string,saved:string|null):City|'All'{
 const clean=path.replace(/\/+$/,'');
 if(clean==='/dubai')return 'Dubai';
 if(clean==='/abu-dhabi')return 'Abu Dhabi';
 return cities.includes(saved as City|'All')?saved as City|'All':'All';
}
// Keep hash-based app links compatible while clearing stale public-page pathnames.
export function appNavigationTarget(view:ViewMode,pathname:string,dealId?:string|null):string{
 if(view==='deal-detail'&&dealId)return '/#deal/'+encodeURIComponent(dealId);
 if(view==='partners'&&pathname!=='/')return '/partners';
 return '/#'+view;
}
