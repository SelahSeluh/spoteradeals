import React,{useMemo} from 'react';
import {buildVoucherSymbol} from '../utils/qrCompatibility';
import {LocaleText} from './LocaleText';

export function VoucherQrSymbol({value,label='Voucher QR code',className=''}:{value:string;label?:string;className?:string}){
  const symbol=useMemo(()=>buildVoucherSymbol(value),[value]);
  if(!symbol)return <p role="status" className="text-sm font-semibold text-slate-700"><LocaleText value="QR is unavailable. Ask staff to enter the booking reference manually."/></p>;
  return <svg role="img" aria-label={label} data-voucher-qr="true" viewBox={`0 0 ${symbol.size} ${symbol.size}`} xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges" className={`block w-full max-w-[288px] h-auto aspect-square bg-white shrink-0 ${className}`} style={{colorScheme:'light'}}>
    <rect width={symbol.size} height={symbol.size} fill="#ffffff"/>
    <path d={symbol.path} fill="#000000"/>
  </svg>
}
