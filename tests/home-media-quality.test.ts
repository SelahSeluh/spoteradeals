import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {homeMediaSlides,defaultHomeMediaSlides,officialPromotion} from '../src/utils/homeMedia';
import {customerText,customerLanguages} from '../src/lib/customerLocale';
import type {HomepageConfig,Deal} from '../src/types';
const config={heroSlides:[],heroIncludeTopOffers:true,heroPostcardMode:'slideshow'} as HomepageConfig;
test('homepage presents a video-first rotation with verified offer photos without unconfirmed commercial promotions',()=>{
 const result=homeMediaSlides(config,[],Date.parse('2027-01-07T00:00:00+04:00'));
 assert.deepEqual(result.map(s=>s.mediaType),['video','video','video']);
 for(const s of result){assert.ok(statSync('public'+s.imageUrl).size>0);if(s.videoUrl){assert.ok(statSync('public'+s.videoUrl).size<1000000);assert.ok(statSync('public'+s.videoUrl).size>0)}}
 const featured=homeMediaSlides(config,[],Date.parse('2026-12-30T00:00:00+04:00'));assert.equal(featured.filter(s=>officialPromotion(s,Date.parse('2026-12-30T00:00:00+04:00'))).length,2);
 assert.equal(homeMediaSlides({...config,heroShowEditorialDefaults:false},[]).length,0);
 const draft={id:'draft',title:'Draft',merchantConfirmed:false} as Deal;
 assert.equal(homeMediaSlides(config,[draft]).some(s=>s.dealId==='draft'),false);
});
test('admin-controlled photo/video configuration uses safe direct video URLs and poster fallback',()=>{
 assert.equal(homeMediaSlides({...config,heroPostcardMode:'video',heroVideoUrl:'https://example.com/watch'},[])[0].mediaType,'image');
 assert.equal(homeMediaSlides({...config,heroPostcardMode:'video',heroVideoUrl:'/home-media/cafe.mp4'},[])[0].mediaType,'video');
 assert.equal(homeMediaSlides({...config,heroSlides:[{...defaultHomeMediaSlides[0],enabled:false}]},[]).length,0);
});
test('homepage mounts the real carousel, respects accessibility and has localized media controls',()=>{
 const home=readFileSync('src/pages/HomePage.tsx','utf8'),carousel=readFileSync('src/components/HomeMediaCarousel.tsx','utf8');
 assert.match(home,/<HomeMediaCarousel/);assert.match(carousel,/prefers-reduced-motion/);assert.match(carousel,/visibilitychange/);assert.match(carousel,/muted autoPlay playsInline/);assert.match(carousel,/Pause slideshow/);assert.match(carousel,/search:birthday|setSearchQuery/);assert.match(carousel,/loop preload="metadata"/);assert.doesNotMatch(carousel,/Illustrative footage|Illustrative photo/);assert.match(carousel,/onPlaying/);
 for(const lang of customerLanguages){assert.ok(customerText('Illustrative footage',lang));assert.ok(customerText('Pause slideshow',lang))}
});
