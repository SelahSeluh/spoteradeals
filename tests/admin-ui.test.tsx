import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {AppProvider} from '../src/context/AppContext';
import {ToastProvider} from '../src/context/ToastContext';
import {AdminLocationsManager} from '../src/components/admin/AdminLocationsManager';
import {OpeningAnimation} from '../src/components/OpeningAnimation';
import type {HomepageSection} from '../src/types';
import {homepageLayout} from '../src/utils/homepageLayout';

test('locations render the published emirate-only shape without crashing',()=>{
 const dom=new JSDOM('',{url:'https://spoteradeals.com'});Object.assign(globalThis,{window:dom.window,document:dom.window.document});
 dom.window.localStorage.setItem('spotera_locations_list',JSON.stringify([{id:'dubai',emirate:'Dubai',enabled:true}]));
 try{const html=renderToStaticMarkup(<ToastProvider><AppProvider><AdminLocationsManager/></AppProvider></ToastProvider>);assert.match(html,/Dubai/);assert.match(html,/UAE Locations/);}finally{dom.window.close()}
});
test('embedded intro stays within the simulator while fullscreen intro retains its normal positioning',()=>{
 const dom=new JSDOM('',{url:'https://spoteradeals.com'});Object.assign(globalThis,{window:dom.window,document:dom.window.document});
 try{const render=(embedded:boolean)=>renderToStaticMarkup(<ToastProvider><AppProvider><OpeningAnimation embedded={embedded}/></AppProvider></ToastProvider>);assert.match(new JSDOM(render(true)).window.document.querySelector('section.spotera-launch')?.getAttribute('style')||'',/position:absolute/);assert.doesNotMatch(new JSDOM(render(false)).window.document.querySelector('section.spotera-launch')?.getAttribute('style')||'',/position:absolute/);}finally{dom.window.close()}
});
test('homepage respects visibility and order without mutating saved section arrays',()=>{
 const sections:HomepageSection[]=[{id:'hero',title:'Hero',enabled:false,order:1},{id:'trending',title:'Deals',enabled:true,order:2},{id:'categories',title:'Places',enabled:true,order:3}];
 const before=JSON.stringify(sections);assert.deepEqual(homepageLayout(sections).map(s=>s.id),['trending','categories']);assert.equal(JSON.stringify(sections),before);
});

test('shared sign-in presents reference methods and retains email login and recovery',async()=>{
 const {AuthPage}=await import('../src/pages/AuthPage');
 const dom=new JSDOM('',{url:'https://spoteradeals.com/#auth'});Object.assign(globalThis,{window:dom.window,document:dom.window.document});
 try{const html=renderToStaticMarkup(<ToastProvider><AppProvider><AuthPage/></AppProvider></ToastProvider>);assert.match(html,/autocomplete="current-password"/i);assert.match(html,/Forgot password/);assert.match(html,/Sign in/);assert.match(html,/Browse as guest/);assert.doesNotMatch(html,/autocomplete="name"/i);}finally{dom.window.close()}
});

test('used and cancelled passes do not present redeemable QR tickets',async()=>{
 const {bookingPresentation}=await import('../src/utils/bookingStatus');
 for(const status of ['cancelled','redeemed','completed','pending'])assert.equal(bookingPresentation(status).canRedeem,false);
 assert.equal(bookingPresentation('confirmed').canRedeem,true);
 assert.equal(bookingPresentation('cancelled').title,'Booking Cancelled');
});

test('intro preview renders configured media, logo and slogan',async()=>{
 const {defaultIntroConfig}=await import('../src/lib/defaultConfigs');
 const dom=new JSDOM('',{url:'https://spoteradeals.com'});Object.assign(globalThis,{window:dom.window,document:dom.window.document});
 try{const html=renderToStaticMarkup(<ToastProvider><AppProvider><OpeningAnimation previewConfig={{...defaultIntroConfig,backgroundType:'video',videoUrl:'https://example.com/intro.mp4',logoUrl:'/custom-logo.png',text:'Custom welcome'}} embedded/></AppProvider></ToastProvider>);assert.match(html,/https:\/\/example.com\/intro.mp4/);assert.match(html,/Custom welcome/);assert.match(html,/custom-logo.png/);}finally{dom.window.close()}
});

