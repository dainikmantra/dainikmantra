import React, { createContext, useCallback, useContext, useMemo } from 'react';
import {
  setActiveLanguage,
  translate,
  type AppLanguage,
  type TranslationKey,
  type TranslationParams,
} from '@dainikmantra/shared';
import { useMobileState } from '../context/MobileStateContext';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { language, setLanguage } = useMobileState();
  // Keep non-React services (errors, sync notices, reminders) in the selected language.
  setActiveLanguage(language);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(language, key, params),
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguageContext(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within LanguageProvider');
  }
  return ctx;
}
