import { translate } from './translate';
import type { TranslationKey } from './translations';
import type { AppLanguage, TranslationParams } from './types';

/**
 * Process-wide "current UI language" for non-React modules (services, error
 * mappers, notification schedulers). Each app's LanguageProvider keeps this in
 * step with the user's selection so service messages match the visible UI.
 */
let activeLanguage: AppLanguage = 'hi';

export function setActiveLanguage(language: AppLanguage): void {
  activeLanguage = language === 'en' ? 'en' : 'hi';
}

export function getActiveLanguage(): AppLanguage {
  return activeLanguage;
}

/** Translate a key using the currently active UI language. */
export function translateActive(key: TranslationKey, params?: TranslationParams): string {
  return translate(activeLanguage, key, params);
}

/** Normalize any stored/remote value into a supported language code (default Hindi). */
export function normalizeLanguage(value: unknown): AppLanguage {
  return value === 'en' ? 'en' : 'hi';
}
