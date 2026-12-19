import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchesCategory} from '../src/utils/categoryMatching';
import {readFileSync} from 'node:fs';
test('category counts and explore filtering use the same matching rules',()=>{
 const dining={title:'Family Brunch',description:'Lunch',category:'Restaurants' as const};
 const attraction={title:'Aquatic Water Park',description:'Outdoor fun',category:'Attractions' as const};
 assert.equal(matchesCategory(dining,'Restaurants'),true);
 assert.equal(matchesCategory(dining,'Shopping'),false);
 assert.equal(matchesCategory(attraction,'Waterparks'),true);
 assert.equal(matchesCategory(attraction,'Attractions'),true);
 assert.equal(matchesCategory(attraction,'All'),true);
 assert.match(readFileSync('src/pages/CategoriesPage.tsx','utf8'),/matchesCategory\(deal,category\.id\)/);
 assert.match(readFileSync('src/pages/ExplorePage.tsx','utf8'),/matchesCategory\(deal,selectedCategory\)/);
});
test('zero available offers are not replaced by a fictional count',()=>{
 assert.match(readFileSync('src/components/CategoryCard.tsx','utf8'),/category\.dealCount \?\? 0/);
});
test('paid membership cannot self-activate and guest coupon page does not claim a bonus balance',()=>{
 const m=readFileSync('src/pages/MembershipPage.tsx','utf8');
 assert.doesNotMatch(m,/handleUpgrade|successMsg|VIP Family Pass has been activated/);
 assert.match(m,/Online VIP subscriptions coming soon/);
 const p=readFileSync('src/pages/UserProfilePage.tsx','utf8');
 assert.doesNotMatch(p,/50 AED bonus wallet|walletBalanceAED \?\? 50/);
});
