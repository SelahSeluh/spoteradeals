import {publicDealTrust,publicBusinessTrust} from '../utils/catalogTrust.js';
import {restoreOriginalIntro} from '../utils/introConfig.js';

// Only public CMS scopes; never copy editor-only media, versions or account fields.
// Explicit row fields prevent accidental publication of future private CMS attributes.
const businessFields='id name category city district address coordinates description images imageUrl videoUrl featuredDealIds openingHours phone email rating reviewCount status verified isFeatured isSpoteraExclusive'.split(' ');
const dealFields='id businessId businessName title title_ur title_af title_ar title_ru title_fr title_zh description description_ur description_af description_ar description_ru description_fr description_zh category city district location imageUrl tags originalPrice discountPrice priceMode bookingTimeSlots bookingWeekdays bookingSlotCapacity bookingUnlimited merchantConfirmed discountPercent images videoUrl terms expiryDate rating reviewCount isFeatured isTrending isFlashDeal flashDealStartsAt flashDealExpiresAt startDate isNearYou isPublished displayOrder isSpoteraExclusive isIndoor isOutdoor targetAgeGroup ageRange openingHours packages whatIsIncluded whatToBring importantInfo availability redemptionMethod promoCode lat lng'.split(' ');
const pick=(row:Record<string,any>,fields:string[])=>Object.fromEntries(fields.filter(field=>row[field]!==undefined).map(field=>[field,row[field]]));
const publicScopes=['homepage','branding','footer','categories','locations','holidays','loyaltyRules','loyaltyTiers'] as const;
export function publicCatalog(data:Record<string,any>,summaries:Map<string,any>=new Map()){
 const result:Record<string,unknown>={success:true};
 for(const scope of publicScopes)if(data[scope]!=null)result[scope]=data[scope];
 if(data.intro)result.intro=restoreOriginalIntro(data.intro);
 const businesses=Array.isArray(data.businesses)?data.businesses:[];
 const deals=Array.isArray(data.deals)?data.deals:[];
 const publishedVenueIds=new Set(deals.filter((d:any)=>d.isPublished!==false).map((d:any)=>d.businessId));
 const draftVenueIds=new Set(deals.filter((d:any)=>d.isPublished===false).map((d:any)=>d.businessId));
 const hidden=new Set(businesses.filter((b:any)=>b.status==='pending'||b.status==='rejected'||draftVenueIds.has(b.id)&&!publishedVenueIds.has(b.id)).map((b:any)=>b.id));
 result.businesses=businesses.filter((b:any)=>!hidden.has(b.id)).map((b:any)=>{
   return pick(publicBusinessTrust(b),businessFields);
 });
 result.deals=deals.filter((d:any)=>d.isPublished!==false&&!hidden.has(d.businessId)).map((d:any)=>{
   const summary=summaries.get(d.id);
   return {...pick(publicDealTrust(d),dealFields),...(summary?{rating:summary.rating,reviewCount:summary.reviewCount}:{})};
 });
 return result;
}
