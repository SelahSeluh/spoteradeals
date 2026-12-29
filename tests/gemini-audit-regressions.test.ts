import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {offerImages,offerImageFallback,isIllustrativeImage} from '../src/utils/expeditionImages.ts';
import {appNavigationTarget,discoveryCity} from '../src/utils/discoveryNavigation.ts';
const source=(p:string)=>readFileSync(p,'utf8');
test('unverified mismatched stock photos use clearly identified local category photographs',()=>{
 for(const id of ['deal_yas_waterworld_1','deal_kidz_climbing','deal_kidzania_1']){
  const deal={id,images:['https://images.unsplash.com/photo-example']};
  assert.equal(offerImages(deal)[0],offerImageFallback(deal));
  assert.ok(isIllustrativeImage(offerImages(deal)[0]));
  assert.match(offerImages(deal)[0], /\.jpg$/);
  assert.equal(offerImages({id,merchantConfirmed:true,images:['/expedition/play.svg','https://example.com/animation.gif']})[0],offerImageFallback(deal));
  const owned='https://example.com/venue.jpg';
  assert.equal(offerImages({...deal,imageUrl:owned})[0],owned);
  assert.equal(offerImages({...deal,merchantConfirmed:true})[0],deal.images[0]);
 }
});
test('navigation clears stale public path and retains valid city choice',()=>{
 assert.equal(appNavigationTarget('partners','/terms'),'/partners');
 assert.equal(appNavigationTarget('explore','/privacy'),'/#explore');
 assert.equal(appNavigationTarget('deal-detail','/terms','deal_1'),'/#deal/deal_1');
 assert.equal(discoveryCity('/about','Sharjah'),'Sharjah');
 assert.equal(discoveryCity('/dubai','Sharjah'),'Dubai');
 assert.equal(discoveryCity('/about','unknown'),'All');
});
test('Explore discloses unmapped offers, hides unavailable discount sort, and preserves optional family filters',()=>{
 const page=source('src/pages/ExplorePage.tsx');
 assert.match(page,/Kids Play Areas.*Indoor Play/);
 assert.match(page,/hasVerifiedDiscount&&<option value="discount"/);
 assert.match(page,/unmapped\.map\(deal=><DealCard/);
 assert.match(page,/<FamilyOptions/);
});
test('map cards use safe media and localized prices, and the AI launcher is not duplicated',()=>{
 const map=source('src/components/DealsMap.tsx');
 assert.match(map,/offerImages\(deal\)/);
 assert.match(map,/offerImages\(activeDeal\)/);
 assert.match(map,/localizedAED\(deal.discountPrice,language\)/);
 assert.doesNotMatch(source('src/pages/ExplorePage.tsx'),/<PaperChat/);
});
test('pre-launch disclosures retain payment gating and the points cancellation policy',()=>{
 const legal=source('src/pages/ContentPages.tsx');
 assert.match(legal,/Paid checkout remains disabled/);
 assert.match(legal,/<PaymentPolicy language=\{language\}/);
 assert.match(legal,/Umm Al Quwain/);
});
