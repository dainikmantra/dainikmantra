import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="card" style={{ textAlign: 'center' }}>
          <h1 className="section-title">{t('notFoundTitle')}</h1>
          <p className="font-hindi">{t('notFoundBody')}</p>
          <Link to="/" className="btn btn-primary">
            {t('backToHome')}
          </Link>
        </article>
      </div>
    </div>
  );
}
