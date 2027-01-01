import {LocaleText} from './components/LocaleText';
const BusinessProfile=React.lazy(()=>import('./components/BusinessOperations').then(m=>({default:m.PublicBusinessProfile})));
import {PublicMetadata} from './components/PublicMetadata';
import {DesignReview} from './components/DesignReview';
import {DiscoveryHelpPage as FaqPage,DiscoveryContactPage as ContactPage} from './pages/DiscoveryHelpPage';
import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/ToastContainer';
import { OpeningAnimation } from './components/OpeningAnimation';
import { Navbar } from './components/Navbar';
import { ExpeditionSkyline } from './components/ExpeditionScenery';
import { Footer } from './components/Footer';
const LinkShareModal=React.lazy(()=>import('./components/LinkShareModal').then(m=>({default:m.LinkShareModal})));
import { BottomNav } from './components/BottomNav';
import { PaperChat } from './components/PaperChat';
const WelcomeAuthModal=React.lazy(()=>import('./components/WelcomeAuthModal').then(m=>({default:m.WelcomeAuthModal})));
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineAlertBanner } from './components/OfflineAlertBanner';

import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { AuthPage } from './pages/AuthPage';
import {
  AboutPage,

  PrivacyPage,
  TermsPage,
} from './pages/ContentPages';

import { Deal, Coupon } from './types';
import { safeSessionStorage } from './utils/storage';
import { MainViewSkeleton } from './components/MainViewSkeleton';

const CouponModal = React.lazy(() => import('./components/CouponModal').then(module => ({ default: module.CouponModal })));
const BookingModal = React.lazy(() => import('./components/BookingModal').then(module => ({ default: module.BookingModal })));
const QrScannerModal = React.lazy(() => import('./components/QrScannerModal').then(module => ({ default: module.QrScannerModal })));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
const PartnerDashboard = React.lazy(() => import('./pages/PartnerDashboard').then(module => ({ default: module.PartnerDashboard })));
const FamilyPage = React.lazy(() => import('./pages/FamilyPage').then(module => ({ default: module.FamilyPage })));
const CategoriesPage = React.lazy(() => import('./pages/CategoriesPage').then(module => ({ default: module.CategoriesPage })));
import { FavoritesPage } from './pages/FavoritesPage';
const loadDealDetail = () => import('./pages/DealDetailPage');
const DealDetailPage = React.lazy(() => loadDealDetail().then(module => ({ default: module.DealDetailPage })));
const UserProfilePage = React.lazy(() => import('./pages/UserProfilePage').then(module => ({ default: module.UserProfilePage })));
import { ProfilePage } from './pages/ProfilePage';
import { BookingsPage } from './pages/BookingsPage';
import { RewardsPage } from './pages/RewardsPage';
const loadSearch = () => import('./pages/SearchPage');
const SearchPage = React.lazy(() => loadSearch().then(module => ({ default: module.SearchPage })));
const BookingConfirmPage = React.lazy(() => import('./pages/BookingConfirmPage').then(module => ({ default: module.BookingConfirmPage })));
const MembershipPage = React.lazy(() => import('./pages/MembershipPage').then(module => ({ default: module.MembershipPage })));
import { RequestsPage } from './pages/RequestsPage';
import { SettingsPage } from './pages/SettingsPage';

