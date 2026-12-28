export type CardState = 'checking' | 'ready' | 'offline' | 'unknown';

export function checkoutAccess(card: CardState, total: number, points = 0) {
  const cost = Math.round(total * 100);
  const valid = Number.isSafeInteger(cost) && cost > 0;
  const covered = Number.isSafeInteger(points) && points >= cost;
  return {
    blocked: !valid || (card !== 'ready' && !covered),
    pointsOnly: valid && covered && card !== 'ready',
  };
}

const labels: Record<string, string[]> = {
  en: ['Checking payment options…', 'Retry', 'Pay with points', 'Cards unavailable', 'Paid', 'Paid with points', 'Could not check card availability.'],
  ar: ['جارٍ التحقق من طرق الدفع…', 'إعادة المحاولة', 'ادفع بالنقاط', 'الدفع بالبطاقة غير متاح', 'تم الدفع', 'تم الدفع بالنقاط', 'تعذّر التحقق من توفر الدفع بالبطاقة.'],
  fr: ['Vérification du paiement…', 'Réessayer', 'Payer en points', 'Carte indisponible', 'Payé', 'Payé en points', 'Impossible de vérifier la disponibilité du paiement par carte.'],
  ru: ['Проверяем способы оплаты…', 'Повторить', 'Оплатить баллами', 'Оплата картой недоступна', 'Оплачено', 'Оплачено баллами', 'Не удалось проверить доступность оплаты картой.'],
  zh: ['正在检查付款方式…', '重试', '使用积分支付', '暂不支持银行卡', '已支付', '已使用积分支付', '无法检查银行卡付款状态。'],
  ur: ['ادائیگی کے طریقے چیک ہو رہے ہیں…', 'دوبارہ کوشش کریں', 'پوائنٹس سے ادائیگی کریں', 'کارڈ دستیاب نہیں', 'ادا شدہ', 'پوائنٹس سے ادائیگی ہوئی', 'کارڈ کی دستیابی چیک نہیں ہو سکی۔'],
  af: ['Betalings word nagegaan…', 'Probeer weer', 'Betaal met punte', 'Kaartbetaling onbeskikbaar', 'Betaal', 'Met punte betaal', 'Kon nie kaartbeskikbaarheid nagaan nie.'],
};

export function checkoutLabels(language: string) {
  const [checking, retry, points, offline, paid, paidPoints, unknown] = labels[language] || labels.en;
  return {checking, retry, points, offline, paid, paidPoints, unknown};
}
