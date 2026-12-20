import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppStateProvider } from './context/AppStateContext';
import { ContentProvider } from './context/ContentContext';
import { LanguageProvider } from './i18n';
import { AuthPage } from './pages/AuthPage';
import { DeitiesPage } from './pages/DeitiesPage';
import { DeityDetailsPage } from './pages/DeityDetailsPage';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { JaapCounterPage } from './pages/JaapCounterPage';
import { MantraDetailsPage } from './pages/MantraDetailsPage';
import { MantraLibraryPage } from './pages/MantraLibraryPage';
import { MusicPage } from './pages/MusicPage';
import { PoojaPage } from './pages/PoojaPage';
import { ProfilePage } from './pages/ProfilePage';
import { RashifalPage } from './pages/RashifalPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <ContentProvider>
      <AppStateProvider>
        <LanguageProvider>
          <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/pooja" element={<PoojaPage />} />
              <Route path="/pooja/:dayKey" element={<PoojaPage />} />
              <Route path="/pooja/:dayKey/:deitySlug" element={<PoojaPage />} />
              <Route path="/deities" element={<DeitiesPage />} />
              <Route path="/deities/:slug" element={<DeityDetailsPage />} />
              <Route path="/mantras" element={<MantraLibraryPage />} />
              <Route path="/mantras/:slug" element={<MantraDetailsPage />} />
              <Route path="/jaap" element={<JaapCounterPage />} />
              <Route path="/jaap/:mantraSlug" element={<JaapCounterPage />} />
              <Route path="/rashifal" element={<RashifalPage />} />
              <Route path="/rashifal/:sign" element={<RashifalPage />} />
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
              <Route path="/about" element={<InfoPage page="about" />} />
              <Route path="/contact" element={<InfoPage page="contact" />} />
              <Route path="/privacy" element={<InfoPage page="privacy" />} />
              <Route path="/terms" element={<InfoPage page="terms" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
          </BrowserRouter>
        </LanguageProvider>
      </AppStateProvider>
    </ContentProvider>
  );
}

export default App;
