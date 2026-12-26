// Never infer a commercial agreement from a directory listing or old seeded flags.
export function confirmedOffer(deal: {merchantConfirmed?:boolean}|null|undefined):boolean {
 return deal?.merchantConfirmed===true;
}
export function publicDealTrust<T extends {merchantConfirmed?:boolean;rating:number;reviewCount:number;isSpoteraExclusive?:boolean}>(deal:T):T {
 return {...deal,rating:0,reviewCount:0,isSpoteraExclusive:false};
}
export function publicBusinessTrust<T extends {rating:number;reviewCount:number;verified:boolean;isSpoteraExclusive?:boolean}>(business:T):T {
 return {...business,rating:0,reviewCount:0,verified:false,isSpoteraExclusive:false};
}
