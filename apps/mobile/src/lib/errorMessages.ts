import { getActiveLanguage } from '@dainikmantra/shared';
import type { AppLanguage } from '@dainikmantra/shared';

/**
 * Translates raw Supabase, PostgREST, Phone Auth, and payment errors into
 * calm, user-friendly messages in the selected language so technical internals
 * never reach users.
 */
export function humanizeBackendError(
  err: unknown,
  fallbackMessage?: string,
  language: AppLanguage = getActiveLanguage()
): string {
  const isEn = language === 'en';
  const defaultFallback =
    fallbackMessage ??
    (isEn
      ? 'Temporary issue connecting to service. Please try again.'
      : 'सेवा से जुड़ने में अस्थायी समस्या हुई। कृपया पुनः प्रयास करें।');

  const raw =
    typeof err === 'string'
      ? err
      : err instanceof Error
        ? err.message
        : '';
  const lower = raw.toLowerCase();

  if (!lower) return defaultFallback;

  if (
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('fetch') ||
    lower.includes('network') ||
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('offline')
  ) {
    return isEn
      ? 'Internet connection is unavailable or slow. Local and saved devotional content remains active.'
      : 'इंटरनेट कनेक्शन उपलब्ध नहीं या धीमा है। स्थानीय व सहेजी गई सामग्री सक्रिय है।';
  }

  if (
    lower.includes('jwt expired') ||
    lower.includes('invalid jwt') ||
    lower.includes('session not found') ||
    lower.includes('refresh_token') ||
    lower.includes('pgrst301')
  ) {
    return isEn
      ? 'Your session has expired. Please sign in again with your mobile number and OTP.'
      : 'आपका लॉगिन सत्र समाप्त हो गया है। कृपया मोबाइल नंबर व OTP से पुनः लॉगिन करें।';
  }

  if (lower.includes('otp_expired') || lower.includes('token has expired') || lower.includes('expired')) {
    return isEn
      ? 'This OTP has expired. Please tap "Resend OTP".'
      : 'यह OTP समाप्त हो चुका है। कृपया "पुनः OTP भेजें" पर टैप करें।';
  }

  if (
    lower.includes('invalid otp') ||
    lower.includes('token is invalid') ||
    lower.includes('invalid token') ||
    (lower.includes('otp') && lower.includes('invalid'))
  ) {
    return isEn
      ? 'The 6-digit OTP entered is incorrect. Please check and try again.'
      : 'दर्ज किया गया 6-अंकीय OTP सही नहीं है। कृपया पुनः जांचें।';
  }

  if (
    lower.includes('sms') ||
    lower.includes('phone provider') ||
    lower.includes('unsupported phone provider') ||
    lower.includes('twilio') ||
    lower.includes('phone signups are disabled') ||
    lower.includes('phone logins are disabled')
  ) {
    return isEn
      ? 'Live SMS provider is not configured yet. Please use Supabase Test Phone Numbers or the Development Simulation panel.'
      : 'लाइव SMS प्रदाता अभी कॉन्फ़िगर नहीं है। टेस्टिंग के लिए Supabase Test Phone Numbers या डेवलपमेंट सिमुलेशन मोड का उपयोग करें।';
  }

  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('over_sms_send_rate_limit')) {
    return isEn
      ? 'For security rate limiting, please wait 60 seconds and try again.'
      : 'सुरक्षा सीमा के कारण कृपया 60 सेकंड प्रतीक्षा करके पुनः प्रयास करें।';
  }

  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return isEn
      ? 'A valid login session is required for this action. Please sign in again.'
      : 'इस कार्य के लिए मान्य लॉगिन सत्र आवश्यक है। कृपया पुनः लॉगिन करें।';
  }

  return defaultFallback;
}
