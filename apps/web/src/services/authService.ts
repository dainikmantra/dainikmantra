import { getActiveLanguage, MIN_NEW_PASSWORD_LENGTH } from '@dainikmantra/shared';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type { AppLanguage } from '@dainikmantra/shared';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface AuthResult<T = void> {
  ok: boolean;
  data?: T;
  message: string;
  needsEmailConfirmation?: boolean;
}

function mapAuthError(message: string, language: AppLanguage = getActiveLanguage()): string {
  const lower = message.toLowerCase();
  const isEn = language === 'en';
  if (lower.includes('invalid login credentials')) {
    return isEn
      ? 'Invalid email or password. Please check and try again.'
      : 'ईमेल या पासवर्ड सही नहीं है। कृपया पुनः जांचें।';
  }
  if (lower.includes('email not confirmed')) {
    return isEn
      ? 'Please confirm the verification link sent to your email inbox first.'
      : 'कृपया पहले अपने ईमेल इनबॉक्स में भेजे गए सत्यापन लिंक की पुष्टि करें।';
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return isEn
      ? 'This email is already registered. Please sign in.'
      : 'यह ईमेल पहले से पंजीकृत है। कृपया लॉगिन करें।';
  }
  if (lower.includes('password should be at least')) {
    return isEn
      ? 'Password must be at least 6 characters long.'
      : 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return isEn
      ? 'Too many requests for security reasons. Please try again shortly.'
      : 'सुरक्षा सीमा के कारण कृपया कुछ देर बाद पुनः प्रयास करें।';
  }
  if (lower.includes('same password')) {
    return isEn
      ? 'Your new password must differ from your previous password.'
      : 'नया पासवर्ड पुराने पासवर्ड से भिन्न होना चाहिए।';
  }
  return isEn
    ? 'Authentication could not be completed. Please try again.'
    : 'प्रमाणीकरण पूरा नहीं हो सका। कृपया पुनः प्रयास करें।';
}

export async function registerWithEmail(payload: {
  fullName: string;
  email: string;
  password: string;
  language?: AppLanguage;
}): Promise<AuthResult<{ user: User | null; session: Session | null }>> {
  const lang: AppLanguage = payload.language ?? getActiveLanguage();
  const isEn = lang === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: isEn
        ? 'Backend authentication is not configured yet (missing VITE_SUPABASE_URL / KEY).'
        : 'बैकएंड प्रमाणीकरण अभी कॉन्फ़िगर नहीं है (VITE_SUPABASE_URL / KEY अनुपस्थित)।',
    };
  }

  const trimmedName = payload.fullName.trim();
  const trimmedEmail = payload.email.trim().toLowerCase();
  if (trimmedName.length < 2) {
    return {
      ok: false,
      message: isEn
        ? 'Please enter a name of at least 2 characters.'
        : 'कृपया कम से कम 2 अक्षरों का नाम दर्ज करें।',
    };
  }
  if (!trimmedEmail.includes('@')) {
    return {
      ok: false,
      message: isEn ? 'Please enter a valid email address.' : 'कृपया एक मान्य ईमेल पता दर्ज करें।',
    };
  }
  if (payload.password.length < MIN_NEW_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: isEn
        ? `Password must be at least ${MIN_NEW_PASSWORD_LENGTH} characters long.`
        : `पासवर्ड कम से कम ${MIN_NEW_PASSWORD_LENGTH} अक्षरों का होना चाहिए।`,
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password: payload.password,
    options: {
      data: {
        full_name: trimmedName,
      },
      emailRedirectTo: `${window.location.origin}/auth`,
    },
  });

  if (error) {
    return { ok: false, message: mapAuthError(error.message, lang) };
  }

  const needsEmailConfirmation = Boolean(data.user && !data.session);
  return {
    ok: true,
    data: { user: data.user, session: data.session },
    needsEmailConfirmation,
    message: needsEmailConfirmation
      ? isEn
        ? 'Registration successful. Please verify the confirmation link sent to your email before signing in.'
        : 'पंजीकरण सफल रहा। कृपया लॉगिन से पहले अपने ईमेल पर भेजे गए सत्यापन लिंक की पुष्टि करें।'
      : isEn
        ? 'Your DainikMantra account has been created and is signed in.'
        : 'आपका DainikMantra खाता सफलतापूर्वक बन गया है और लॉगिन सक्रिय है।',
  };
}

export async function loginWithEmail(payload: {
  email: string;
  password: string;
  language?: AppLanguage;
}): Promise<AuthResult<{ user: User; session: Session }>> {
  const lang: AppLanguage = payload.language ?? getActiveLanguage();
  const isEn = lang === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: isEn
        ? 'Backend authentication is not configured yet.'
        : 'बैकएंड प्रमाणीकरण अभी कॉन्फ़िगर नहीं है।',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  });

  if (error || !data.user || !data.session) {
    return {
      ok: false,
      message: error
        ? mapAuthError(error.message, lang)
        : isEn
          ? 'Sign-in could not be completed.'
          : 'लॉगिन पूरा नहीं हो सका।',
    };
  }

  return {
    ok: true,
    data: { user: data.user, session: data.session },
    message: isEn ? 'Signed in successfully. Namaste!' : 'सफलतापूर्वक लॉगिन हो गया। नमस्ते!',
  };
}

export async function logoutUser(language: AppLanguage = getActiveLanguage()): Promise<AuthResult> {
  const isEn = language === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: true,
      message: isEn ? 'Local session ended.' : 'स्थानीय सत्र समाप्त किया गया।',
    };
  }
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { ok: false, message: mapAuthError(error.message, language) };
  }
  return {
    ok: true,
    message: isEn ? 'You have been signed out successfully.' : 'आप सफलतापूर्वक लॉगआउट हो गए हैं।',
  };
}

export async function sendPasswordResetEmail(
  email: string,
  language: AppLanguage = getActiveLanguage()
): Promise<AuthResult> {
  const isEn = language === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: isEn ? 'Backend service is unavailable.' : 'बैकएंड सेवा उपलब्ध नहीं है।',
    };
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@')) {
    return {
      ok: false,
      message: isEn ? 'Please enter a valid email address.' : 'कृपया मान्य ईमेल पता दर्ज करें।',
    };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    return { ok: false, message: mapAuthError(error.message, language) };
  }

  return {
    ok: true,
    message: isEn
      ? 'A password reset link has been sent to your email. Please check your inbox and spam folder.'
      : 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है। कृपया अपना इनबॉक्स व स्पैम फ़ोल्डर जांचें।',
  };
}

export async function updateUserPassword(
  newPassword: string,
  language: AppLanguage = getActiveLanguage()
): Promise<AuthResult> {
  const isEn = language === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: isEn ? 'Backend service is unavailable.' : 'बैकएंड सेवा उपलब्ध नहीं है।',
    };
  }
  if (newPassword.length < MIN_NEW_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: isEn
        ? `New password must be at least ${MIN_NEW_PASSWORD_LENGTH} characters long.`
        : `नया पासवर्ड कम से कम ${MIN_NEW_PASSWORD_LENGTH} अक्षरों का होना चाहिए।`,
    };
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return { ok: false, message: mapAuthError(error.message, language) };
  }

  return {
    ok: true,
    message: isEn
      ? 'Your password has been updated successfully.'
      : 'आपका पासवर्ड सफलतापूर्वक अपडेट हो गया है।',
  };
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function subscribeAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}
