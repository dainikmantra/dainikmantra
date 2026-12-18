import type { AuthChangeEvent, EmailOtpType, Session, User } from '@supabase/supabase-js';
import { humanizeBackendError } from '../lib/errorMessages';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface AuthResult<T = void> {
  ok: boolean;
  data?: T;
  message: string;
  needsEmailConfirmation?: boolean;
}

export const MOBILE_AUTH_REDIRECT_URL = 'dainikmantra://auth';
export const MOBILE_RESET_REDIRECT_URL = 'dainikmantra://reset-password';

function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'ईमेल या पासवर्ड सही नहीं है। कृपया पुनः जांचें।';
  }
  if (lower.includes('email not confirmed')) {
    return 'कृपया पहले अपने ईमेल पर भेजे गए सत्यापन लिंक की पुष्टि करें।';
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'यह ईमेल पहले से पंजीकृत है। कृपया लॉगिन करें।';
  }
  if (lower.includes('password should be at least')) {
    return 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।';
  }
  return humanizeBackendError(message, 'प्रमाणीकरण प्रक्रिया पूरी नहीं हो सकी। कृपया पुनः प्रयास करें।');
}

export async function registerWithEmail(payload: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthResult<{ user: User | null; session: Session | null }>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'बैकएंड प्रमाणीकरण कॉन्फ़िगर नहीं है।' };
  }

  const trimmedName = payload.fullName.trim();
  const trimmedEmail = payload.email.trim().toLowerCase();
  if (trimmedName.length < 2) {
    return { ok: false, message: 'कृपया कम से कम 2 अक्षरों का नाम दर्ज करें।' };
  }
  if (!trimmedEmail.includes('@')) {
    return { ok: false, message: 'कृपया एक मान्य ईमेल पता दर्ज करें।' };
  }
  if (payload.password.length < 6) {
    return { ok: false, message: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' };
  }

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password: payload.password,
    options: {
      data: { full_name: trimmedName },
      emailRedirectTo: MOBILE_AUTH_REDIRECT_URL,
    },
  });

  if (error) {
    return { ok: false, message: mapAuthError(error.message) };
  }

  const needsEmailConfirmation = Boolean(data.user && !data.session);
  return {
    ok: true,
    data: { user: data.user, session: data.session },
    needsEmailConfirmation,
    message: needsEmailConfirmation
      ? 'खाता पंजीकृत हो गया। ईमेल सत्यापन लिंक (dainikmantra://auth) के लिए इनबॉक्स जांचें। (नोट: कस्टम SMTP उत्पादन से पूर्व कॉन्फ़िगर किया जाएगा।)'
      : 'आपका DainikMantra खाता बन गया और सत्र सक्रिय है।',
  };
}

export async function resendConfirmationEmail(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'बैकएंड प्रमाणीकरण कॉन्फ़िगर नहीं है।' };
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@')) {
    return { ok: false, message: 'कृपया मान्य ईमेल पता दर्ज करें।' };
  }
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: cleanEmail,
    options: { emailRedirectTo: MOBILE_AUTH_REDIRECT_URL },
  });
  if (error) return { ok: false, message: mapAuthError(error.message) };
  return {
    ok: true,
    message: 'नया सत्यापन ईमेल भेजा गया है। कृपया अपना इनबॉक्स व स्पैम फ़ोल्डर जांचें।',
  };
}

export async function loginWithEmail(payload: {
  email: string;
  password: string;
}): Promise<AuthResult<{ user: User; session: Session }>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'बैकएंड प्रमाणीकरण कॉन्फ़िगर नहीं है।' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  });

  if (error || !data.user || !data.session) {
    return {
      ok: false,
      message: error ? mapAuthError(error.message) : 'लॉगिन पूरा नहीं हो सका।',
    };
  }

  return {
    ok: true,
    data: { user: data.user, session: data.session },
    message: 'सफलतापूर्वक लॉगिन हो गया। नमस्ते!',
  };
}

export async function logoutUser(): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, message: 'स्थानीय सत्र समाप्त किया गया।' };
  }
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, message: mapAuthError(error.message) };
  return { ok: true, message: 'आप सफलतापूर्वक लॉगआउट हो गए हैं।' };
}

