import { translations, type TranslationKey } from './translations';
import type { AppLanguage, TranslationParams } from './types';

/**
 * Type-safe centralized translator with interpolation (`{{key}}`) and safe fallback.
 * Never returns raw dotted keys; falls back gracefully to Hindi (`hi`) if needed.
 */
export function translate(
  language: AppLanguage,
  key: TranslationKey,
  params?: TranslationParams
): string {
  const dict = translations[language] ?? translations.hi;
  const template = dict[key] ?? translations.hi[key] ?? '';
  if (!params) return template;

  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, token: string) => {
    const val = params[token];
    return val !== undefined && val !== null ? String(val) : '';
  });
}
