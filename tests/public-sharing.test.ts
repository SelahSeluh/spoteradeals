import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicDealLink,PUBLIC_SHARE_ORIGIN} from '../src/utils/publicShare';
import {readFileSync} from 'node:fs';
test('every shared offer uses the public HTTPS website regardless of the native WebView address',()=>{
 assert.equal(PUBLIC_SHARE_ORIGIN,'https://spoteradeals.com');
 assert.equal(publicDealLink('offer/a?#'),'https://spoteradeals.com/deal/offer%2Fa%3F%23');
 for(const path of ['src/components/DealCard.tsx','src/pages/DealDetailPage.tsx','src/components/BusinessOperations.tsx']){
  const code=readFileSync(path,'utf8');
  assert.match(code,/publicDealLink\(/);assert.doesNotMatch(code,/window\.location\.origin/);
 }
 assert.doesNotMatch(readFileSync('src/pages/BookingConfirmPage.tsx','utf8'),/url:\s*window\.location\.href/);
});
test('legacy ticket renderers use the same QR symbol and confirmed paid-pass gate',()=>{
 const modal=readFileSync('src/components/BookingModal.tsx','utf8');
 const profile=readFileSync('src/pages/UserProfilePage.tsx','utf8');
 for(const code of [modal,profile]){assert.match(code,/VoucherQrSymbol/);assert.match(code,/hasPaidPass/);assert.doesNotMatch(code,/QRCode\.toDataURL/);}
 assert.match(profile,/bookings\.some\(b=>b\.id===c\.id&&b\.userId===user\.id&&hasPaidPass\(b\)/);
});
