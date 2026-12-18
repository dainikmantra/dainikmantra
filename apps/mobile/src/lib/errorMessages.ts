/**
 * Translates raw Supabase, PostgREST, Auth, and network error messages into
 * calm, user-friendly Hindi messages so technical internals never reach users.
 */
export function humanizeBackendError(err: unknown, fallbackHindi = 'सेवा से जुड़ने में अस्थायी समस्या हुई।'): string {
  const raw =
    typeof err === 'string'
      ? err
      : err instanceof Error
        ? err.message
        : '';
  const lower = raw.toLowerCase();

  if (!lower) return fallbackHindi;

  if (
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('fetch') ||
    lower.includes('network') ||
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('offline')
  ) {
    return 'इंटरनेट कनेक्शन उपलब्ध नहीं या धीमा है। स्थानीय व सहेजी गई सामग्री सक्रिय है।';
  }

  if (
    lower.includes('jwt expired') ||
    lower.includes('invalid jwt') ||
    lower.includes('session not found') ||
    lower.includes('refresh_token') ||
    lower.includes('pgrst301')
  ) {
    return 'आपका लॉगिन सत्र समाप्त हो गया है। कृपया पुनः लॉगिन करें।';
  }

  if (lower.includes('otp_expired') || lower.includes('expired') || lower.includes('token has expired')) {
    return 'यह ईमेल सत्यापन या रीसेट लिंक समाप्त हो चुका है। कृपया ऐप से नया लिंक मँगवाएँ या सीधे लॉगिन करें।';
  }

  if (lower.includes('pkce') || lower.includes('code verifier') || lower.includes('both auth code and code verifier')) {
    return 'सत्यापन लिंक किसी दूसरे डिवाइस/ब्राउज़र सत्र से खुला प्रतीत होता है। यदि आपका ईमेल सत्यापित हो चुका है, तो सीधे ईमेल व पासवर्ड से लॉगिन करें।';
  }

  if (lower.includes('invalid login credentials')) {
    return 'ईमेल या पासवर्ड सही नहीं है। कृपया पुनः जांचें।';
  }

  if (lower.includes('email not confirmed')) {
    return 'कृपया पहले अपने ईमेल पर भेजे गए सत्यापन लिंक पर क्लिक करें।';
  }

  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'यह ईमेल पहले से पंजीकृत है। कृपया लॉगिन करें।';
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'सुरक्षा सीमा के कारण कृपया कुछ क्षण रुककर पुनः प्रयास करें।';
  }

  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'इस कार्य के लिए मान्य लॉगिन सत्र आवश्यक है। कृपया लॉगिन करें।';
  }

  return fallbackHindi;
}
