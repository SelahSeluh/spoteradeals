import {capacityConfirmed} from '../utils/merchantSchedule';
import {mapsLink} from '../lib/outing';
import {confirmedOffer} from '../utils/catalogTrust';
import {customerText,localizedAED,localizedNumber,localizedPhotoLabel,localizedAgeLabel,localizedOpeningHours} from '../lib/customerLocale';
import {offerImages,offerImageFallback,isIllustrativeImage} from '../utils/expeditionImages';
import {publicDealForId} from '../lib/publicSeo';
import {PaymentAvailability,useCheckoutAccess} from '../components/PaymentAvailability';
import {translateLiteral} from '../components/LocaleText';
import {LocaleText} from '../components/LocaleText';
import {bookingTimeSlots,validBookingSchedule} from '../utils/bookingSchedule';
import {PublicBusinessProfile} from '../components/BusinessOperations';
import {PaymentPolicy} from '../components/PaymentPolicy';
import {paymentCopy} from '../utils/paymentPolicy';
import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  Share2,
  Heart,
  Star,
  CheckCircle2,
  Users,
  Package,
  Waves,
  Ticket,
  Clock,
  MapPin,
  ChevronRight,
  ShieldCheck,
  Calendar,
  X,
  Plus,
  Minus,
  Link2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { Deal } from '../types';
import { getLocalizedTitle, getLocalizedDescription } from '../utils/i18nHelper';
import { FlashDealCountdown } from '../components/FlashDealCountdown';
import { getFlashDealStatus, validateDealBooking } from '../utils/dealTiming';

interface DealDetailPageProps {
  onClaimCoupon: (deal: Deal) => void;
  onBookNow: (deal: Deal) => void;
}

