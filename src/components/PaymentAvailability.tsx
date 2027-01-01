import React, {useEffect, useState} from 'react';
import {customerText} from '../lib/customerLocale';
import {useApp} from '../context/AppContext';
import {checkoutAccess, checkoutLabels, type CardState} from '../utils/checkoutAccess';

export function useCheckoutAccess(total: number) {
  const {language, user} = useApp();
  const [card, setCard] = useState<CardState>('checking');
  const [bookingsEnabled, setBookingsEnabled] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => controller.abort(), 6000);
    fetch('/api/health', {signal: controller.signal, cache: 'no-store'})
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (typeof data.paymentsConfigured !== 'boolean') throw new Error();
        if (active) {
          setBookingsEnabled(data.bookingsEnabled === true);
          setCard(data.bookingsEnabled && data.paymentsConfigured ? 'ready' : 'offline');
        }
      })
      .catch(() => { if (active) setCard('unknown'); })
      .finally(() => window.clearTimeout(timer));
    return () => { active = false; controller.abort(); window.clearTimeout(timer); };
  }, [attempt]);

  const labels = checkoutLabels(language);
  const access = checkoutAccess(card, total, bookingsEnabled ? user.refundPoints : 0);
  const retry = () => { setCard('checking'); setAttempt(n => n + 1); };
  const label = access.pointsOnly ? labels.points : card === 'checking' ? labels.checking :
    card === 'unknown' ? labels.unknown : card === 'offline' ? labels.offline : null;
  return {...access, label, card, retry, bookingsEnabled};
}

export function PaymentAvailability({access}: {access: ReturnType<typeof useCheckoutAccess>}) {
  const {language} = useApp();
  if (access.card === 'ready') return null;
  const labels = checkoutLabels(language);
  return <div className="pp-payment-status" role="status">
    {access.card === 'offline' && !access.bookingsEnabled
      ? (language === 'ar' ? 'الحجز غير متاح حالياً.' : customerText('Booking is currently unavailable.',language))
      : access.card === 'offline' ? customerText('Online card payments are not enabled yet. A paid booking or ticket is confirmed only after payment verification. Existing refund points may be used when sufficient.',language) : labels[access.card]}
    {access.card !== 'checking' && <button type="button" className="min-h-[44px] px-3 underline font-bold" onClick={access.retry}>{labels.retry}</button>}
  </div>;
}
