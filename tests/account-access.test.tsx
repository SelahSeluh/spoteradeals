import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {accountAuthReasons,accountAuthDestination} from '../src/utils/accountAccess';
const read=(p:string)=>readFileSync(p,'utf8');
test('account sign-in destinations are explicit and do not intercept other actions',()=>{
 assert.equal(accountAuthDestination(accountAuthReasons.bookings),'bookings');
 assert.equal(accountAuthDestination(accountAuthReasons.rewards),'rewards');
 assert.equal(accountAuthDestination('Sign in to reserve this offer.'),undefined);
 assert.equal(accountAuthDestination(''),undefined);
});
test('guest account screens gate private panels and preserve the paid-pass QR guard',()=>{
 const passes=read('src/pages/BookingsPage.tsx'),wallet=read('src/pages/RewardsPage.tsx'),auth=read('src/pages/AuthPage.tsx'),nav=read('src/components/Navbar.tsx');
 assert.ok(passes.indexOf('!isLoggedIn ? <GuestAccountPanel')<passes.indexOf('/* Tab Pills */'));
 assert.ok(wallet.indexOf('if(!isLoggedIn)return')<wallet.indexOf('paper-points-hero'));
 assert.ok(passes.includes('disabled={!hasPaidPass(booking)}'));
 assert.ok(auth.includes("else if(fromAccount)setActiveView('explore')"));
 assert.ok(auth.includes('if(fromAccount&&!fromProfile)setActiveView(fromAccount)'));
 assert.ok(nav.includes("!['bookings','rewards'].includes(activeView)"));
});

import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {AppProvider} from '../src/context/AppContext';
import {ToastProvider} from '../src/context/ToastContext';
import {BookingsPage} from '../src/pages/BookingsPage';
import {RewardsPage} from '../src/pages/RewardsPage';
import {SUPPORTED_LANGUAGES} from '../src/utils/i18nHelper';
import {customerText} from '../src/lib/customerLocale';

test('guest Passes and Wallet render one sign-in panel without private data in every supported language',()=>{
 const dom=new JSDOM('',{url:'https://spoteradeals.com/#home'});
 Object.assign(globalThis,{window:dom.window,document:dom.window.document});
 try{
  for(const {code} of SUPPORTED_LANGUAGES){
   dom.window.localStorage.setItem('spotera_lang',code);
   for(const [Page,reason] of [[BookingsPage,accountAuthReasons.bookings],[RewardsPage,accountAuthReasons.rewards]] as const){
    const html=renderToStaticMarkup(<ToastProvider><AppProvider><Page/></AppProvider></ToastProvider>);
    const doc=new JSDOM(html).window.document, panel=doc.querySelector('.spotera-guest-account');
    assert.ok(panel,code);
    assert.equal(panel.querySelectorAll('button').length,2,code);
    assert.ok(panel.textContent?.includes(customerText(reason,code)),code);
    assert.equal(doc.querySelectorAll('[aria-pressed],.paper-points-hero,.paper-points-activity').length,0,code);
   }
  }
 }finally{dom.window.close()}
});
