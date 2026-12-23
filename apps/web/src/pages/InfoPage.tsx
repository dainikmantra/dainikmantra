import { Link } from 'react-router-dom';
import { getLegalPage, SUPPORT_EMAIL, type LegalPageKey } from '@dainikmantra/shared';
import { useTranslation } from '../i18n';

export function InfoPage({ page }: { page: LegalPageKey }) {
  const { language, t } = useTranslation();
  const content = getLegalPage(page, language);

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="card">
          {content.isDraft && <span className="badge">{t('legalDraftBadge')}</span>}
          <h1 className="section-title" style={{ marginTop: 10 }}>
            {content.title}
          </h1>
          {content.updatedAt && (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              {t('legalUpdatedLabel', { date: content.updatedAt })}
            </p>
          )}
          {content.sections.map((section, index) => (
            <section key={index}>
              {section.heading && (
                <h2 style={{ margin: '22px 0 6px', fontSize: '1.15rem', color: 'var(--color-secondary)' }}>
                  {section.heading}
                </h2>
              )}
              {section.paragraphs.map((text, i) => (
                <p key={i} className="font-hindi">
                  {text}
                </p>
              ))}
            </section>
          ))}
          {content.showContact && (
            <div className="notice-box">
              {SUPPORT_EMAIL ? (
                <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
              ) : (
                t('supportEmailPending')
              )}
            </div>
          )}
          <div style={{ marginTop: 22, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {page === 'delete-account' && (
              <Link to="/settings" className="btn btn-primary btn-sm">
                {t('settingsTitle')}
              </Link>
            )}
            <Link to="/" className="btn btn-outline btn-sm">
              {t('backToHome')}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
