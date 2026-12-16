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
import { LinkShareModal } from './components/LinkShareModal';
import { BottomNav } from './components/BottomNav';
import { PaperChat } from './components/PaperChat';
import { WelcomeAuthModal } from './components/WelcomeAuthModal';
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
const FavoritesPage = React.lazy(() => import('./pages/FavoritesPage').then(module => ({ default: module.FavoritesPage })));
const DealDetailPage = React.lazy(() => import('./pages/DealDetailPage').then(module => ({ default: module.DealDetailPage })));
const UserProfilePage = React.lazy(() => import('./pages/UserProfilePage').then(module => ({ default: module.UserProfilePage })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(module => ({ default: module.ProfilePage })));
const BookingsPage = React.lazy(() => import('./pages/BookingsPage').then(module => ({ default: module.BookingsPage })));
const RewardsPage = React.lazy(() => import('./pages/RewardsPage').then(module => ({ default: module.RewardsPage })));
const SearchPage = React.lazy(() => import('./pages/SearchPage').then(module => ({ default: module.SearchPage })));
const BookingConfirmPage = React.lazy(() => import('./pages/BookingConfirmPage').then(module => ({ default: module.BookingConfirmPage })));
const MembershipPage = React.lazy(() => import('./pages/MembershipPage').then(module => ({ default: module.MembershipPage })));
const RequestsPage = React.lazy(() => import('./pages/RequestsPage').then(module => ({ default: module.RequestsPage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then(module => ({ default: module.SettingsPage })));

const MainAppContent: React.FC = () => {
  const {
    user,
    isLoggedIn,
    hasEnteredApp,
    activeView,
    isAppInitializing,
    isViewLoading,
    isQrScannerOpen,
    isAdminAuthenticated,
    isPartnerAuthenticated,
    startupPhase,
    showOpeningAnimation,
    dismissOpeningAnimation,
    claimCoupon,
    requireUserAuth,
    showLinksModal,
    setShowLinksModal,
    showWelcomeModal,
    setShowWelcomeModal,
  } = useApp();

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

  // Startup overlay takes precedence over the authentication page.
  if (startupPhase === 'intro' || showOpeningAnimation) {
    return <OpeningAnimation onPreviewClose={dismissOpeningAnimation} />;
  }

  // 1. AUTHENTICATION VIEW: Render full Auth Page when activeView is explicitly 'auth'
  if (activeView === 'auth') {
    return (
      <div id="spotera-auth-screen" className="min-h-screen w-full spotera-mesh-canvas flex flex-col justify-center items-center select-none relative">
        <AuthPage />
        <PaperChat />
        <ToastContainer />
      </div>
    );
  }

  // 2. SECURE ADMIN APPLICATION: If signed in as Admin, strictly render the Admin Dashboard
  if (user && user.role === 'ADMIN') {
    return (
      <div className="fn-admin-shell spotera-admin-app spotera-mesh-canvas min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans text-slate-900">
        <ErrorBoundary>
          <React.Suspense fallback={<MainViewSkeleton activeView="admin" />}>
            <AdminDashboard />
          </React.Suspense>
        </ErrorBoundary>
        {scanner}
        <ToastContainer />
      </div>
    );
  }

  // 3. MAIN CUSTOMER & GUEST APPLICATION: Always mounted & rendered smoothly
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans selection:bg-blue-600 selection:text-white transition-colors duration-300 relative spotera-mesh-canvas text-slate-900">
      {/* Offline Alert Sticky Banner */}
      <OfflineAlertBanner />

      {/* Top Navbar */}
      <Navbar />

      {/* Main View Area */}
      <ErrorBoundary key={activeView}>
        <main data-paper-page={activeView} className="flex-1 w-full max-w-full overflow-x-hidden pb-20 md:pb-8">
          {isAppInitializing || isViewLoading ? (
            <MainViewSkeleton activeView={activeView} />
          ) : (
            <React.Suspense fallback={<MainViewSkeleton activeView={activeView} />}>
              {(activeView === 'home' || activeView === 'deals' || (![
                'explore', 'requests', 'family', 'categories', 'wishlist', 'deal-detail',
                'profile', 'bookings', 'rewards', 'search', 'booking-confirm', 'coupons',
                'admin', 'partners', 'membership', 'auth', 'about', 'contact', 'faq',
                'privacy', 'terms', 'settings'
              ].includes(activeView))) && (
                <HomePage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {activeView === 'explore' && (
                <ExplorePage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {activeView === 'requests' && <RequestsPage />}
              {activeView === 'family' && (
                <FamilyPage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {activeView === 'categories' && <CategoriesPage />}
              {activeView === 'wishlist' && <FavoritesPage />}
              {activeView === 'deal-detail' && (
                <DealDetailPage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {activeView === 'profile' && <ProfilePage />}
              {activeView === 'settings' && <SettingsPage />}
              {activeView === 'bookings' && <BookingsPage />}
              {activeView === 'rewards' && <RewardsPage />}
              {activeView === 'search' && <SearchPage />}
              {activeView === 'booking-confirm' && <BookingConfirmPage />}
              {activeView === 'coupons' && (
                <UserProfilePage onClaimCoupon={handleClaimCoupon} onBookNow={handleBookNow} />
              )}
              {activeView === 'admin' && <AdminDashboard />}
              {activeView === 'partners' && <PartnerDashboard />}
              {activeView === 'membership' && <MembershipPage />}
              {activeView === 'about' && <AboutPage />}
              {activeView === 'contact' && <ContactPage />}
              {activeView === 'faq' && <FaqPage />}
              {activeView === 'privacy' && <PrivacyPage />}
              {activeView === 'terms' && <TermsPage />}
            </React.Suspense>
          )}
        </main>

      </ErrorBoundary>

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
      {showLinksModal && <LinkShareModal onClose={() => setShowLinksModal(false)} />}

      {/* Initial Onboarding & Auth Modal (Login / Sign Up) */}
      <WelcomeAuthModal
        isOpen={showWelcomeModal}
        onClose={() => {
          safeSessionStorage.setItem('spotera_welcome_modal_seen', 'true');
          setShowWelcomeModal(false);
        }}
      />

      {/* WhatsApp Floating Contact Button */}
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

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <DesignReview/><PublicMetadata/>
        <MainAppContent />
      </ToastProvider>
    </AppProvider>
  );
}
