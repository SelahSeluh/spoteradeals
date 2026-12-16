import test from 'node:test';
import assert from 'node:assert/strict';
import {publicDealForId,renderSitemap,sitemapPaths} from '../src/lib/publicSeo';
import {translateLiteral} from '../src/components/LocaleText';
import type {Deal} from '../src/types';
const now=Date.parse('2026-12-17T00:00:00Z');
const offer=(id:string,patch:Partial<Deal>={}):Deal=>({id,title:'Family activity',expiryDate:'2026-12-31',isPublished:true,...patch} as Deal);
test('live sitemap lists only valid published available offers and deduplicates urls',()=>{
 const deals=[offer('good'),offer('good'),offer('past',{expiryDate:'2026-12-16'}),offer('hidden',{isPublished:false}),offer('future',{startDate:'2026-12-18'}),offer('sold',{availability:'fully-booked'}),offer('x/<bad>'),offer('bad-date',{expiryDate:'invalid'}),null];
 const paths=sitemapPaths(deals,now);assert.equal(paths.filter(p=>p.startsWith('/deal/')).join(','),'/deal/good');
 assert.match(renderSitemap(deals,now),/<loc>https:\/\/spoteradeals\.com\/deal\/good<\/loc>/);
 assert.ok(paths.includes('/explore'));assert.ok(!renderSitemap(deals,now).includes('<bad>'));
});
test('missing and unpublished deal links never open unrelated offers',()=>{
 const offers=[offer('good'),offer('hidden',{isPublished:false})];
 assert.equal(publicDealForId(offers,'not-found'),undefined);
 assert.equal(publicDealForId(offers,null),undefined);
 assert.equal(publicDealForId(offers,'hidden'),undefined);
 assert.equal(publicDealForId(offers,'GOOD')?.id,'good');
});
test('date filter label is translated into all supported languages',()=>{
 for(const language of ['ar','ru','ur','af','zh'] as const)assert.notEqual(translateLiteral('Date',language),'Date');
});
