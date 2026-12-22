export const MIN_NEW_PASSWORD_LENGTH = 8;

/**
 * Neutralizes PostgREST filter syntax delimiters from user search inputs
 * before interpolation into `.or(...)` / `.ilike(...)` clauses (CWE-943).
 */
export function sanitizePostgrestSearch(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[%_,().:"'\\;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

/**
 * Validates post-authentication redirect paths to prevent open redirects (CWE-601)
 * and `/auth` redirect loops. Accepts only same-site single-slash paths.
 */
export function sanitizeNextPath(
  rawNext?: string | null,
  fallback = '/profile'
): string {
  const trimmed = (rawNext ?? '').trim();
  if (!trimmed || !trimmed.startsWith('/') || /^\/[/\\]/.test(trimmed)) {
    return fallback;
  }
  if (/[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, 'https://dainikmantra.local');
    if (parsed.origin !== 'https://dainikmantra.local') {
      return fallback;
    }
    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (!normalized.startsWith('/') || normalized === '/auth' || normalized.startsWith('/auth?')) {
      return fallback;
    }
    return normalized;
  } catch {
    return fallback;
  }
}

/**
 * Strips path separators and traversal segments from download filenames (CWE-22).
 */
export function sanitizeDownloadFilename(
  rawName?: string | null,
  fallback = 'audio.wav'
): string {
  const cleanFallback = fallback.replace(/[^a-zA-Z0-9._-]/g, '_') || 'audio.wav';
  if (!rawName) return cleanFallback;
  const segments = rawName.trim().split(/[\\/]+/);
  const lastSegment = (segments[segments.length - 1] ?? '').replace(/\.{2,}/g, '.');
  const safe = lastSegment.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '');
  if (!safe || safe === '.' || safe === '..') {
    return cleanFallback;
  }
  return safe.slice(0, 120);
}
