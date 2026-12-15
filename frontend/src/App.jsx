import React, { useState, lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RealtimeProvider, useRealtime } from './context/RealtimeContext';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ui/ErrorBoundary';

import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import LoadingIntro from './components/LoadingIntro';
import FirstVisitLanguageModal from './components/FirstVisitLanguageModal';
import PwaInstallBanner from './components/PwaInstallBanner';

// Route-level code splitting for faster 3G/4G loading
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ScanPage = lazy(() => import('./pages/ScanPage'));
const ResultPage = lazy(() => import('./pages/ResultPage'));
const PassportPage = lazy(() => import('./pages/PassportPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const ReviewerQueuePage = lazy(() => import('./pages/ReviewerQueuePage'));
const OrangeBookPage = lazy(() => import('./pages/OrangeBookPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));

function RouteLoader() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-4" aria-busy="true">
      <div className="h-8 w-48 bg-chalk rounded-xl animate-pulse" />
      <div className="h-44 w-full bg-chalk rounded-3xl animate-pulse" />
    </div>
  );
}

function RealtimeToastBanner() {
  const { toastEvent, dismissToast } = useRealtime();
  if (!toastEvent) return null;

  const isSuitable = toastEvent.verdict === 'suitable' || toastEvent.verdict === 'healthy_looking';
  const isQuestionable = toastEvent.verdict === 'questionable' || toastEvent.verdict === 'warning_signs';

  return (
    <div
      className="fixed top-20 right-4 z-50 max-w-sm w-full p-1 pointer-events-auto"
      role="status"
      aria-live="polite"
    >
      <div className="bg-surface rounded-2xl p-3 shadow-paper-lg border border-ink/15 flex items-start space-x-3 text-xs">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold flex-shrink-0 ${
            isSuitable
              ? 'bg-verdict-goodBg text-verdict-good'
              : isQuestionable
              ? 'bg-verdict-checkBg text-verdict-check'
              : 'bg-verdict-rejectBg text-verdict-reject'
          }`}
        >
          {isSuitable ? '✓' : isQuestionable ? '?' : '✕'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-1.5 mb-0.5">
            <span className="w-2 h-2 rounded-full bg-leaf" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
              Demo Telemetry Event
            </span>
          </div>
          <div className="font-bold text-ink truncate">
            {toastEvent.nursery_name} ({toastEvent.taluka})
          </div>
          <div className="text-[11px] text-muted truncate">
            {toastEvent.variety} • <span className="font-semibold text-ink">{toastEvent.primary_condition}</span> ({toastEvent.confidence}%)
          </div>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="min-w-[36px] min-h-[36px] text-muted hover:text-ink text-base font-bold flex items-center justify-center rounded-lg"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function MainAppShell() {
  const { isAuthenticated } = useAuth();
  const { hasChosenLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [showIntro, setShowIntro] = useState(() => {
    return !sessionStorage.getItem('santrascan_intro_seen');
  });

  const handleIntroComplete = () => {
    sessionStorage.setItem('santrascan_intro_seen', 'true');
    setShowIntro(false);
  };

  if (showIntro) {
    return <LoadingIntro onComplete={handleIntroComplete} />;
  }

  const isPublicPassportView =
    location.pathname.startsWith('/passport/') ||
    location.pathname.startsWith('/verify/') ||
    location.pathname === '/privacy';

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col selection:bg-orange/20 selection:text-ink">
      <FirstVisitLanguageModal isOpen={!hasChosenLanguage && !isPublicPassportView} />

      {!isAuthenticated && !isPublicPassportView ? (
        <Suspense fallback={<RouteLoader />}>
          <LoginPage onLoginSuccess={() => {}} />
        </Suspense>
      ) : (
        <>
          <Navbar />
          <RealtimeToastBanner />

          <main className="flex-1">
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/scan" element={<ScanPage />} />
                <Route path="/scans/:id" element={<ResultPage />} />
                <Route path="/passport/:passport_uid" element={<PassportPage />} />
                <Route path="/verify/:passport_uid" element={<PassportPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/reviews" element={<ReviewerQueuePage />} />
                <Route path="/orange-book" element={<OrangeBookPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/login" element={<LoginPage onLoginSuccess={() => navigate('/')} />} />
                <Route path="*" element={<Dashboard />} />
              </Routes>
            </Suspense>
          </main>

          <BottomNav />
          <PwaInstallBanner />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <RealtimeProvider>
            <LanguageProvider>
              <Router>
                <MainAppShell />
              </Router>
            </LanguageProvider>
          </RealtimeProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
