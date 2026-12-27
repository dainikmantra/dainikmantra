import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Loader2, LogIn, Mail, Smartphone, UserPlus } from 'lucide-react';
import { MIN_NEW_PASSWORD_LENGTH, sanitizeNextPath } from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';
import {
  isValidIndianMobile,
  loginWithEmail,
  maskIndianPhone,
  registerWithEmail,
  sanitizeIndianPhoneDigits,
  sendPasswordResetEmail,
  sendPhoneOtp,
  verifyPhoneOtp,
} from '../services/authService';
import { isSupabaseConfigured } from '../lib/supabase';

type AuthMode = 'login' | 'register' | 'forgot';
type AuthMethod = 'phone' | 'email';
const OTP_RESEND_SECONDS = 60;

export function AuthPage() {
  const { language, t } = useTranslation();
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [method, setMethod] = useState<AuthMethod>('phone');
  const [phoneStep, setPhoneStep] = useState<'number' | 'otp'>('number');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const { user } = useAppState();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/profile');

  useEffect(() => {
    if (user) {
      navigate(nextPath, { replace: true });
    }
  }, [user, navigate, nextPath]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const requestOtp = async () => {
    setFeedback(null);
    setSubmitting(true);
    const res = await sendPhoneOtp(phoneDigits, language);
    setSubmitting(false);
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
    if (res.ok) {
      setPhoneStep('otp');
      setOtp('');
      setCooldown(OTP_RESEND_SECONDS);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneStep === 'number') {
      await requestOtp();
      return;
    }
    setFeedback(null);
    setSubmitting(true);
    const res = await verifyPhoneOtp({ digits: phoneDigits, token: otp, fullName, language });
    setSubmitting(false);
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
    if (res.ok) navigate(nextPath, { replace: true });
  };

  const switchMethod = (next: AuthMethod) => {
    setMethod(next);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim()) {
      setFeedback({
        type: 'error',
        message: language === 'en' ? 'Please enter your email address.' : 'कृपया अपना ईमेल पता दर्ज करें।',
      });
      return;
    }

    setSubmitting(true);
    if (mode === 'forgot') {
      const res = await sendPasswordResetEmail(email, language);
      setSubmitting(false);
      setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
      return;
    }

    const requiredLength = mode === 'register' ? MIN_NEW_PASSWORD_LENGTH : 6;
    if (password.length < requiredLength) {
      setSubmitting(false);
      setFeedback({
        type: 'error',
        message:
          language === 'en'
            ? `Please enter a password of at least ${requiredLength} characters.`
            : `कृपया कम से कम ${requiredLength} अक्षरों का पासवर्ड दर्ज करें।`,
      });
      return;
    }

    if (mode === 'register') {
      const res = await registerWithEmail({ fullName, email, password, language });
      setSubmitting(false);
      setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
      if (res.ok && res.data?.session) {
        navigate(nextPath, { replace: true });
      }
      return;
    }

    const res = await loginWithEmail({ email, password, language });
    setSubmitting(false);
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
    if (res.ok) {
      navigate(nextPath, { replace: true });
    }
  };

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 500 }}>
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <img
              src="/images/dainikmantra-logo.png"
              alt="DainikMantra"
              style={{ height: 58, width: 'auto', marginInline: 'auto', marginBottom: 10 }}
            />
            <h1 className="section-title" style={{ fontSize: '1.6rem' }}>
              {mode === 'login' && t('webAuthLoginTitle')}
              {mode === 'register' && t('webAuthRegisterTitle')}
              {mode === 'forgot' && t('webAuthForgotTitle')}
            </h1>
            <p className="section-subtitle" style={{ fontSize: '0.92rem' }}>
              {t('webAuthSubtitle')}
            </p>
          </div>

          <div className="notice-box font-hindi" style={{ marginBottom: 18, fontSize: '0.86rem' }}>
            {isSupabaseConfigured ? t('webAuthSupabaseActive') : t('webAuthOfflineNotice')}
          </div>

          <div className="chip-grid" role="tablist" style={{ marginTop: 0, marginBottom: 18, justifyContent: 'center' }}>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'phone'}
              className={`chip ${method === 'phone' ? 'active' : ''}`}
              onClick={() => switchMethod('phone')}
            >
              <Smartphone size={15} style={{ marginRight: 6 }} />
              {language === 'en' ? 'Mobile OTP' : 'मोबाइल OTP'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'email'}
              className={`chip ${method === 'email' ? 'active' : ''}`}
              onClick={() => switchMethod('email')}
            >
              <Mail size={15} style={{ marginRight: 6 }} />
              {language === 'en' ? 'Email' : 'ईमेल'}
            </button>
          </div>

          {method === 'phone' && (
            <form onSubmit={handlePhoneSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {phoneStep === 'number' ? (
                <>
                  <div>
                    <label htmlFor="auth-phone-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                      {t('phoneAuthNameLabel')}
                    </label>
                    <input
                      id="auth-phone-name"
                      type="text"
                      className="input-field"
                      autoComplete="name"
                      placeholder={t('phoneAuthNamePlaceholder')}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-phone" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                      {t('phoneAuthNumberLabel')}
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span className="input-field" style={{ width: 'auto', flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', fontWeight: 700 }}>
                        +91
                      </span>
                      <input
                        id="auth-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        className="input-field"
                        placeholder="98765 43210"
                        value={phoneDigits}
                        maxLength={16}
                        onChange={(e) => setPhoneDigits(e.target.value.replace(/[^\d+ ]/g, ''))}
                        required
                      />
                    </div>
                    {isValidIndianMobile(sanitizeIndianPhoneDigits(phoneDigits)) && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-success)', marginTop: 4 }}>
                        {t('phoneAuthValidNumberHint')}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <h2 className="app-title" style={{ fontSize: 18 }}>{t('otpHeading')}</h2>
                  <p className="app-muted font-hindi" style={{ margin: '4px 0 12px' }}>
                    {t('otpSentSubtitle', { phone: maskIndianPhone(phoneDigits) })}
                  </p>
                  <label htmlFor="auth-otp" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                    {t('otpInputLabel')}
                  </label>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    className="input-field"
                    style={{ letterSpacing: '0.4em', fontSize: '1.2rem', textAlign: 'center', fontWeight: 700 }}
                    placeholder="••••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    autoFocus
                  />
                </div>
              )}

              {feedback && (
                <div
                  role="alert"
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: feedback.type === 'success' ? '#E8F5E9' : '#FFF3E0',
                    border: `1px solid ${feedback.type === 'success' ? '#2E7D32' : 'var(--color-accent)'}`,
                    color: feedback.type === 'success' ? '#1B5E20' : 'var(--color-secondary)',
                    fontSize: '0.92rem',
                  }}
                >
                  {feedback.message}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || (phoneStep === 'number' ? !isValidIndianMobile(sanitizeIndianPhoneDigits(phoneDigits)) : otp.length !== 6)}
                style={{ width: '100%', marginTop: 4 }}
              >
                {submitting ? <Loader2 size={16} /> : null}
                {phoneStep === 'number' ? t('phoneAuthContinueBtn') : t('otpVerifyBtn')}
              </button>

              {phoneStep === 'otp' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    disabled={cooldown > 0 || submitting}
                    onClick={() => void requestOtp()}
                  >
                    {cooldown > 0 ? t('otpResendCountdown', { seconds: cooldown }) : t('otpResendBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setPhoneStep('number');
                      setOtp('');
                      setFeedback(null);
                    }}
                  >
                    {t('otpChangeNumberBtn')}
                  </button>
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 4 }}>
                <Link to="/jaap" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  {t('phoneAuthGuestSkip')}
                </Link>
              </div>
            </form>
          )}

          {method === 'email' && (
          <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'login' ? 'btn-secondary' : 'btn-soft'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('login');
                setFeedback(null);
              }}
            >
              <LogIn size={16} /> {t('webAuthTabLogin')}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-secondary' : 'btn-soft'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('register');
                setFeedback(null);
              }}
            >
              <UserPlus size={16} /> {t('webAuthTabRegister')}
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  {t('webAuthFullNameLabel')}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="input-field"
                  placeholder={t('phoneAuthNamePlaceholder')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                {t('webAuthEmailLabel')}
              </label>
              <input
                id="auth-email"
                type="email"
                className="input-field"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label htmlFor="auth-password" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  {t('webAuthPasswordLabel')}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="input-field"
                  placeholder={t('webAuthPasswordHint')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            )}

            {feedback && (
              <div
                role="alert"
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: feedback.type === 'success' ? '#E8F5E9' : '#FFF3E0',
                  border: `1px solid ${feedback.type === 'success' ? '#2E7D32' : 'var(--color-accent)'}`,
                  color: feedback.type === 'success' ? '#1B5E20' : 'var(--color-secondary)',
                  fontSize: '0.92rem',
                }}
              >
                {feedback.message}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 4 }}>
              {submitting ? <Loader2 size={16} /> : null}
              {submitting && t('saving')}
              {!submitting && mode === 'login' && t('webAuthSubmitLogin')}
              {!submitting && mode === 'register' && t('webAuthSubmitRegister')}
              {!submitting && mode === 'forgot' && t('webAuthSubmitForgot')}
            </button>
          </form>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, flexWrap: 'wrap', gap: 8 }}>
            {mode !== 'forgot' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setFeedback(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-secondary)',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <KeyRound size={15} />
                {t('webAuthForgotLink')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setFeedback(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-secondary)',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                {t('webAuthBackToLogin')}
              </button>
            )}

            <Link to="/jaap" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
              {t('phoneAuthGuestSkip')}
            </Link>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
