import {customerText,localizedAED,localizedNumber,localizedDate} from '../lib/customerLocale';
import {getLocalizedTitle} from '../utils/i18nHelper';
import {useDesignText} from '../components/DesignPrimitives';
import {LocaleText} from '../components/LocaleText';
import React, { useState, useMemo, useCallback } from 'react';
import { Calendar, QrCode } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import {PaymentPolicy} from '../components/PaymentPolicy';
import {hasPaidPass} from '../utils/bookingStatus';
import {cancellationAllowed} from '../utils/cancellationPolicy';
import {paymentCopy} from '../utils/paymentPolicy';
import {GuestAccountPanel} from '../components/GuestAccountPanel';

export const BookingsPage: React.FC = () => {
  const designTextForPasses=useDesignText();
  const { bookings, deals, checkPayment, cancelBooking, setActiveView, setSelectedBookingId, isLoggedIn, t, user, language } = useApp();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');


  const tabs: { label: string; value: 'upcoming' | 'completed' | 'cancelled' }[] = [
    { label: t('upcomingTab'), value: 'upcoming' },
    { label: t('completedTab'), value: 'completed' },
    { label: t('cancelledTab'), value: 'cancelled' },
  ];

  const filteredBookings = useMemo(() => {
    if (!isLoggedIn) return [];
    return bookings.filter((booking) => {
      if (activeTab === 'upcoming') return booking.status === 'confirmed'||booking.status==='pending_payment';
      if (activeTab === 'completed') return booking.status === 'completed' || booking.status === 'redeemed' || booking.status === 'no_show';
      return booking.status === activeTab;
    });
  }, [activeTab, bookings, isLoggedIn]);

  const getDeal = useCallback(
    (dealId: string) => {
      return deals.find((d) => d.id === dealId);
    },
    [deals]
  );

  const handleCancel = async (bookingId: string) => {
    if (window.confirm(paymentCopy(language).cancel)) {
      if (await cancelBooking(bookingId)) {
        showToast(t('bookingCancelledToast') || 'Booking cancelled successfully', 'info');
      }
    }
  };

  const [checking,setChecking]=useState(false);
  async function review(session:string){
    setChecking(true);
    try{
      if(!await checkPayment(session))showToast(customerText('Payment not yet confirmed.',language),'info');
    }catch{showToast(customerText('Unable to verify payment. Try again later.',language),'error')}
    finally{setChecking(false)}
  }
  const handleViewQr = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    setActiveView('booking-confirm');
  };

  return (
    <div className="paper-passes pb-8 pt-4 px-4 sm:px-6">
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <h1 className="text-lg font-bold text-[#0D1B3E] text-start">{designTextForPasses('myPasses')}</h1>
        <details className="rounded-xl border border-blue-100 bg-white p-4 text-sm"><summary className="font-bold text-blue-900"><LocaleText value="How to redeem your Spotera pass"/></summary><p className="mt-2"><LocaleText value="Show your confirmed paid pass to venue staff during the valid visit time. QR codes are single-use. Preview, unpaid, expired and cancelled passes are not redeemable."/></p><a href="/terms" className="inline-flex min-h-11 items-center text-blue-800 underline"><LocaleText value="Terms & Conditions"/></a></details>
        {!isLoggedIn ? <GuestAccountPanel destination="bookings" /> : <>
        {/* Tab Pills */}
        <div className="flex p-1 rounded-[14px] bg-white border border-[#E7EBF2] shadow-xs" role="group" aria-label={designTextForPasses('myPasses')}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                aria-pressed={isActive}
                className={`flex-1 min-w-0 min-h-[44px] px-1 py-2 rounded-[10px] text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1A4FBF] text-white shadow-xs'
                    : 'text-[#5F6B82] hover:text-[#0D1B3E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Bookings List */}
        {filteredBookings.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            {filteredBookings.map((booking,index) => {
              const deal = getDeal(booking.dealId);
              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-[18px] border border-[#E7EBF2] p-4 shadow-xs flex flex-col gap-3.5 transition-shadow hover:shadow-md"
                >
                  {/* Top: Image + Info */}
                  <div className="flex items-start gap-3.5">
                    <img
                      src={deal?.imageUrl || '/places/skyline.jpg'}
                      alt={deal?getLocalizedTitle(deal,language):booking.dealTitle}
                      className="w-[72px] h-[72px] rounded-[14px] object-cover shrink-0 border border-slate-100"
                      loading={index<3?"eager":"lazy"} decoding="async" width={72} height={72}
                    />
                    <div className="flex-1 min-w-0 text-start">
                      <h2 className="text-sm font-bold text-[#0D1B3E] line-clamp-2 leading-tight">
                        {deal?getLocalizedTitle(deal,language):booking.dealTitle}
                      </h2>
                      <p className="text-[11px] text-[#5F6B82] mt-1">
                        {localizedDate(booking.date,language)} · {localizedNumber(booking.childrenCount || 1,language)} {t('bookTickets')}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            booking.status === 'confirmed'
                              ? 'bg-[#10B981]'
                              : booking.status === 'completed'
                              ? 'bg-[#F5820A]'
                              : 'bg-[#94A3B8]'
                          }`}
                        />
                        <span className="text-[11px] font-semibold capitalize text-[#0D1B3E]">
                          {hasPaidPass(booking)
                            ? (t('confirmed') || 'Confirmed')
                            : booking.status==='pending_payment'||booking.status==='confirmed'
                            ? customerText('Awaiting payment — no ticket issued',language)
                            : booking.status === 'no_show' ? customerText('No-show',language) : booking.status === 'redeemed' ? customerText('Redeemed',language) : booking.status === 'completed'
                            ? (t('completedTab') || 'Completed')
                            : (t('cancelledTab') || 'Cancelled')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-[#F0F5FB]" />

                  {/* Bottom: Ref & Actions */}
                  <div className="flex flex-wrap gap-2 items-center justify-between pt-0.5">
                    <span className="text-xs font-mono font-semibold text-[#5F6B82]"><LocaleText value={"Ref:"}/>{(booking.bookingCode || booking.id).slice(-8).toUpperCase()}
                    </span>

                    <div className="flex items-center gap-2">
                      {booking.status==='pending_payment'&&booking.checkoutSessionId?
                        <button type="button" disabled={checking} className="min-h-11 px-3 rounded-full bg-[#EBF2FF] text-[#1A4FBF] text-xs font-bold"
                          onClick={()=>review(booking.checkoutSessionId!)}><LocaleText value="Check payment"/></button>:
                      <button
                        onClick={() => handleViewQr(booking.id)}
                        disabled={!hasPaidPass(booking)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF2FF] text-[#1A4FBF] text-xs font-bold hover:bg-[#DCE7FC] transition-colors cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>{booking.status==='pending_payment'?customerText('Payment required',language):t('viewVoucher') || 'View QR'}</span>
                      </button>}

                      {activeTab === 'upcoming' && cancellationAllowed(booking) && (
                        <button
                          onClick={() => handleCancel(booking.id)}
                          className="px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#EF4444] hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          {t('cancel')}
                        </button>
                      )}
                    </div>
                  </div>
                  {booking.pointsCredited ? <p className="text-xs text-blue-700">{localizedNumber(booking.pointsCredited,language)} · {paymentCopy(language).balance} · {localizedAED(booking.pointsCredited/100,language)}</p>:null}
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white rounded-[22px] border border-[#E7EBF2] p-5 sm:p-6 text-center flex flex-col items-center justify-center gap-2 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EBF2FF] text-[#1A4FBF] flex items-center justify-center">
              <Calendar className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#0D1B3E] capitalize" style={{fontFamily:'inherit'}}>
              {customerText(activeTab==='completed'?'No completed bookings':activeTab==='cancelled'?'No cancelled bookings':'No upcoming bookings',language)}
            </h3>
            {activeTab==='upcoming' && <p className="text-sm text-[#5F6B82] max-w-xs leading-relaxed">{t('noUpcomingBookingsDesc')}</p>}
            <button
              onClick={() => setActiveView('explore')}
              className="mt-2 w-full max-w-xs min-h-[44px] px-5 py-2.5 rounded-full bg-[#1A4FBF] text-[#112846] text-sm font-bold transition-colors cursor-pointer"
            >
              {t('emptyStateBrowseDeals')}
            </button>
          </div>
        )}
        <div className="rounded-xl border border-blue-100 bg-white p-4"><p className="font-bold">{paymentCopy(language).balance}: {localizedNumber(user.refundPoints||0,language)} · {localizedAED((user.refundPoints||0)/100,language)}</p><PaymentPolicy language={language}/></div>
        </>}
      </div>
    </div>
  );
};
