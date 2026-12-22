import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Loader2 } from 'lucide-react';
import { MIN_NEW_PASSWORD_LENGTH } from '@dainikmantra/shared';
import { updateUserPassword } from '../services/authService';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';

export function ResetPasswordPage() {
  const { user, authLoading } = useAppState();
  const { language, t } = useTranslation();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < MIN_NEW_PASSWORD_LENGTH) {
      setFeedback({
        type: 'error',
        message:
          language === 'en'
            ? `New password must be at least ${MIN_NEW_PASSWORD_LENGTH} characters.`
            : `नया पासवर्ड कम से कम ${MIN_NEW_PASSWORD_LENGTH} अक्षरों का होना चाहिए।`,
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'error',
        message: language === 'en' ? 'Passwords do not match.' : 'दोनों पासवर्ड मेल नहीं खा रहे हैं।',
      });
      return;
    }

    setSubmitting(true);
    const result = await updateUserPassword(newPassword, language);
    setSubmitting(false);

    if (!result.ok) {
      setFeedback({ type: 'error', message: result.message });
      return;
    }

    setFeedback({ type: 'success', message: result.message });
    window.setTimeout(() => navigate('/profile'), 1500);
  };

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 480 }}>
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <KeyRound size={32} color="var(--color-primary)" style={{ marginInline: 'auto', marginBottom: 8 }} />
            <h1 className="section-title" style={{ fontSize: '1.5rem' }}>
              {t('webResetPasswordTitle')}
            </h1>
            <p className="section-subtitle" style={{ fontSize: '0.92rem' }}>
              {t('webResetPasswordSubtitle')}
            </p>
          </div>

          {authLoading ? (
            <p className="font-hindi" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
              {t('loading')}
            </p>
          ) : !user ? (
            <div style={{ textAlign: 'center' }}>
              <div className="notice-box font-hindi" style={{ marginBottom: 16 }}>
                {t('webResetInvalidSession')}
              </div>
              <Link to="/auth" className="btn btn-primary btn-sm">
                {t('webResetGoToLogin')}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label htmlFor="reset-password" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  {t('webResetNewPasswordLabel')}
                </label>
                <input
                  id="reset-password"
                  type="password"
                  className="input-field"
                  placeholder={t('webAuthPasswordHint')}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="reset-confirm" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  {t('webResetConfirmPasswordLabel')}
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  className="input-field"
                  placeholder={t('webResetConfirmPasswordLabel')}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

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

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                {submitting ? <Loader2 size={16} /> : null}
                {submitting ? t('saving') : t('webResetUpdateBtn')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
