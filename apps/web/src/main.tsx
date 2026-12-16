import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { configureMediaResolver } from '@dainikmantra/shared';
import App from './App';
import './styles/theme.css';

configureMediaResolver({
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  webOriginUrl: import.meta.env.VITE_ASSET_BASE_URL,
  useSupabaseStorageForAssets: import.meta.env.VITE_USE_SUPABASE_STORAGE === 'true',
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Non-blocking: caching service worker is progressive enhancement
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
