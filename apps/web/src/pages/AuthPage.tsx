import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, UserPlus } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const { loginDemoUser } = useAppState();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim()) {
      setFeedback('कृपया अपना ईमेल पता दर्ज करें।');
      return;
    }

    if (mode === 'forgot') {
      setFeedback(
        'पासवर्ड रीसेट अनुरोध दर्ज कर लिया गया है (Phase 5 में Supabase Auth के माध्यम से वास्तविक ईमेल रीसेट सक्रिय होगा)।'
      );
      return;
    }

    if (password.length < 6) {
      setFeedback('कृपया कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।');
      return;
    }

    loginDemoUser({
      fullName: fullName || email.split('@')[0] || 'साधक',
      email,
    });
    navigate('/profile');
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
              {mode === 'login' && 'साधक लॉगिन (Login)'}
              {mode === 'register' && 'नया खाता बनाएँ (Register)'}
              {mode === 'forgot' && 'पासवर्ड रीसेट (Forgot Password)'}
            </h1>
            <p className="section-subtitle" style={{ fontSize: '0.92rem' }}>
              अपने जप इतिहास, पसंदीदा मंत्र और राशि प्राथमिकताएँ सहेजने के लिए
            </p>
          </div>

          <div className="notice-box font-hindi" style={{ marginBottom: 18, fontSize: '0.86rem' }}>
            डेमो मोड: यह UI प्रीव्यू ब्राउज़र में स्थानीय रूप से काम करता है। Phase 5 में सुरक्षित Supabase प्रमाणीकरण जोड़ा जाएगा।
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
              <LogIn size={16} /> Login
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
              <UserPlus size={16} /> Register
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  पूरा नाम (Full Name)
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="input-field"
                  placeholder="जैसे: रमेश शर्मा"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                ईमेल (Email)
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
                  पासवर्ड (Password)
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="input-field"
                  placeholder="कम से कम 6 अक्षर"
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
                  backgroundColor: '#FFF3E0',
                  border: '1px solid var(--color-accent)',
                  color: 'var(--color-secondary)',
                  fontSize: '0.92rem',
                }}
              >
                {feedback}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
              {mode === 'login' && 'लॉगिन करें'}
              {mode === 'register' && 'खाता बनाएँ'}
              {mode === 'forgot' && 'रीसेट लिंक भेजें'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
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
                पासवर्ड भूल गए? (Forgot Password)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-secondary)',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                लॉगिन पर वापस जाएँ
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
