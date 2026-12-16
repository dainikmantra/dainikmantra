import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Loader2 } from 'lucide-react';
import { updateUserPassword } from '../services/authService';
import { useAppState } from '../context/AppStateContext';

export function ResetPasswordPage() {
  const { user, authLoading } = useAppState();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 6) {
      setFeedback({ type: 'error', message: 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', message: 'दोनों पासवर्ड मेल नहीं खा रहे हैं।' });
      return;
    }

    setSubmitting(true);
    const result = await updateUserPassword(newPassword);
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
              नया पासवर्ड सेट करें
            </h1>
            <p className="section-subtitle" style={{ fontSize: '0.92rem' }}>
              अपने DainikMantra खाते के लिए नया सुरक्षित पासवर्ड दर्ज करें
            </p>
          </div>

          {authLoading ? (
            <p className="font-hindi" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
              रीसेट सत्र जांचा जा रहा है...
            </p>
          ) : !user ? (
            <div style={{ textAlign: 'center' }}>
              <div className="notice-box font-hindi" style={{ marginBottom: 16 }}>
                मान्य पासवर्ड रीसेट लिंक नहीं मिला या सत्र समाप्त हो गया है। कृपया लॉगिन पृष्ठ से नया रीसेट लिंक मँगवाएँ।
              </div>
              <Link to="/auth" className="btn btn-primary btn-sm">
                लॉगिन पृष्ठ पर जाएँ
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label htmlFor="reset-password" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  नया पासवर्ड (New Password)
                </label>
                <input
                  id="reset-password"
                  type="password"
                  className="input-field"
                  placeholder="कम से कम 6 अक्षर"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="reset-confirm" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  पासवर्ड की पुष्टि करें (Confirm Password)
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  className="input-field"
                  placeholder="नया पासवर्ड पुनः लिखें"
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
                {submitting ? 'सहेजा जा रहा है...' : 'पासवर्ड अपडेट करें'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
