export type MerchantSchedule={bookingTimeSlots:string[];bookingWeekdays:number[];bookingSlotCapacity:number|null;bookingUnlimited?:boolean};
export function parseMerchantSchedule(input:any):MerchantSchedule|null{
 if(!input||typeof input!=='object'||!Array.isArray(input.bookingTimeSlots)||!Array.isArray(input.bookingWeekdays))return null;
 if(input.bookingTimeSlots.length>48||input.bookingTimeSlots.some((s:unknown)=>typeof s!=='string'||s.length>80||/[\u0000-\u001f\u007f]/.test(s)))return null;
 const bookingTimeSlots=[...new Set<string>(input.bookingTimeSlots.map((s:string)=>s.trim()).filter(Boolean))];
 const bookingWeekdays=[...new Set<number>(input.bookingWeekdays)];
 if(bookingWeekdays.length>7||bookingWeekdays.some(n=>!Number.isInteger(n)||n<0||n>6))return null;
 const bookingSlotCapacity=input.bookingSlotCapacity;
 if(bookingSlotCapacity!==null&&(!Number.isSafeInteger(bookingSlotCapacity)||bookingSlotCapacity<1||bookingSlotCapacity>10000))return null;
 return {bookingTimeSlots,bookingWeekdays,bookingSlotCapacity,...(input.bookingUnlimited===true&&bookingSlotCapacity===null?{bookingUnlimited:true}:{})};
}

export function capacityConfirmed(deal:{bookingSlotCapacity?:number|null;bookingUnlimited?:boolean}){return (Number.isSafeInteger(deal.bookingSlotCapacity)&&Number(deal.bookingSlotCapacity)>0&&Number(deal.bookingSlotCapacity)<=10000)||deal.bookingUnlimited===true&&deal.bookingSlotCapacity==null}
