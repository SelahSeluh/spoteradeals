import {getDealCoordinates,calculateHaversineKm} from '../lib/geoUtils';
import {confirmedOffer} from '../utils/catalogTrust';
import {localizedAED,customerText,localizedNumber} from '../lib/customerLocale';
import {translateLiteral} from './LocaleText';
import {LocaleText} from './LocaleText';
import React, { useState } from 'react';
import { Star, Heart, MapPin, Users, Link2 } from 'lucide-react';
import {offerImages,offerImageFallback,isIllustrativeImage} from '../utils/expeditionImages';
import { Deal } from '../types';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { getLocalizedTitle } from '../utils/i18nHelper';
import { FlashDealCountdown } from './FlashDealCountdown';

interface DealCardProps {
  deal: Deal;
  compact?: boolean;
  priorityImage?: boolean;
  saved?: boolean;
  onPress?: () => void;
  onToggleFavorite?: () => void;
  onClaimCoupon?: (deal: Deal) => void;
  onBookNow?: (deal: Deal) => void;
  onExpire?: () => void;
  className?: string;
}

export const DealCard: React.FC<DealCardProps> = ({
  deal,
  compact = false,
  priorityImage = false,
  saved,
  onPress,
  onToggleFavorite,
  onExpire,
  className = '',
}) => {
  const { user, toggleFavoriteDeal, setSelectedDealId, setActiveView, requireUserAuth, language,businesses,userLocation } = useApp();
  const { showToast } = useToast();
  const [isPopping, setIsPopping] = useState(false);
  const [failedImage,setFailedImage]=useState<string|null>(null);

  const isFavorite =
    saved !== undefined ? saved : user.savedDealIds ? user.savedDealIds.includes(deal.id) : false;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    requireUserAuth('Sign in or register to save deals to your favorites.', () => {
      setIsPopping(true);
      setTimeout(() => setIsPopping(false), 420);

      if (onToggleFavorite) {
        onToggleFavorite();
      } else {
        toggleFavoriteDeal(deal.id);
        if (!isFavorite) {
          showToast.success(customerText('Saved to your favorites',language));
        } else {
          showToast.info(customerText('Removed from favorites',language));
        }
      }
    });
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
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
      showToast.success(customerText('Link copied!',language));
    } catch {
      showToast.error(customerText('Could not copy link',language));
    }
  };

  const handleCardClick = () => {
    if (onPress) {
      onPress();
    } else {
      setSelectedDealId(deal.id);
      setActiveView('deal-detail');
    }
  };

  const displayTitle = getLocalizedTitle(deal, language);

  const primaryImage=offerImages(deal)[0];
  const dealImage=failedImage===primaryImage?offerImageFallback(deal):primaryImage;
  const isCategoryPhoto=isIllustrativeImage(dealImage);

  const locationText = deal.district
    ? `${translateLiteral(deal.district,language)}, ${translateLiteral(deal.city,language)}`
    : translateLiteral(deal.city || deal.location || 'Dubai',language);

  const point=getDealCoordinates(deal,businesses||[]);const distance=userLocation&&point?calculateHaversineKm(userLocation.lat,userLocation.lng,point.lat,point.lng):null;
  const ageText = deal.ageRange || (deal as any).ageGroup || 'See age policy';

  return (
    <div
      onClick={handleCardClick}
      className={`paper-deal-card group bg-white rounded-2xl border border-[#E7EBF2] hover:border-[#0D9CFD]/40 shadow-[0_2px_10px_rgba(13,27,62,0.05)] hover:shadow-[0_6px_20px_rgba(13,27,62,0.09)] transition-all duration-200 flex flex-col font-sans select-none cursor-pointer overflow-hidden relative ${
        compact ? 'w-[230px] sm:w-[245px] shrink-0' : 'w-full'
      } ${className}`}
    >
      {/* 1. IMAGE CONTAINER WITH OPTIMAL NATURAL ASPECT RATIO */}
      <div
        className={`relative ${
          compact ? 'h-[135px] sm:h-[145px]' : 'h-[160px] sm:h-[190px]'
        } overflow-hidden bg-[#EBF3FB]`}
      >
        <img
          src={dealImage}
          alt={isCategoryPhoto ? `${customerText("Illustrative category photo",language)}: ${translateLiteral(deal.category,language)}` : displayTitle}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if(dealImage!==offerImageFallback(deal))setFailedImage(primaryImage); else e.currentTarget.style.visibility='hidden';
          }}
          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300 ease-out"
          loading={priorityImage?'eager':'lazy'}
          decoding="async"
          fetchPriority={priorityImage?'high':'auto'}
        />

        {/* Top-Left: Discount Badge in Brand Orange + Availability */}
        <div className="deal-badges absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 flex-wrap">
          <span className="bg-[#F5820A] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs tracking-tight">
            {confirmedOffer(deal)?<>{localizedNumber(deal.discountPercent,language)}% {customerText("Discount",language)}</>:customerText("Preview",language)}</span>

          {confirmedOffer(deal)&&deal.availability === 'limited' && (
            <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs tracking-tight uppercase"><LocaleText value={"Limited"}/></span>
          )}
          {deal.availability === 'fully-booked' && (
            <span className="bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs tracking-tight uppercase"><LocaleText value={"Booked"}/></span>
          )}
          {deal.availability === 'not-available' && (
            <span className="bg-slate-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs tracking-tight uppercase"><LocaleText value={"Unavailable"}/></span>
          )}
          {confirmedOffer(deal)&&(deal.availability === 'available' || !deal.availability) && (
            <span className="bg-emerald-600/95 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs tracking-tight flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-white" /><LocaleText value={"Available"}/></span>
          )}
          {deal.isFeatured && (
            <span className="bg-[#0C5CAB] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs tracking-tight hidden sm:inline-block"><LocaleText value={"FEATURED"}/></span>
          )}
          {confirmedOffer(deal)&&(deal.isFlashDeal || deal.flashDealExpiresAt) && (
            <FlashDealCountdown
              targetDate={deal.flashDealExpiresAt || deal.expiryDate}
              variant="badge"
              onExpire={onExpire}
            />
          )}
        </div>

        {/* Top-Right: Quick Actions (Copy Link & Wishlist Heart) */}
        <div className="deal-actions absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white backdrop-blur-xs flex items-center justify-center shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer text-slate-700 hover:text-[#0D9CFD]"
            title={customerText('Copy Link',language)}
            aria-label={customerText('Copy Link',language)}
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleFavoriteClick}
            className={`w-8 h-8 rounded-full bg-white/90 hover:bg-white backdrop-blur-xs flex items-center justify-center shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer ${
              isPopping ? 'animate-heart-pop' : ''
            }`}
            aria-pressed={isFavorite}
            title={customerText('Save Deal',language)}
            aria-label={customerText('Save Deal',language)}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFavorite
                  ? 'text-rose-500 fill-rose-500 scale-110'
                  : 'text-[#0D1B3E] hover:text-rose-500'
              }`}
            />
          </button>
        </div>

        {/* Bottom tags on image (Category & Age Pill) */}
        <div className="deal-tags absolute bottom-2 left-2.5 right-2.5 z-10 flex items-center justify-between text-[10px] font-semibold text-white pointer-events-none">
          <span className="bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-md truncate max-w-[130px]">
            {translateLiteral(deal.category,language)}
          </span>
          <span className="bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-md shrink-0 flex items-center gap-1">
            <Users className="w-2.5 h-2.5" />
            <span>{ageText}</span>
          </span>
        </div>
      </div>

      {/* 2. BODY CONTENT */}
      <div className="deal-body p-3.5 flex-1 flex flex-col justify-between space-y-2">
        {isCategoryPhoto && <small className="deal-photo-note"><LocaleText value={"Category photo · venue may differ"}/></small>}
        <div>
          {/* Title (max 2 lines, bold, readable) */}
          <h3 className="text-[14px] font-bold text-[#0D1B3E] leading-snug line-clamp-2 group-hover:text-[#0C5CAB] transition-colors">
            <a data-deal-link aria-label={`${customerText("View offer",language)}: ${displayTitle}`} href={`/deal/${encodeURIComponent(deal.id)}`} onClick={e=>{e.stopPropagation();if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();handleCardClick()}}>{displayTitle}</a>
          </h3>

          {/* Location Indicator */}
          <div className="flex items-center gap-1 text-[11.5px] text-[#5F6B82] mt-1 line-clamp-1">
            <MapPin className="w-3 h-3 text-[#0D9CFD] shrink-0" />
            <span className="truncate">{locationText}{distance!==null?` · ~${localizedNumber(distance,language)} km`:''}</span>
          </div>
        </div>

        {/* 3. PRICE & RATING ROW */}
        <div className="deal-price-rating flex items-center justify-between pt-2 border-t border-[#F0F4F8]">
          {/* Price with clear 'From' label and struck-through original */}
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-[#8D98AA] leading-none">{confirmedOffer(deal)?<LocaleText value="From"/>:customerText("Indicative price",language)}</span>
            <div className="deal-prices flex items-baseline gap-1.5 mt-0.5">
              <span className="text-[15px] font-black text-[#0C5CAB] leading-none">
                {localizedAED(deal.discountPrice,language)}
              </span>
              {confirmedOffer(deal)&&deal.originalPrice > deal.discountPrice && (
                <span className="text-[11px] text-[#8D98AA] line-through font-normal">
                  {localizedAED(deal.originalPrice,language)}
                </span>
              )}
            </div>
          </div>

          {/* Star Rating with Review Count */}
          {deal.reviewCount>0&&deal.rating>0&&<div className="deal-rating flex items-center gap-1 bg-[#FFF9F0] border border-[#FFE7C2] px-2 py-1 rounded-lg">
            <Star className="w-3 h-3 fill-[#F5820A] text-[#F5820A]" />
            <span className="text-[11.5px] font-bold text-[#0D1B3E] leading-none">
              {deal.rating}
            </span>
            <span className="text-[10px] text-[#8D98AA] font-medium leading-none">
              ({deal.reviewCount})
            </span>
          </div>}
        </div>
      </div>
    </div>
  );
};

