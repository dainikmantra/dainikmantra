import { translateActive, getActiveLanguage } from '@dainikmantra/shared';
import type { AppLanguage } from '@dainikmantra/shared';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { humanizeBackendError } from '../lib/errorMessages';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface AuthResult<T = void> {
  ok: boolean;
  data?: T;
  message: string;
  smsProviderUnconfigured?: boolean;
  cooldownSeconds?: number;
}

/**
 * Strips whitespace/punctuation and normalizes `+91XXXXXXXXXX` or `0XXXXXXXXXX`
 * inputs into a clean 10-digit string for Indian mobile numbers.
 */
export function sanitizeIndianPhoneDigits(input: string): string {
  const digitsOnly = input.replace(/\D/g, '');
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return digitsOnly.slice(2);
  }
  if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    return digitsOnly.slice(1);
  }
  return digitsOnly.slice(0, 10);
}

export function isValidIndianMobile(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}

export function formatIndianE164(digits: string): string {
  return `+91${sanitizeIndianPhoneDigits(digits)}`;
}

export function maskIndianPhone(phoneOrDigits?: string | null): string {
  if (!phoneOrDigits) return '';
  const digits = sanitizeIndianPhoneDigits(phoneOrDigits);
  if (digits.length !== 10) return phoneOrDigits;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

function isSmsConfigError(rawMessage: string): boolean {
  const lower = rawMessage.toLowerCase();
  return (
    lower.includes('sms') ||
    lower.includes('phone provider') ||
    lower.includes('unsupported phone provider') ||
    lower.includes('twilio') ||
    lower.includes('phone signups are disabled') ||
    lower.includes('phone logins are disabled')
  );
}

export async function sendPhoneOtp(
  rawDigits: string,
  language: AppLanguage = getActiveLanguage()
): Promise<AuthResult<{ e164: string }>> {
  const isEn = language === 'en';
  const digits = sanitizeIndianPhoneDigits(rawDigits);
  if (!isValidIndianMobile(digits)) {
    return {
      ok: false,
      message: isEn
        ? 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).'
        : 'कृपया 10 अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें (6-9 से शुरू)।',
    };
  }

  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: isEn
        ? 'Backend authentication is not configured yet.'
        : 'बैकएंड प्रमाणीकरण कॉन्फ़िगर नहीं है।',
    };
  }

  const e164 = formatIndianE164(digits);
  const { error } = await supabase.auth.signInWithOtp({
    phone: e164,
  });

  if (error) {
    const providerBlocked = isSmsConfigError(error.message);
    return {
      ok: false,
      smsProviderUnconfigured: providerBlocked,
      message: providerBlocked
        ? isEn
          ? 'Live SMS provider is not configured yet. Configure Supabase Test Phone Numbers or use the Development Simulation panel.'
          : 'लाइव SMS प्रदाता अभी कॉन्फ़िगर नहीं है। QA के लिए Supabase Dashboard में Test Phone Numbers सेट करें या डेवलपमेंट सिमुलेशन मोड का उपयोग करें।'
        : humanizeBackendError(
            error.message,
            isEn ? 'Could not send OTP. Please try again.' : 'OTP भेजने में समस्या हुई। कृपया पुनः प्रयास करें।',
            language
          ),
    };
  }

  return {
    ok: true,
    data: { e164 },
    cooldownSeconds: 60,
    message: isEn
      ? `A 6-digit OTP has been sent to ${maskIndianPhone(digits)}.`
      : `${maskIndianPhone(digits)} पर 6-अंकीय OTP भेजा गया है।`,
  };
}

export async function verifyPhoneOtp(payload: {
  digits: string;
  token: string;
  fullName?: string;
  language?: AppLanguage;
}): Promise<AuthResult<{ user: User; session: Session }>> {
  const language = payload.language ?? getActiveLanguage();
  const isEn = language === 'en';
  const digits = sanitizeIndianPhoneDigits(payload.digits);
  const cleanOtp = payload.token.replace(/\D/g, '');

  if (!isValidIndianMobile(digits)) {
    return {
      ok: false,
      message: isEn
        ? 'Please enter a valid 10-digit mobile number.'
        : 'कृपया मान्य 10-अंकीय मोबाइल नंबर दर्ज करें।',
    };
  }
  if (cleanOtp.length !== 6) {
    return {
      ok: false,
      message: isEn ? 'Please enter the complete 6-digit OTP.' : 'कृपया 6 अंकों का पूरा OTP दर्ज करें।',
    };
  }
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: isEn
        ? 'Backend authentication is not configured yet.'
        : 'बैकएंड प्रमाणीकरण कॉन्फ़िगर नहीं है।',
    };
  }

  const e164 = formatIndianE164(digits);
  const { data, error } = await supabase.auth.verifyOtp({
    phone: e164,
    token: cleanOtp,
    type: 'sms',
  });

  if (error || !data.user || !data.session) {
    return {
      ok: false,
      message: error
        ? humanizeBackendError(
            error.message,
            isEn ? 'Could not verify OTP. Please check and retry.' : 'OTP सत्यापन पूरा नहीं हो सका। कृपया पुनः जांचें।',
            language
          )
        : isEn
          ? 'Could not complete OTP verification.'
          : 'OTP सत्यापन पूरा नहीं हो सका।',
    };
  }

  const trimmedName = payload.fullName?.trim();
  if (trimmedName && trimmedName.length >= 2) {
    await supabase.auth.updateUser({ data: { full_name: trimmedName } }).catch(() => {});
  }

  return {
    ok: true,
    data: { user: data.user, session: data.session },
    message: isEn ? 'Mobile verification successful. Namaste!' : 'मोबाइल सत्यापन सफल हुआ। नमस्ते!',
  };
}

export async function logoutUser(): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, message: translateActive('logoutLocalSession') };
  }
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, message: humanizeBackendError(error.message) };
  return { ok: true, message: translateActive('logoutSuccess') };
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function subscribeAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}
