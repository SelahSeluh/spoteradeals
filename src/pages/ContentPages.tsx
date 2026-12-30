import {LocaleText} from '../components/LocaleText';
import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, ShieldCheck, FileText, CheckCircle2, Building2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaperWordmark } from '../components/Navbar';
import {PaymentPolicy} from '../components/PaymentPolicy';

export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
    <div className="bg-gradient-to-r from-[#0C5CAB] via-[#1067BE] to-[#0A4D92] text-white p-8 rounded-3xl shadow-lg space-y-2">
      <div className="flex items-center gap-2 text-blue-100 font-bold text-xs uppercase tracking-widest">
        <span><LocaleText value={"Our Story"}/></span>
      </div>
      <h1 className="text-3xl font-black font-sans"><LocaleText value={"About SpoteraDeals"}/></h1>
      <p className="text-xs text-blue-100/90"><LocaleText value={"Discovering great places, dining offers and experiences across Dubai, Abu Dhabi and the UAE — for individuals, couples, friends and families."}/></p>
    </div>

    <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-sm space-y-6 text-xs text-slate-700 leading-relaxed">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-900"><LocaleText value={"Find your next great day out in the UAE"}/></h2>
        <PaperWordmark/>
      </div>

      <p><LocaleText value={"SpoteraDeals helps you discover family-friendly dining, attractions, activities and experiences across the United Arab Emirates. Whether you are exploring on your own, planning time as a couple, meeting friends or taking the family out, browse offers and check each venue’s current prices, availability and booking terms."}/></p>

      <section className="rounded-2xl bg-blue-50/60 border border-blue-100 p-5 sm:p-6 space-y-3">
        <h2 className="text-xl font-bold text-[#123b76]"><LocaleText value="From everyday experiences to something bigger"/></h2>
        <p className="text-sm leading-relaxed"><LocaleText value="Spotera Deals was inspired by founder Selahadin Bahredin’s experience working in children’s entertainment and managing play-area experiences in Dubai. Seeing the excitement of families celebrating milestones, and the effort it takes to plan a great day out, gave him an idea: make memorable experiences easier to discover, compare and enjoy."/></p>
        <p className="text-sm leading-relaxed"><LocaleText value="What began with a love of family entertainment has grown into a vision for everyone — friends, couples, adults and families. Spotera Deals brings discovery, savings and planning together, with clear information and a focus on genuine experiences."/></p>
        <p className="font-bold text-[#123b76]">Selahadin Bahredin · <LocaleText value="Founder, Spotera Deals"/></p>
      </section>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
        <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1">
          <div className="font-extrabold text-[#0C5CAB] text-sm"><LocaleText value={"Offer information"}/></div>
          <div className="text-slate-600"><LocaleText value={"Review each venue’s published prices, availability and terms before booking."}/></div>
        </div>
        <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1">
          <div className="font-extrabold text-emerald-600 text-sm"><LocaleText value={"Instant Digital Pass"}/></div>
          <div className="text-slate-600"><LocaleText value={"Eligible confirmed bookings include a digital pass. Paid offers require verified payment before a redeemable QR is issued."}/></div>
        </div>
        <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1">
          <div className="font-extrabold text-amber-600 text-sm"><LocaleText value={"UAE expansion"}/></div>
          <div className="text-slate-600"><LocaleText value={"Currently previewing Dubai and Abu Dhabi. Sharjah, Ajman, Ras Al Khaimah, Fujairah and Umm Al Quwain are planned; confirmed offers will be added as venues join."}/></div>
        </div>
      </div>
    </div>
  </div>
);

export {DiscoveryContactPage as ContactPage} from './DiscoveryHelpPage';