export async function sendPasswordResetEmail(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'बैकएंड सेवा उपलब्ध नहीं है।' };
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@')) {
    return { ok: false, message: 'कृपया मान्य ईमेल पता दर्ज करें।' };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: MOBILE_RESET_REDIRECT_URL,
  });

  if (error) return { ok: false, message: mapAuthError(error.message) };
  return {
    ok: true,
    message: 'पासवर्ड रीसेट अनुरोध भेजा गया। लिंक (`dainikmantra://reset-password`) के लिए ईमेल जांचें।',
  };
}

export async function updateUserPassword(newPassword: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'बैकएंड सेवा उपलब्ध नहीं है।' };
  }
  if (newPassword.length < 6) {
    return { ok: false, message: 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, message: mapAuthError(error.message) };
  return { ok: true, message: 'आपका नया पासवर्ड सफलतापूर्वक सहेजा गया।' };
}

export interface DeepLinkSessionResult {
  handled: boolean;
  type: 'recovery' | 'auth' | 'none';
  error?: string;
}

/**
 * Parses PKCE codes, OTP token hashes, implicit tokens, or error parameters from
 * `dainikmantra://auth` / `dainikmantra://reset-password` deep links cleanly.
 */
export async function applyAuthSessionFromDeepLink(rawUrl: string): Promise<DeepLinkSessionResult> {
  if (!isSupabaseConfigured || !supabase || !rawUrl) {
    return { handled: false, type: 'none' };
  }

  try {
    const parsed = new URL(rawUrl);
    const hashRaw = parsed.hash.replace(/^#/, '');
    const hashParams = new URLSearchParams(hashRaw);
    const queryParams = parsed.searchParams;

    const getParam = (key: string): string | null =>
      queryParams.get(key) ?? hashParams.get(key);

    const errCode = getParam('error_code');
    const errDesc = getParam('error_description') ?? getParam('error');
    const linkType = (getParam('type') ?? '') as EmailOtpType | 'recovery' | '';
    const isRecovery = rawUrl.includes('reset-password') || linkType === 'recovery';

    if (errCode || errDesc) {
      return {
        handled: true,
        type: isRecovery ? 'recovery' : 'auth',
        error: humanizeBackendError(
          `${errCode ?? ''} ${errDesc ?? ''}`,
          'सत्यापन लिंक अमान्य या समाप्त हो चुका है। कृपया पुनः प्रयास करें।'
        ),
      };
    }

    const code = getParam('code');
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return { handled: true, type: isRecovery ? 'recovery' : 'auth', error: mapAuthError(error.message) };
      }
      return { handled: true, type: isRecovery ? 'recovery' : 'auth' };
    }

    const tokenHash = getParam('token_hash');
    if (tokenHash && linkType) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: linkType as EmailOtpType,
      });
      if (error) {
        return { handled: true, type: isRecovery ? 'recovery' : 'auth', error: mapAuthError(error.message) };
      }
      return { handled: true, type: isRecovery ? 'recovery' : 'auth' };
    }

    const accessToken = getParam('access_token');
    const refreshToken = getParam('refresh_token');
    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) {
        return { handled: true, type: isRecovery ? 'recovery' : 'auth', error: mapAuthError(error.message) };
      }
      return { handled: true, type: isRecovery ? 'recovery' : 'auth' };
    }

    // Opened dainikmantra://auth without query/hash tokens (e.g., browser stripped fragment)
    if (rawUrl.includes('auth') || rawUrl.includes('reset-password')) {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        return { handled: true, type: isRecovery ? 'recovery' : 'auth' };
      }
      return {
        handled: true,
        type: isRecovery ? 'recovery' : 'auth',
        error: isRecovery
          ? 'पासवर्ड रीसेट टोकन प्राप्त नहीं हुआ। कृपया नया रीसेट लिंक मँगवाएँ।'
          : 'ईमेल सत्यापन के बाद यदि स्वतः लॉगिन न हुआ हो, तो कृपया नीचे अपने ईमेल और पासवर्ड से लॉगिन करें।',
      };
    }

    return { handled: false, type: 'none' };
  } catch {
    return { handled: false, type: 'none' };
  }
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
