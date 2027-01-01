import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {AppProvider} from '../src/context/AppContext';
import {ToastProvider} from '../src/context/ToastContext';
import {PublicBusinessProfile} from '../src/components/BusinessOperations';
import {directVenueVideo,venueCoverPhoto} from '../src/utils/venueMedia';
import {initialBusinesses,initialDeals} from '../src/lib/mockData';
import {translateLiteral} from '../src/components/LocaleText';
test('venue video rejects web pages and accepts direct video and uploaded media',()=>{
 assert.equal(directVenueVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),undefined);
 assert.equal(directVenueVideo('https://vimeo.com/123'),undefined);
 assert.equal(directVenueVideo('javascript:alert(1)'),undefined);
 assert.equal(directVenueVideo('/api/media?name=cover.mp4'),'/api/media?name=cover.mp4');
 assert.equal(directVenueVideo('https://cdn.example.com/cover.webm?x=1'),'https://cdn.example.com/cover.webm?x=1');
});
test('Arabic venue profile shows photo instead of legacy non-video, localized top offer and currency',()=>{
 const dom=new JSDOM('',{url:'https://spoteradeals.com'});Object.assign(globalThis,{window:dom.window,document:dom.window.document});
 dom.window.localStorage.setItem('spotera_lang','ar');
 dom.window.localStorage.setItem('spotera_businesses',JSON.stringify(initialBusinesses.map(b=>b.id==='biz_kidzania_dubai'?{...b,videoUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}:b)));
 try{
  const html=renderToStaticMarkup(<ToastProvider><AppProvider initialCatalog={{deals:initialDeals.map(d=>({...d,expiryDate:"2099-12-31"})),businesses:initialBusinesses.map(b=>b.id==='biz_kidzania_dubai'?{...b,videoUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}:b)}}><PublicBusinessProfile businessId="biz_kidzania_dubai" onClose={()=>{}}/></AppProvider></ToastProvider>);
  const doc=new JSDOM(html).window.document;assert.ok(doc.querySelector('img'));assert.equal(doc.querySelector('video'),null);assert.match(html,/أفضل العروض/);assert.match(html,/تذكرة جونيور/);assert.doesNotMatch(html,/All-Day Junior Pass/);assert.match(html,/درهم/);
 }finally{dom.window.close()}
});
test('KidZania ticket package text is translated rather than falling back to English',()=>{
 for(const value of ['Single Child All-Day Pass','1 Child entry + 50 KidZos','Full Day','All day entry to KidZania Dubai','50 KidZos bonus play currency','Access to 80+ roleplay occupations'])assert.notEqual(translateLiteral(value,'ar'),value);
});

test('missing or broken venue cover uses a labeled local category photo',()=>{const cover=venueCoverPhoto('https://example.com/missing.jpg','KidZania Kids Play Areas','https://example.com/missing.jpg');assert.equal(cover.url,'/places/indoor-roleplay.jpg');assert.equal(cover.illustrative,true);assert.equal(venueCoverPhoto(undefined,'Restaurant').url,'/places/dining.jpg');});
