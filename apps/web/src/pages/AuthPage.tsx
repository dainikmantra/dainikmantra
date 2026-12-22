import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Loader2, LogIn, UserPlus } from 'lucide-react';
import { MIN_NEW_PASSWORD_LENGTH, sanitizeNextPath } from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';
import {
  loginWithEmail,
  registerWithEmail,
  sendPasswordResetEmail,
} from '../services/authService';
import { isSupabaseConfigured } from '../lib/supabase';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthPage() {
  const { language, t } = useTranslation();
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const { user } = useAppState();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/profile');

  useEffect(() => {
    if (user) {
      navigate(nextPath, { replace: true });
    }
  }, [user, navigate, nextPath]);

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
        </div>
      </div>
    </div>
  );
}