export const DealDetailPage: React.FC<DealDetailPageProps> = ({ onClaimCoupon, onBookNow }) => {
  const {
    deals,
    bookings,
    isLoggedIn,
    selectedDealId,
    setSelectedDealId,
    setActiveView,
    goBack,
    user,
    toggleFavoriteDeal,
    createBooking,
    setSelectedBookingId,
    requireUserAuth,
    language,
    isRtl,
    t,
  } = useApp();
  const { showToast } = useToast();

  const [ratingMessage,setRatingMessage]=useState('');
  const [ratingBusy,setRatingBusy]=useState(false);
  const [rated,setRated]=useState<string[]>([]);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDate, setBookingDate] = useState(() => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));
  const [bookingTime, setBookingTime] = useState('');
  const [guestsCount, setGuestsCount] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const bookingInFlight = React.useRef(false);
  const [isPopping, setIsPopping] = useState(false);
  const [hasExpiredLive, setHasExpiredLive] = useState(false);

  // The context resolves canonical, hash, and legacy share links. Never substitute a different deal.
  const deal = useMemo(() => publicDealForId(deals,selectedDealId), [selectedDealId, deals]);

  useEffect(() => {
    if (deal && selectedDealId !== deal.id) {
      setSelectedDealId(deal.id);
    }
  }, [deal?.id, selectedDealId, setSelectedDealId]);

  const eligibleRating=bookings?.find(b=>b.dealId===deal?.id&&b.userId===user.id&&['redeemed','completed'].includes(b.status)&&['paid','paid_points'].includes(b.paymentStatus||'')&&b.redeemedAt&&!rated.includes(b.id));
  async function rateBooking(rating:number){
    if(!eligibleRating||ratingBusy)return;
    setRatingBusy(true);setRatingMessage('');
    try{const r=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bookingId:eligibleRating.id,rating})});const data=await r.json();if(!r.ok||!data.success)throw new Error(data.message||'Could not submit rating.');setRated(old=>[...old,eligibleRating.id]);setRatingMessage('Thank you. Your verified rating has been recorded.')}
    catch(error){setRatingMessage(error instanceof Error?error.message:'Could not submit rating.')}finally{setRatingBusy(false)}
  }
  const priceMatches = deal?.packages?.filter(option => option.price === deal?.discountPrice);
  const ticket = priceMatches?.length === 1 ? priceMatches[0] : undefined;
  const slots=bookingTimeSlots(deal||{});
  useEffect(()=>{setBookingTime(slots[0]||'');setHasExpiredLive(false);setActiveImgIndex(0)},[deal?.id,JSON.stringify(slots)]);
  useEffect(() => setGuestsCount(1), [deal?.id]);
  const [availability,setAvailability]=useState<{key:string;slots:{slot:string;remaining:number|null}[]}|null>(null);
  const [availabilityError,setAvailabilityError]=useState('');
  const availabilityKey=(deal?.id||'')+':'+bookingDate;
  const venueConfirmed=confirmedOffer(deal);
  const capacityReady=Boolean(deal&&capacityConfirmed(deal));
  const capacityTracked=venueConfirmed&&deal?.bookingSlotCapacity!=null;
  useEffect(()=>{
    if(!deal?.id||!bookingDate||!capacityTracked)return;
    const ctrl=new AbortController();setAvailabilityError('');
    fetch('/api/deals/availability?'+new URLSearchParams({dealId:deal.id,date:bookingDate}),{signal:ctrl.signal,cache:'no-store',...(isLoggedIn?{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}:{})}).then(async r=>{const data=await r.json();if(!r.ok||!data.success)throw new Error('Unable to check availability.');if(!ctrl.signal.aborted)setAvailability({key:availabilityKey,slots:data.slots})}).catch(()=>{if(!ctrl.signal.aborted)setAvailabilityError(availabilityKey)});
    return()=>ctrl.abort();
  },[availabilityKey,capacityTracked,isLoggedIn,JSON.stringify(slots)]);
  const currentAvailability=availability?.key===availabilityKey?availability.slots:null;
  const quantityNeeded=deal?.priceMode==='guest'?guestsCount:1;
  const access=useCheckoutAccess((deal?.discountPrice ?? 0)*quantityNeeded);
  const paymentBlocked=isLoggedIn && access.blocked;
  const slotUnavailable=(slot:string)=>Boolean(capacityTracked&&currentAvailability&&(!currentAvailability.some(s=>s.slot===slot)||currentAvailability.some(s=>s.slot===slot&&s.remaining!==null&&s.remaining<quantityNeeded)));
  const availabilityBlocked=!venueConfirmed||!capacityReady||Boolean(deal&&!validBookingSchedule(deal,bookingDate,bookingTime))||capacityTracked&&(!currentAvailability||slotUnavailable(bookingTime));
  const availabilityMessage=!venueConfirmed?'Indicative offer only. The venue has not confirmed its price or booking arrangements.':!capacityReady?'Online reservations are paused until the venue confirms capacity.':capacityTracked?(availabilityError===availabilityKey?'Could not check availability. Choose another date or refresh.':!currentAvailability?'Checking availability…':slotUnavailable(bookingTime)?'Not enough availability. Choose another time or quantity.':'Availability checked. Final confirmation requires payment.'): 'The venue confirms unlimited capacity for this offer.';


  const fallbackImage=offerImageFallback(deal||{});
  const images=offerImages(deal||{});
  const activeImage=images[activeImgIndex]||images[0];
  const categoryPhoto=isIllustrativeImage(activeImage);
  const venueLocation=(deal?.location||[deal?.district,deal?.city].filter(Boolean).join(', ')).replace(/\s*[—–-]\s*\d+(?:\.\d+)?\s*km away\s*$/i,'');

  const isSaved = user.savedDealIds?.includes(deal?.id || '');

  const handleFavoriteClick = () => {
    if (!deal) return;
    requireUserAuth('Sign in or register to save deals to your favorites.', () => {
      setIsPopping(true);
      setTimeout(() => setIsPopping(false), 420);
      toggleFavoriteDeal(deal.id);
      if (!isSaved) {
        showToast.success(t('toastAddedFavorite'));
      } else {
        showToast.info(t('toastRemovedFavorite'));
      }
    });
  };

  const handleCopyLink = async () => {
    if (!deal) return;
    const dealUrl = `${window.location.origin}/#deal/${deal.id}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(dealUrl);
      } else {
        const input = document.createElement('input');
        input.value = dealUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      showToast.success(t('toastInfoCopied'));
    } catch {
      showToast.error(t('errorGeneric'));
    }
  };

  const handleShare = async () => {
    if (!deal) return;
    const dealUrl = `${window.location.origin}/#deal/${deal.id}`;
    const shareData = {
      title: getLocalizedTitle(deal, language),
      text: `${getLocalizedTitle(deal, language)} on SpoteraDeals for AED ${deal.discountPrice}!`,
      url: dealUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  const dealTiming = useMemo(() => {
    if (!deal) return null;
    return getFlashDealStatus(deal);
  }, [deal]);

  const isDealExpired = hasExpiredLive || (dealTiming ? dealTiming.isExpired : false);
  const isDealUpcoming = dealTiming ? dealTiming.isUpcoming : false;
  const isUnavailable = ['fully-booked','not-available'].includes(deal?.availability||'');

  const [showBusiness,setShowBusiness]=useState(false);
  const handleConfirmBooking = async () => {
    if (paymentBlocked||!deal||bookingInFlight.current||!venueConfirmed||!capacityReady) return;

    // Strict validation: Reject expired or not-started deals
    const validation = validateDealBooking(deal);
    if (!validation.allowed || isDealExpired || isUnavailable) {
      showToast.error(
        validation.message || t('offerExpiredNonRedeemable')
      );
      setShowBookingModal(false);
      return;
    }

    if(availabilityBlocked||!validBookingSchedule(deal,bookingDate,bookingTime)){showToast.error(customerText('Choose a valid date and time.',language));return;}
    bookingInFlight.current=true;
    setIsProcessing(true);

    try {
      const newBooking=await createBooking(deal,bookingDate,bookingTime,guestsCount,deal.title,deal.discountPrice*(deal.priceMode==='guest'?guestsCount:1),access.pointsOnly);
      if(newBooking.status!=='confirmed')return;
      setSelectedBookingId(newBooking.id);setShowBookingModal(false);window.scrollTo({top:0});setActiveView('booking-confirm');
    } catch(error){showToast.error(error instanceof Error?error.message:'Booking failed.');} finally{bookingInFlight.current=false;setIsProcessing(false);}

  };

  if (!deal) {
    return (
      <div className="paper-experience min-h-screen bg-[#F7FAFD] flex flex-col items-center justify-center p-6 text-center font-sans">
        <h2 className="text-base font-bold text-[#0D1B3E]">{t('emptyNoDealsFound')}</h2>
        <button
          onClick={() => setActiveView('home')}
          className="mt-4 px-5 py-2.5 rounded-full bg-[#1060E2] text-white text-xs font-bold"
        >
          {t('backToHome')}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAFD] text-[#0D1B3E] font-sans pb-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6">
        {/* 1. TOP NAV BAR: Back chevron, "Deal Details", Share & Wishlist */}
        <div className="flex items-center justify-between pt-1 pb-4">
          <button
            onClick={() => goBack()}
            aria-label={t("back")}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E8EEF5] flex items-center justify-center text-[#0D1B3E] shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.4px] rtl:rotate-180" />
          </button>

          <h1 className="text-base sm:text-lg font-bold text-[#0D1B3E] tracking-tight">
            {t('dealDetails')}
          </h1>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              title={t('copyLink')}
              aria-label={t('copyLink')}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E8EEF5] flex items-center justify-center text-[#0D1B3E] shadow-2xs hover:text-[#0D9CFD] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Link2 className="w-4 h-4 stroke-[2.2px]" />
            </button>

            <button
              onClick={handleShare}
              title={t('share')}
              aria-label={t('share')}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E8EEF5] flex items-center justify-center text-[#0D1B3E] shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 stroke-[2.2px]" />
            </button>

            <button
              onClick={handleFavoriteClick}
              title={t('favorite')}
              aria-label={t('favorite')}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E8EEF5] flex items-center justify-center text-[#0D1B3E] shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer ${
                isPopping ? 'animate-heart-pop' : ''
              }`}
            >
              <Heart
                className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
                  isSaved ? 'fill-[#EF4444] text-[#EF4444] scale-110' : 'text-[#0D1B3E] hover:text-rose-500'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 2-COLUMN GRID ON DESKTOP */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
          {/* LEFT COLUMN: Media & Information */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <button className="text-blue-700 underline font-bold" onClick={()=>setShowBusiness(true)}><LocaleText value={"View"}/> {deal.businessName} <LocaleText value={"profile & all offers"}/></button>
            {showBusiness&&<PublicBusinessProfile businessId={deal.businessId} onClose={()=>setShowBusiness(false)}/>}
            {/* 2. IMAGE CAROUSEL: Kids on yellow inflatable water raft */}
            <div className="space-y-2">
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-slate-100 shadow-xs">
                {deal.videoUrl ? <video src={deal.videoUrl} poster={images[0]} className="w-full h-full object-cover" controls playsInline preload="metadata" /> : <img
                  src={activeImage}
                  onError={e=>{if(e.currentTarget.getAttribute("src")!==fallbackImage){e.currentTarget.src=fallbackImage;e.currentTarget.alt=customerText("Illustrative category photo",language);}else e.currentTarget.style.visibility="hidden";}}
                  alt={categoryPhoto ? customerText("Category inspiration — venue may differ",language) : getLocalizedTitle(deal, language)}
                  className="w-full h-full object-cover"
                />}
                {venueConfirmed&&deal.availability && (
                  <span className={`absolute top-4 ${isRtl ? 'right-4' : 'left-4'} px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-xs ${
                    deal.availability === 'available'
                      ? 'bg-[#10B981]/90 text-white'
                      : deal.availability === 'limited'
                      ? 'bg-[#F59E0B]/90 text-white'
                      : 'bg-slate-800/90 text-white'
                  }`}>
                    {deal.availability === 'limited' ? t('limitedAvailability') : isUnavailable ? t('dealExpired') : customerText('Available',language)}
                  </span>
                )}
              </div>

              {categoryPhoto && <small className="text-slate-600"><LocaleText value={"Category photo · venue may differ"}/></small>}
              {/* Carousel Pagination Indicator Dots */}
              <div className="flex items-center justify-center gap-1.5 pt-1">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIndex(idx)}
                    aria-label={localizedPhotoLabel(idx+1,images.length,language)} aria-pressed={activeImgIndex===idx}
                    className={`h-1.5 transition-all rounded-full cursor-pointer ${
                      activeImgIndex === idx ? 'w-5 bg-[#1060E2]' : 'w-1.5 bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Real-time Flash Deal Countdown Banner */}
            {venueConfirmed&&(deal.isFlashDeal || deal.flashDealExpiresAt || deal.expiryDate) && (
              <FlashDealCountdown
                targetDate={deal.flashDealExpiresAt || deal.expiryDate}
                variant="banner"
                onExpire={() => setHasExpiredLive(true)}
              />
            )}

            {/* 3. DEAL TITLE & PRICING HEADER */}
            <div className="space-y-2 pt-1">
              <h2 className="text-lg sm:text-2xl font-bold text-[#0D1B3E] leading-snug tracking-tight">
                {getLocalizedTitle(deal, language)}
              </h2>

              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[#5F6B82]">
                <span>{deal.businessName || 'AquaPlay Waterpark'}</span>
                <span>·</span>
                <span>{translateLiteral(deal.district || deal.city || 'Dubai Marina',language)}</span>

              </div>

              {deal.reviewCount>0&&deal.rating>0&&<div className="flex items-center gap-2 text-xs sm:text-sm text-[#5F6B82] font-semibold pt-0.5">
                <div className="flex items-center gap-1 text-[#F59E0B] font-bold">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>{deal.rating}</span>
                </div>
                <span>({localizedNumber(deal.reviewCount,language)} {t('reviews')})</span>
              </div>}

              <div className="flex items-center gap-2.5 pt-1">
                {venueConfirmed&&<span className="text-sm sm:text-base text-slate-400 line-through">{localizedAED(deal.originalPrice * (deal.priceMode === 'guest' ? guestsCount : 1),language)}</span>}
                <span className="text-xl sm:text-2xl font-black text-[#F5820A]">
                  {localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3E8] text-[#F5820A] border border-[#F5820A]/30 text-xs font-bold">
                  {venueConfirmed?<>{t('save')} {localizedNumber(deal.discountPercent,language)}%</>:<LocaleText value="Indicative price"/>}
                </span>
              </div>
            </div>

            {!venueConfirmed&&<div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><strong><LocaleText value="Preview listing"/></strong><p><LocaleText value="Price is indicative. Booking opens after the venue confirms the offer and arrangements."/></p><button className="mt-2 font-bold underline" onClick={()=>setActiveView('requests')}><LocaleText value="Find experiences within your budget"/></button></div>}
            {(eligibleRating||ratingMessage)&&<section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-bold"><LocaleText value="Rate your verified visit"/></h3>{eligibleRating&&<div className="flex flex-wrap gap-2 mt-2">{[1,2,3,4,5].map(n=><button key={n} disabled={ratingBusy} aria-label={n+' out of 5 stars'} onClick={()=>void rateBooking(n)} className="min-w-11 min-h-11 border rounded-xl flex items-center justify-center gap-1 text-blue-800"><Star className="w-4 h-4"/>{n}</button>)}</div>}{ratingMessage&&<p role="status" className="mt-2 text-sm"><LocaleText value={ratingMessage}/></p>}</section>}
            {venueConfirmed&&<PaymentAvailability access={access}/>}
            {/* 4. WHAT'S INCLUDED CARD */}
            <div className="bg-white rounded-2xl border border-[#E8EEF5] p-4 sm:p-5 shadow-2xs space-y-3">
              <h3 className="text-xs font-bold tracking-tight uppercase text-slate-400">
                {t('whatsIncluded')}
              </h3>

              <p className="text-sm leading-relaxed whitespace-pre-line">{getLocalizedDescription(deal,language)}</p>
              {ticket && (
                <div className="rounded-xl bg-blue-50 p-3 text-sm text-slate-800">
                  <p className="font-bold">{translateLiteral(ticket.name, language)} · {localizedAED(deal.discountPrice, language)}</p>
                  {ticket.description && <p>{translateLiteral(ticket.description, language)}</p>}
                  {ticket.duration && <p>{translateLiteral(ticket.duration, language)}</p>}
                </div>
              )}
              {!!deal.whatIsIncluded?.length && (
                <ul className="space-y-2 text-sm">
                  {deal.whatIsIncluded.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      {translateLiteral(item, language)}
                    </li>
                  ))}
                </ul>
              )}
              {!!deal.terms?.length && (
                <div className="border-t border-slate-200 pt-3">
                  <h4 className="mb-2 text-sm font-bold">{customerText('Ticket rules', language)}</h4>
                  <ul className="list-disc space-y-1 ps-5 text-sm">
                    {deal.terms.map((term, index) => <li key={index}>{translateLiteral(term, language)}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <section className="bg-white rounded-2xl border border-[#E8EEF5] p-4 sm:p-5 space-y-3 text-sm">
              <h3 className="font-bold text-[#123b76]"><LocaleText value="Good to know before you visit"/></h3>
              <p><LocaleText value={venueConfirmed?'Review the included package, age restrictions, quantity, reservations and expiry before payment. Use only the confirmed QR at the specified venue.':'This is a discovery preview. Confirm current price, availability, inclusions and booking instructions directly with the venue.'}/></p>
              {deal.importantInfo&&<p>{translateLiteral(deal.importantInfo,language)}</p>}
              {!!deal.whatToBring?.length&&<div><h4 className="font-semibold"><LocaleText value="What to bring"/></h4><ul className="list-disc ps-5">{deal.whatToBring.map((item,i)=><li key={i}>{translateLiteral(item,language)}</li>)}</ul></div>}
              <h4 className="font-bold"><LocaleText value="How to redeem your Spotera pass"/></h4>
              <p><LocaleText value="Only verified paid bookings receive a single-use QR. Visit the correct branch before expiry, reserve if required, and let authorized venue staff validate your pass."/></p>
              <a className="inline-flex min-h-11 items-center text-blue-800 underline" href="/terms"><LocaleText value="Terms & Conditions"/></a>
            </section>
            {/* 5. KEY INFO ROWS */}
            <div className="bg-white rounded-2xl border border-[#E8EEF5] p-4 sm:p-5 shadow-2xs space-y-3">
              {/* Row 1: Hours */}
              <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#0D1B3E]">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F0F6FE] text-[#1060E2] flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <span>{localizedOpeningHours(deal.openingHours || 'Contact the venue for opening hours',language)}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 rtl:rotate-180" />
              </div>

              {/* Row 2: Age group */}
              <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#0D1B3E]">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F0F6FE] text-[#1060E2] flex items-center justify-center shrink-0">
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <span>{localizedAgeLabel(deal.targetAgeGroup || deal.ageRange || 'See the venue’s age policy',language)}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 rtl:rotate-180" />
              </div>

              {/* Row 3: Location & Distance */}
              <a href={mapsLink({name:deal.businessName,area:venueLocation,city:deal.city})} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#0D1B3E]">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F0F6FE] text-[#1060E2] flex items-center justify-center shrink-0">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <span>{venueLocation.split(',').map(part=>translateLiteral(part.trim(),language)).join(language==='ar'||language==='ur'?'، ':', ')}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 rtl:rotate-180" />
              </a>
            </div>

          </div>

          {/* RIGHT COLUMN: Desktop Sticky Booking Widget (Visible on Desktop) */}
          {!venueConfirmed?<aside className="hidden lg:block lg:col-span-5 sticky top-20 bg-white border rounded-3xl p-6 space-y-4">
            <h2 className="font-bold text-xl">{deal.businessName}</h2>
            <p>{venueLocation}</p>
            <p role="status" className="text-amber-900"><LocaleText value="Awaiting venue confirmation"/></p>
            <button className="w-full min-h-12 rounded-xl bg-blue-900 text-white font-bold px-4" onClick={()=>setActiveView('requests')}>{customerText('Plan within your budget',language)}</button>
          </aside>:<div className="hidden lg:block lg:col-span-5 sticky top-20">
            <div className="bg-white rounded-3xl border border-[#E8EEF5] p-6 shadow-sm space-y-5">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{venueConfirmed?t('specialPassRate'):<LocaleText value="Indicative price"/>}</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black text-[#0D1B3E]">{localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}</span>
                    {venueConfirmed&&<span className="text-sm text-slate-400 line-through">{localizedAED(deal.originalPrice * (deal.priceMode === 'guest' ? guestsCount : 1),language)}</span>}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#FFF3E8] text-[#F5820A] text-xs font-black border border-[#F5820A]/30">
                  {venueConfirmed?<>{t('save')} {localizedNumber(deal.discountPercent,language)}%</>:<LocaleText value="Indicative price"/>}
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">{t('selectDate')}</label>
                  <input
                    aria-label={t('selectDate')}
                    type="date"
                    max={deal.expiryDate?.slice(0,10)}
                    min={new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:border-[#1060E2]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">{t('selectTime')}</label>
                  <select
                    aria-label={t('selectTime')}
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:border-[#1060E2]"
                  >
                    {slots.map(slot=><option key={slot} value={slot} disabled={slotUnavailable(slot)}>{translateLiteral(slot,language)}</option>)}
                  </select><p role="status" className="text-xs text-slate-600 mt-2"><LocaleText value={availabilityMessage}/></p>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">{customerText(deal.priceMode==='guest'?'Quantity':'Party Size', language)}</label>
                  <p className="mb-2 text-xs text-slate-500">{customerText(deal.priceMode==='guest'?'Price per guest':'Fixed package price; check included guest allowance.',language)}</p>
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-800">{ticket ? translateLiteral(ticket.name, language) : customerText('Quantity', language)}</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={`− ${customerText('Quantity', language)}`}
                        disabled={guestsCount <= 1}
                        onClick={() => setGuestsCount((c) => Math.max(1, c - 1))}
                        className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-sm">{localizedNumber(guestsCount, language)}</span>
                      <button
                        type="button"
                        aria-label={`+ ${customerText('Quantity', language)}`}
                        disabled={guestsCount >= 50}
                        onClick={() => setGuestsCount((c) => Math.min(50, c + 1))}
                        className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{t('subtotal')}{deal.priceMode === 'guest' && ` (${localizedNumber(guestsCount,language)} × ${localizedAED(deal.discountPrice,language)})`}</span>
                    <span className="font-bold text-slate-700">{localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{t('vatIncluded')}</span>
                    <span className="text-slate-500 font-medium">{translateLiteral('Included',language)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm">
                    <span className="font-bold text-[#0D1B3E]">{t('totalDue')}</span>
                    <span className="font-black text-xl text-[#F5820A]">{localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  requireUserAuth(t('signInToBook') || 'Sign in or register to book your tickets.', () => {
                    handleConfirmBooking();
                  });
                }}
                disabled={isProcessing || isDealExpired || isDealUpcoming || isUnavailable || availabilityBlocked || paymentBlocked}
                className={`w-full disabled:opacity-60 py-4 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                  isDealExpired
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
                    : isDealUpcoming
                    ? 'bg-amber-100 text-amber-800 cursor-not-allowed shadow-none'
                    : 'bg-[#1060E2] text-white shadow-[#1060E2]/25 hover:bg-[#0C4EBD] cursor-pointer'
                }`}
              >
                {!venueConfirmed ? <LocaleText value="Awaiting venue confirmation"/> : isProcessing
                  ? paymentCopy(language).processing
                  : isDealExpired
                  ? t('dealExpired')
                  : isDealUpcoming
                  ? t('offerStartsSoon')
                  : (isLoggedIn && access.label) || `${t('bookNow')} — ${localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}`}
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 font-medium pt-1">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1060E2]" />
                  <span>{customerText('Pass after payment verification',language)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>{paymentCopy(language).balance}</span>
                </div>
              </div>
              <PaymentPolicy language={language}/>
            </div>
          </div>}
        </div>
      </div>

      {/* 7. STICKY BOTTOM BAR (MOBILE/TABLET): AED 99 Total Price + Book Now Button */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E8EEF5] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom,12px))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <div>
            <div className="text-xl font-black text-[#0D1B3E] tracking-tight">
              {localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}
            </div>
            <div className="text-[10px] font-semibold text-[#8D98AA]">{t('totalPrice')}</div>
          </div>

          {!venueConfirmed?<button type="button" className="min-h-12 rounded-xl bg-blue-900 text-white font-bold px-4 text-sm" onClick={()=>setActiveView('requests')}>{customerText('Plan within your budget',language)}</button>:<button
            onClick={() => {
              setShowBookingModal(true);
            }}
            disabled={!venueConfirmed || isDealExpired || isDealUpcoming || isUnavailable || !capacityReady}
            className={`flex-1 max-w-[200px] py-3.5 px-6 rounded-2xl text-sm font-bold text-center transition-transform active:scale-95 shadow-md ${
              isDealExpired
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
                : isDealUpcoming
                ? 'bg-amber-100 text-amber-800 cursor-not-allowed shadow-none'
                : 'bg-[#1060E2] hover:bg-[#0C4EBD] text-white shadow-[#1060E2]/25 cursor-pointer'
            }`}
          >
            {!venueConfirmed ? <LocaleText value="Awaiting venue confirmation"/> : isDealExpired
              ? t('dealExpired')
              : isDealUpcoming
              ? t('offerStartsSoon')
              : t('bookNow')}
          </button>}
        </div>
      </div>

      {/* QUICK BOOKING MODAL */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 animate-in slide-in-from-bottom-6 duration-200 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0D1B3E]">{t('confirmYourBooking')}</h3>
              <button
                onClick={() => setShowBookingModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600 block mb-1">{t('selectDate')}</label>
                <input
                  aria-label={t('selectDate')}
                    type="date"
                    max={deal.expiryDate?.slice(0,10)}
                    min={new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">{t('selectTime')}</label>
                <select
                  aria-label={t('selectTime')}
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 font-semibold"
                >
                  {slots.map(slot=><option key={slot} value={slot} disabled={slotUnavailable(slot)}>{translateLiteral(slot,language)}</option>)}
                </select><p role="status" className="text-xs text-slate-600 mt-2"><LocaleText value={availabilityMessage}/></p>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">{customerText(deal.priceMode==='guest'?'Quantity':'Party Size', language)}</label>
                  <p className="mb-2 text-xs text-slate-500">{customerText(deal.priceMode==='guest'?'Price per guest':'Fixed package price; check included guest allowance.',language)}</p>
                <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800">{ticket ? translateLiteral(ticket.name, language) : customerText('Quantity', language)}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`− ${customerText('Quantity', language)}`}
                      disabled={guestsCount <= 1}
                      onClick={() => setGuestsCount((c) => Math.max(1, c - 1))}
                      className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center disabled:opacity-40"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold">{localizedNumber(guestsCount, language)}</span>
                    <button
                      type="button"
                      aria-label={`+ ${customerText('Quantity', language)}`}
                      disabled={guestsCount >= 50}
                      onClick={() => setGuestsCount((c) => Math.min(50, c + 1))}
                      className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center disabled:opacity-40"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="font-bold text-slate-600">{t('totalDue')}</span>
                <span className="text-base font-black text-[#F5820A]">
                  {localizedAED(deal.discountPrice * (deal.priceMode==='guest'?guestsCount:1),language)}
                </span>
              </div>
            </div>

            {venueConfirmed&&<PaymentAvailability access={access}/>}
            <button
              onClick={() => {
                requireUserAuth(t('signInToBook') || 'Sign in or register to book your tickets.', () => {
                  handleConfirmBooking();
                });
              }}
              disabled={isProcessing || isDealExpired || isDealUpcoming || isUnavailable || availabilityBlocked || paymentBlocked}
              className="w-full py-3.5 rounded-2xl bg-[#1060E2] text-white font-bold text-sm shadow-md shadow-[#1060E2]/25 hover:bg-[#0C4EBD] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75"
            >
              {!venueConfirmed ? <LocaleText value="Awaiting venue confirmation"/> : isProcessing ? paymentCopy(language).processing : (isLoggedIn && access.label) || paymentCopy(language).pay}
            </button>
            <PaymentPolicy language={language}/>
          </div>
        </div>
      )}
    </div>
  );
};