export const FaqPage: React.FC = () => {
  const faqs = [
    {
      q: 'How do I claim a coupon on SpoteraDeals?',
      a: 'Browse an available offer, choose your date and quantity, and review its terms. A unique QR pass is issued only after verified payment. Card payments are currently unavailable until enabled.',
    },
    {
      q: 'How do I redeem my coupon at the venue?',
      a: 'Open My passes, select your confirmed paid booking, check its venue and expiry, and show the single-use QR to authorized venue staff. Staff must verify the pass before admission. Do not share your QR or use it before your visit.',
    },
    {
      q: 'What is the SpoteraDeals VIP Family Pass?',
      a: 'Membership benefits depend on the published membership terms and confirmed participating venues. Do not purchase or assume a benefit until the plan is available.',
    },
    {q:'How do external offers work?',a:'Official venue offers link to the provider’s own website. They are not Spotera bookings or passes. Check their eligibility, dates, prices and redemption policies directly with the venue.'},
    {q:'Can I use my pass more than once?',a:'No. A single-use QR can only be redeemed once. For a scan error, contact the venue or Spotera support with the booking reference, not a public QR screenshot.'},
    {
      q: 'Can business partners list their activities on SpoteraDeals?',
      a: 'Yes. Visit the business portal to request a partnership. After approval and agreed commercial terms, the administrator creates business access.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-[#0C5CAB] via-[#1067BE] to-[#0A4D92] text-white p-8 rounded-3xl shadow-lg space-y-2">
        <span className="text-blue-100 font-bold text-xs uppercase tracking-widest flex items-center gap-1">
          <HelpCircle className="w-4 h-4" /><LocaleText value={"FAQ"}/></span>
        <h1 className="text-3xl font-black font-sans"><LocaleText value={"Frequently Asked Questions"}/></h1>
      </div>

      <div className="space-y-4">
        {faqs.map((f, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-blue-100 shadow-sm space-y-2">
            <h3 className="font-bold text-slate-900 text-sm"><LocaleText value={f.q}/></h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium"><LocaleText value={f.a}/></p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
    <div className="bg-gradient-to-r from-[#0C5CAB] via-[#1067BE] to-[#0A4D92] text-white p-8 rounded-3xl shadow-lg space-y-2">
      <span className="text-blue-100 font-bold text-xs uppercase tracking-widest flex items-center gap-1">
        <ShieldCheck className="w-4 h-4" /><LocaleText value={"Legal"}/></span>
      <h1 className="text-3xl font-black font-sans"><LocaleText value={"Privacy Policy"}/></h1>
    </div>

    <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-sm space-y-4 text-xs text-slate-700 leading-relaxed font-medium">
      <p><LocaleText value={"Last updated: 30 December 2026. SpoteraDeals is currently a pre-launch discovery and offer preview service."}/></p>
      <p><LocaleText value={"This Privacy Policy outlines how we handle user data."}/></p>
      <p><a className="underline text-blue-800" href="/contact"><LocaleText value={"Contact support"}/></a> · <LocaleText value={"Privacy questions, access and deletion requests can be submitted through our support form."}/></p>
      <h3 className="font-bold text-slate-900 text-sm"><LocaleText value={"1. Information We Collect"}/></h3>
      <p><LocaleText value={"We collect personal information such as name, email, phone number, and city preferences when you create an account or claim coupons."}/></p>
      <h3 className="font-bold text-slate-900 text-sm"><LocaleText value={"2. Data Usage & Protection"}/></h3>
      <p><LocaleText value={"We use account details for coupons, bookings, family profiles, customer requests, support, and deal notifications. We do not sell your data."}/></p>
      <h3 className="font-bold text-slate-900 text-sm">3. Family requests and AI assistant</h3><p>When you post a request, matching approved venue accounts can view the city, requested date, activity, group size, budget and description. Your account identity and contact details are not included in the request inbox. Do not enter names, phone numbers or other personal details in requests or chat. Chat messages may be processed by our AI service providers to answer your question. Contact support for privacy requests.</p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => <TermsContent/>;
const TermsContent:React.FC=()=>{const {language}=useApp();return (
  <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
    <div className="bg-gradient-to-r from-[#0C5CAB] via-[#1067BE] to-[#0A4D92] text-white p-8 rounded-3xl shadow-lg space-y-2">
      <span className="text-blue-100 font-bold text-xs uppercase tracking-widest flex items-center gap-1">
        <FileText className="w-4 h-4" /><LocaleText value={"Terms"}/></span>
      <h1 className="text-3xl font-black font-sans"><LocaleText value={"Terms & Conditions"}/></h1>
    </div>

    <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-sm space-y-4 text-xs text-slate-700 leading-relaxed font-medium">
      <p><LocaleText value={"Last updated: 29 December 2026. SpoteraDeals is currently a pre-launch discovery and offer preview service."}/></p>
      <p><LocaleText value={"Preview prices are indicative and do not represent an active reservation or confirmed venue partnership. Paid checkout remains disabled until activated."}/></p>
      <h3 className="font-bold text-slate-900 text-sm"><LocaleText value={"Cancellation and refund points"}/></h3>
      <PaymentPolicy language={language}/>
      <p><LocaleText value={"Check the individual offer’s cancellation and expiry terms before booking."}/> <a className="underline text-blue-800" href="/contact"><LocaleText value={"Contact support"}/></a></p>
      <h3 className="font-bold text-slate-900 text-sm"><LocaleText value={"1. Coupon Redemption"}/></h3>
      <p><LocaleText value={"Coupons must be presented at partner venues before expiry. Venues reserve the right to verify QR code validity upon arrival."}/></p>
      <section className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 space-y-2 text-sm">
        <h3 className="font-bold text-[#123b76]"><LocaleText value="How to redeem your Spotera pass"/></h3>
        <ol className="list-decimal ps-5 space-y-2">
          <li><LocaleText value="Choose a confirmed offer, review inclusions, venue, eligible ages, quantity, dates, and reservation rules."/></li>
          <li><LocaleText value="Complete verified payment, then open My passes. Pending payment and preview listings do not create valid QR passes."/></li>
          <li><LocaleText value="Reserve a time with the venue if the offer requires it. Arrive within the valid time and show the digital QR to authorized staff."/></li>
          <li><LocaleText value="The venue validates the single-use pass. Do not share, duplicate, sell or attempt to reuse the QR. A redeemed, expired or cancelled pass is not valid for admission."/></li>
        </ol>
      </section>
      <h3 className="font-bold text-slate-900 text-sm"><LocaleText value="Offer types, restrictions and external providers"/></h3>
      <p><LocaleText value="A percentage discount, buy-one-get-one deal, fixed-price package or free offer applies only when the specific published conditions are met. Check minimum spend, exclusions, eligible products or guests, advance booking, venue branches and whether offers can be combined. Prices may be per guest or per package. A preview is not a confirmed offer."/></p>
      <p><LocaleText value="External venue offers open the provider’s own website. Any transaction there is governed by that provider’s conditions and refund process, not Spotera’s booking or points policy. Spotera does not claim a partnership merely by listing a venue."/></p>
      <h3 className="font-bold text-slate-900 text-sm"><LocaleText value="Payment confirmation and problems at the venue"/></h3>
      <p><LocaleText value="A paid Spotera booking is valid only after verified payment and confirmation. If a payment is pending, failed or duplicated, do not attempt redemption. For a rejected valid pass, contact support with your booking reference and venue details. Never publish your QR code. Applicable statutory consumer rights are unaffected."/></p>
      <h3 className="font-bold text-slate-900 text-sm">Budget planning and venue quotes</h3><p>Budget results are calculated from listed per-guest prices, not guaranteed availability or final booking costs. A venue quote is an offer for consideration. Selecting it records interest only, and does not constitute a reservation or payment. Confirm inclusions, eligibility, availability and final terms with Spotera support before relying on a quote.</p>
    </div>
  </div>
);};
