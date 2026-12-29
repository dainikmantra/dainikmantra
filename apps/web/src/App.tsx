import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { FEATURES, type TranslationKey } from '@dainikmantra/shared';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppStateProvider } from './context/AppStateContext';
import { ContentProvider, useDevotionalContent } from './context/ContentContext';
import { LanguageProvider, useTranslation } from './i18n';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Route-level code splitting: only the home page ships in the initial bundle.
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const DeitiesPage = lazy(() => import('./pages/DeitiesPage').then((m) => ({ default: m.DeitiesPage })));
const DeityDetailsPage = lazy(() =>
  import('./pages/DeityDetailsPage').then((m) => ({ default: m.DeityDetailsPage }))
);
const InfoPage = lazy(() => import('./pages/InfoPage').then((m) => ({ default: m.InfoPage })));
const SubscriptionPage = lazy(() =>
  import('./pages/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage }))
);
const JaapCounterPage = lazy(() =>
  import('./pages/JaapCounterPage').then((m) => ({ default: m.JaapCounterPage }))
);
const MantraDetailsPage = lazy(() =>
  import('./pages/MantraDetailsPage').then((m) => ({ default: m.MantraDetailsPage }))
);
const MantraLibraryPage = lazy(() =>
  import('./pages/MantraLibraryPage').then((m) => ({ default: m.MantraLibraryPage }))
);
const MusicPage = lazy(() => import('./pages/MusicPage').then((m) => ({ default: m.MusicPage })));
const PoojaPage = lazy(() => import('./pages/PoojaPage').then((m) => ({ default: m.PoojaPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const RashifalPage = lazy(() => import('./pages/RashifalPage').then((m) => ({ default: m.RashifalPage })));
const PanchangPage = lazy(() => import('./pages/PanchangPage').then((m) => ({ default: m.PanchangPage })));
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const ROUTE_TITLE_KEYS: Record<string, TranslationKey> = {
  pooja: 'navPooja',
  deities: 'navDeities',
  mantras: 'navMantras',
  jaap: 'navJaap',
  rashifal: 'navRashifal',
  music: 'navMusic',
  auth: 'navLoginRegister',
  'reset-password': 'navLoginRegister',
  settings: 'navSettings',
  profile: 'navProfile',
  about: 'aboutBadge',
  contact: 'contactTitle',
  privacy: 'privacyTitle',
  terms: 'termsTitle',
  'delete-account': 'deleteAccountTitle',
};

/** Keeps document.title in the selected language for every route (tabs, history, SEO). */
function DocumentTitle() {
  const { pathname } = useLocation();
  const { language, t } = useTranslation();
  useEffect(() => {
    const section = pathname.split('/')[1] ?? '';
    const brand = t('brandName');
    const key = ROUTE_TITLE_KEYS[section];
    document.title = key
      ? `${t(key)} | ${brand}`
      : `${brand} — ${language === 'en' ? t('brandTaglineEnglish') : t('brandTagline')}`;
  }, [pathname, language, t]);
  return null;
}

function PageFallback() {
  const { t } = useTranslation();
  return (
    <div className="page-section" role="status" aria-live="polite">
      <div className="container">{t('pageLoading')}</div>
    </div>
  );
}

/** Unknown deity slugs show a real not-found page instead of silently rendering another deity. */
function DeityRoute() {
  const { slug } = useParams<{ slug: string }>();
  const { getDeityBySlug, isLoading } = useDevotionalContent();
  if (slug && getDeityBySlug(slug)) return <DeityDetailsPage />;
  return isLoading ? <PageFallback /> : <NotFoundPage />;
}

function MantraRoute() {
  const { slug } = useParams<{ slug: string }>();
  const { getMantraBySlug, isLoading } = useDevotionalContent();
  if (slug && getMantraBySlug(slug)) return <MantraDetailsPage />;
  return isLoading ? <PageFallback /> : <NotFoundPage />;
}

export function App() {
  return (
    <ContentProvider>
      <AppStateProvider>
        <LanguageProvider>
          <BrowserRouter>
            <DocumentTitle />
            <Layout>
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/pooja" element={<PoojaPage />} />
                  <Route path="/pooja/:dayKey" element={<PoojaPage />} />
                  <Route path="/pooja/:dayKey/:deitySlug" element={<PoojaPage />} />
                  <Route path="/deities" element={<DeitiesPage />} />
                  <Route path="/deities/:slug" element={<DeityRoute />} />
                  <Route path="/mantras" element={<MantraLibraryPage />} />
                  <Route path="/mantras/:slug" element={<MantraRoute />} />
                  <Route path="/jaap" element={<JaapCounterPage />} />
                  <Route path="/jaap/:mantraSlug" element={<JaapCounterPage />} />
                  {FEATURES.rashifal && (
                    <>
                      <Route path="/panchang" element={<PanchangPage />} />
                      <Route path="/rashifal" element={<RashifalPage />} />
                      <Route path="/rashifal/:sign" element={<RashifalPage />} />
                    </>
                  )}
                  <Route path="/music" element={<MusicPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/subscription"
                    element={
                      <ProtectedRoute>
                        <SubscriptionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/about" element={<InfoPage page="about" />} />
                  <Route path="/contact" element={<InfoPage page="contact" />} />
                  <Route path="/privacy" element={<InfoPage page="privacy" />} />
                  <Route path="/terms" element={<InfoPage page="terms" />} />
                  <Route path="/delete-account" element={<InfoPage page="delete-account" />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </Layout>
          </BrowserRouter>
        </LanguageProvider>
      </AppStateProvider>
    </ContentProvider>
  );
}

export default App;
