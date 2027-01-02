import test from 'node:test';
import assert from 'node:assert/strict';
import {buildVoucherSymbol,decodeVoucherPixels,normalizeVoucherCode,quietZone,encodeVoucherPayload,VOUCHER_LINK} from '../src/utils/qrCompatibility';
import {redeem,emptyCommerce} from '../src/server/commerce';

const reference='SP-FixTURE_a9-BcD_2qL9XzS7Q';
function raster(value:string,pixels:number,rotation=0,inverted=false){
  const symbol=buildVoucherSymbol(value)!;
  const modules=Array.from({length:symbol.size},()=>Array<boolean>(symbol.size).fill(false));
  for(const m of symbol.path.matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)){
    const [,x,y,run]=m.map(Number);
    for(let i=0;i<run;i++)modules[y][x+i]=true;
  }
  const image=new Uint8ClampedArray(pixels*pixels*4);
  for(let y=0;y<pixels;y++)for(let x=0;x<pixels;x++){
    let row=Math.floor(y*symbol.size/pixels),col=Math.floor(x*symbol.size/pixels);
    for(let r=0;r<rotation;r++)[row,col]=[symbol.size-1-col,row];
    const black=modules[row][col]!==inverted;
    const n=(y*pixels+x)*4;image[n]=image[n+1]=image[n+2]=black?0:255;image[n+3]=255;
  }
  return {symbol,modules,image};
}
test('QR code has a four-module quiet zone, high contrast, and exact case-sensitive reference',()=>{
  assert.equal(quietZone,4);
  const {symbol,modules}=raster(reference,150);
  for(let i=0;i<symbol.size;i++)for(let j=0;j<symbol.size;j++){
    if(i<4||j<4||i>=symbol.size-4||j>=symbol.size-4)assert.equal(modules[i][j],false);
  }
  assert.equal(normalizeVoucherCode('  '+reference+'  '),reference);
  assert.equal(normalizeVoucherCode('x'.repeat(257)),'');
  assert.equal(buildVoucherSymbol(''),null);
});
for(const pixels of [120,160,192,240,288,360,576])for(const rotation of [0,1,2,3])test(`exact QR decode at ${pixels}px, rotation ${rotation*90} degrees`,()=>{
  const {image}=raster(reference,pixels,rotation);
  assert.equal(decodeVoucherPixels(image,pixels,pixels),reference);
});
test('inverted QR and blank/padded frame handling',()=>{
  const {image}=raster(reference,200,1,true);
  assert.equal(decodeVoucherPixels(image,200,200),reference);
  assert.equal(decodeVoucherPixels(new Uint8ClampedArray(400),10,10),'');
  assert.equal(decodeVoucherPixels(new Uint8ClampedArray(4),10,10),'');
});
const now=Date.parse('2027-01-02T10:00:00+04:00');
const partner={id:'merchant-fixture',role:'PARTNER',businessId:'venue-a'};
const stateFor=(patch:Record<string,unknown>={})=>{
  const state=emptyCommerce();
  state.bookings.push({id:'test-booking',bookingCode:reference,qrCodeData:reference,businessId:'venue-a',status:'confirmed',paymentStatus:'paid',date:'2027-01-02',...patch} as any);
  return state;
};
test('redeem the paid pass once and record exactly one audit event',()=>{
  const state=stateFor();
  const booking=redeem(state,partner,reference,now);
  assert.equal(booking.status,'redeemed');
  assert.equal(state.auditLogs.length,1);
  assert.throws(()=>redeem(state,partner,reference,now),/cannot be redeemed/);
  assert.equal(state.auditLogs.length,1);
});
for(const [name,patch,actor,pattern] of [
  ['unpaid',{paymentStatus:'unpaid'},partner,/Payment has not been verified/],
  ['cancelled',{status:'cancelled'},partner,/cannot be redeemed/],
  ['already used',{status:'redeemed'},partner,/cannot be redeemed/],
  ['future',{date:'2027-01-03'},partner,/future date/],
  ['expired',{date:'2027-01-01'},partner,/expired/],
  ['wrong venue',{}, {...partner,businessId:'venue-b'},/not found/],
  ['customer',{}, {id:'customer',role:'CUSTOMER'},/Only an admin/],
] as const)test(`server rejects ${name} pass without mutation`,()=>{
  const state=stateFor(patch);
  const before=JSON.stringify(state);
  assert.throws(()=>redeem(state,actor,reference,now),pattern);
  assert.equal(JSON.stringify(state),before);
});
test('reference is not case-folded or shortened',()=>{
  const state=stateFor();
  assert.throws(()=>redeem(state,partner,reference.toUpperCase(),now),/not found/);
  assert.throws(()=>redeem(state,partner,reference.slice(-8),now),/not found/);
  assert.equal(state.auditLogs.length,0);
});

test('first-party camera link preserves exact reference; rejects foreign URLs and malformed links',()=>{
 assert.equal(encodeVoucherPayload(reference),VOUCHER_LINK+reference);
 assert.equal(normalizeVoucherCode(VOUCHER_LINK+reference),reference);
 assert.equal(normalizeVoucherCode('https://example.invalid/v#'+reference),'');
 assert.equal(normalizeVoucherCode(VOUCHER_LINK+'bad'),'');
 assert.equal(normalizeVoucherCode(VOUCHER_LINK+reference+'?x=1'),'');
 assert.equal(encodeVoucherPayload('legacy-promo-code'),'legacy-promo-code');
});
