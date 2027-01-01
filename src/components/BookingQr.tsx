import {LocaleText} from './LocaleText';
import React from 'react';
import {VoucherQrSymbol} from './VoucherQrSymbol';

interface BookingQrProps {value:string}
export const BookingQr:React.FC<BookingQrProps>=({value})=>(
  <div className="flex flex-col items-center w-full min-w-0 max-w-full p-2 sm:p-4 rounded-[18px] bg-white border border-[#E7EBF2] shadow-xs">
    <div className="w-full max-w-[288px] min-w-0 bg-white flex items-center justify-center">
      <VoucherQrSymbol value={value} label="Booking QR code"/>
    </div>
    <p className="text-xs text-[#40536A] mt-3 text-center"><LocaleText value="Show this code at the partner entrance"/></p>
    <p dir="ltr" className="text-sm font-bold font-mono text-[#0D1B3E] tracking-wide mt-1.5 select-all break-all text-center max-w-full">{value}</p>
    <p className="text-xs text-slate-600 mt-2 text-center"><LocaleText value="If the camera cannot read it, ask staff to enter this exact reference."/></p>
  </div>
);