const MainAppContent: React.FC<{onReady?:()=>void;onFailure?:()=>void}> = ({onReady,onFailure}) => {
  const {
    user,
    isLoggedIn,
    businesses,selectedBusinessId,
    hasEnteredApp,
    activeView,
    setActiveView,
    logout,
    isAppInitializing,
    isViewLoading,
    isQrScannerOpen,
    isAdminAuthenticated,
    isPartnerAuthenticated,
    startupPhase,
    sessionRestore,
    showOpeningAnimation,
    dismissOpeningAnimation,
    claimCoupon,
    requireUserAuth,
    showLinksModal,
    setShowLinksModal,
    showWelcomeModal,
    setShowWelcomeModal,
  } = useApp();

  // Keep the currently painted customer page visible while a rare lazy route downloads.
  // Auth and privileged routes always follow the actual view, never the deferred view.
  const deferredView = React.useDeferredValue(activeView);
  const privilegedViews = ['auth','admin','partners'];
  const lazyViews = ['family','categories','deal-detail','search','booking-confirm','coupons','membership'];
  const renderedView = lazyViews.includes(activeView) && !privilegedViews.includes(deferredView) ? deferredView : activeView;
  const navigationPending = renderedView !== activeView;
  // Reset after the new route commits; never animate through the preceding page.
  React.useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});},[renderedView]);
  React.useEffect(() => {
    if (startupPhase !== 'app' || showOpeningAnimation || user.role === 'ADMIN' || user.role === 'PARTNER') return;
    const connection = (navigator as Navigator & {connection?: {saveData?:boolean;effectiveType?:string}}).connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return;
    const warm = () => { void loadSearch().catch(()=>{}); void loadDealDetail().catch(()=>{}); void import('./pages/CategoriesPage').catch(()=>{}); void import('./pages/MembershipPage').catch(()=>{}); };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, {timeout:2000});
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warm, 700);
    return () => window.clearTimeout(id);
  }, [startupPhase,showOpeningAnimation,user.role]);

  const scanner = isQrScannerOpen && (isAdminAuthenticated || isPartnerAuthenticated) && (
    <ErrorBoundary>
      <React.Suspense fallback={<div role="status" className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-white px-5 py-3 shadow-lg text-slate-900">Loading…</div>}>
        <QrScannerModal />
      </React.Suspense>
    </ErrorBoundary>
  );

  const [claimedCouponModalData, setClaimedCouponModalData] = useState<Coupon | null>(null);
  const [bookingModalDeal, setBookingModalDeal] = useState<Deal | null>(null);

  const handleClaimCoupon = (deal: Deal) => {
    requireUserAuth('Sign in to reserve this offer.', () => {
      void claimCoupon(deal).then(setClaimedCouponModalData).catch(error=>window.alert(error.message));
    });
  };

  const handleBookNow = (deal: Deal) => {
    requireUserAuth('Sign in or register to book your family activity tickets online.', () => {
      setBookingModalDeal(deal);
    });
  };

  // Signal readiness only once the verified destination is committed, not when React first mounts.
  React.useLayoutEffect(()=>{if(sessionRestore==='ready')onReady?.();else if(sessionRestore==='unavailable')onFailure?.()},[sessionRestore,onReady,onFailure]);
  if(sessionRestore!=='ready')return <div role="status" className="min-h-screen grid place-items-center bg-white"><img src="/spotera-mark.svg" width="88" height="88" alt="SpoteraDeals"/></div>;

  // Startup overlay takes precedence over the authentication page.
  if (startupPhase === 'intro' || showOpeningAnimation) {
    return <OpeningAnimation onPreviewClose={dismissOpeningAnimation} />;
  }

  // 1. AUTHENTICATION VIEW: Render full Auth Page when activeView is explicitly 'auth'
  if (activeView === 'auth' || (activeView === 'profile' && !isLoggedIn) || (activeView === 'admin' && !isAdminAuthenticated)) {
    return (
      <div id="spotera-auth-screen" className="min-h-screen w-full spotera-mesh-canvas flex flex-col justify-center items-center select-none relative">
        <AuthPage />
        <PaperChat />
        <ToastContainer />
      </div>
    );
  }

  // 2. SECURE ADMIN APPLICATION: If signed in as Admin, strictly render the Admin Dashboard
  if (user && user.role === 'ADMIN' && activeView !== 'home') {
    return (
      <div className="fn-admin-shell spotera-admin-app spotera-mesh-canvas min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans text-slate-900">
        <ErrorBoundary>
          <React.Suspense fallback={<MainViewSkeleton activeView="admin" />}>
            {activeView==='partners'?<PartnerDashboard preview/>:<AdminDashboard />}
          </React.Suspense>
        </ErrorBoundary>
        {scanner}
        <ToastContainer />
      </div>
    );
  }

  if(user.role==='PARTNER'&&isPartnerAuthenticated&&activeView!=='home'&&activeView!=='deal-detail'){
    return <div className="spotera-admin-shell min-h-screen"><ErrorBoundary><React.Suspense fallback={<MainViewSkeleton activeView="partners"/>}><PartnerDashboard/></React.Suspense></ErrorBoundary>{scanner}<ToastContainer/></div>;
  }
  // 3. MAIN CUSTOMER & GUEST APPLICATION: Always mounted & rendered smoothly
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans selection:bg-blue-600 selection:text-white transition-colors duration-300 relative spotera-mesh-canvas text-slate-900">
      {/* Offline Alert Sticky Banner */}
      <OfflineAlertBanner />

      {user.role === 'ADMIN' && <div className="spotera-preview-banner"><strong>Homepage preview</strong><button onClick={()=>setActiveView('admin')}>Back to admin</button><button onClick={logout}>Sign out</button></div>}
      {user.role==='PARTNER'&&<div className="spotera-preview-banner"><strong>Customer homepage</strong><button onClick={()=>setActiveView('partners')}>Back to business portal</button><button onClick={logout}>Sign out</button></div>}
      {/* Top Navbar */}
      <Navbar />

      {/* Main View Area */}
      <main data-paper-page={renderedView} aria-busy={navigationPending || isAppInitializing || isViewLoading} inert={navigationPending} className="flex-1 w-full max-w-full overflow-x-hidden pb-20 md:pb-8">
          {isAppInitializing || isViewLoading ? (
            <MainViewSkeleton activeView={renderedView} />
          ) : (
            <React.Suspense fallback={<MainViewSkeleton activeView={renderedView} />}>
              <ErrorBoundary key={renderedView}>
              {(renderedView === 'home' || renderedView === 'deals' || (![
                'explore', 'requests', 'family', 'categories', 'wishlist', 'deal-detail', 'business-detail',
                'profile', 'bookings', 'rewards', 'search', 'booking-confirm', 'coupons',
                'admin', 'partners', 'membership', 'auth', 'about', 'contact', 'faq',
                'privacy', 'terms', 'settings'
              ].includes(renderedView))) && (
                <HomePage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {renderedView === 'explore' && (
                <ExplorePage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {renderedView === 'requests' && <RequestsPage />}
              {renderedView === 'family' && (
                <FamilyPage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {renderedView === 'categories' && <CategoriesPage />}
              {renderedView === 'wishlist' && <FavoritesPage />}
              {renderedView==='business-detail'&&(
                selectedBusinessId&&businesses.some(b=>b.id===selectedBusinessId&&b.status==='approved')
                ?<BusinessProfile businessId={selectedBusinessId} onClose={()=>setActiveView('explore')}/>
                :<section className="mx-auto max-w-md text-center py-12 px-4">
                  <h1 className="text-2xl font-black"><LocaleText value="Venue unavailable"/></h1>
                  <button className="mt-4 min-h-[44px] rounded-full bg-sky-600 text-white px-6 font-bold" onClick={()=>setActiveView('explore')}><LocaleText value="Explore"/></button>
                </section>
              )}
              {renderedView === 'deal-detail' && (
                <DealDetailPage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {renderedView === 'profile' && <ProfilePage />}
              {renderedView === 'settings' && <SettingsPage />}
              {renderedView === 'bookings' && <BookingsPage />}
              {renderedView === 'rewards' && <RewardsPage />}
              {renderedView === 'search' && <SearchPage />}
              {renderedView === 'booking-confirm' && <BookingConfirmPage />}
              {renderedView === 'coupons' && (
                <UserProfilePage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {renderedView === 'admin' && <AdminDashboard />}
              {renderedView === 'partners' && <PartnerDashboard />}
              {renderedView === 'membership' && <MembershipPage />}
              {renderedView === 'about' && <AboutPage />}
              {renderedView === 'contact' && <ContactPage />}
              {renderedView === 'faq' && <FaqPage />}
              {renderedView === 'privacy' && <PrivacyPage />}
              {renderedView === 'terms' && <TermsPage />}
              </ErrorBoundary>
            </React.Suspense>
          )}
      </main>

      <ErrorBoundary>
        <React.Suspense fallback={<div role="status" className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-white px-5 py-3 shadow-lg text-slate-900">Loading…</div>}>
          {claimedCouponModalData && (
            <CouponModal
              coupon={claimedCouponModalData}
              onClose={() => setClaimedCouponModalData(null)}
            />
          )}
          {bookingModalDeal && (
            <BookingModal
              deal={bookingModalDeal}
              onClose={() => setBookingModalDeal(null)}
            />
          )}
        </React.Suspense>
      </ErrorBoundary>

      {/* Access Links Modal for Users & Admin */}
      <ErrorBoundary><React.Suspense fallback={null}>
      {showLinksModal && <LinkShareModal onClose={() => setShowLinksModal(false)} />}

      {/* Initial Onboarding & Auth Modal (Login / Sign Up) */}
      {showWelcomeModal&&<WelcomeAuthModal
        isOpen={showWelcomeModal}
        onClose={() => {
          safeSessionStorage.setItem('spotera_welcome_modal_seen', 'true');
          setShowWelcomeModal(false);
        }}
      />}
      </React.Suspense></ErrorBoundary>

      <PaperChat />

      {/* Global QR Code Scanner Modal */}
      {scanner}

      {/* Global Toast Notifications Container */}
      <ToastContainer />

      {/* Shared footer remains accessible on every screen. */}
      <Footer />

      {/* Mobile Floating Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
};

export default function App({onReady,onFailure}:{onReady?:()=>void;onFailure?:()=>void}={}) {
  return (
    <AppProvider>
      <ToastProvider>
        <DesignReview/><PublicMetadata/>
        <MainAppContent onReady={onReady} onFailure={onFailure}/>
      </ToastProvider>
    </AppProvider>
  );
}
