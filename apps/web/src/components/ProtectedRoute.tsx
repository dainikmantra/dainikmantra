import { Navigate, useLocation } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useAppState();
  const { t } = useTranslation();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="page-section">
        <div className="container" style={{ maxWidth: 520, textAlign: 'center' }}>
          <div className="card">
            <p className="font-hindi" style={{ margin: 0, color: 'var(--color-secondary)' }}>
              {t('profileCheckingSession')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?next=${next}`} replace />;
  }

  return <>{children}</>;
}
