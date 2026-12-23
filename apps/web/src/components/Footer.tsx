import { Link } from 'react-router-dom';
import { FEATURES } from '@dainikmantra/shared';
import { useTranslation } from '../i18n';

export function Footer() {
  const { language, t } = useTranslation();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" style={{ display: 'inline-block', marginBottom: 12 }}>
              <img
                src="/images/dainikmantra-logo.png"
                alt={t('brandName')}
                style={{ height: 64, width: 'auto', objectFit: 'contain' }}
              />
            </Link>
            <p className="font-hindi" style={{ margin: '0 0 8px', fontWeight: 600, color: 'var(--color-secondary)' }}>
              {language === 'en' ? t('brandTaglineEnglish') : t('brandTagline')}
            </p>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-text-muted)', maxWidth: '34ch' }}>
              {t('footerDesc')}
            </p>
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--color-secondary)' }}>
              {t('footerNavHeading')}
            </h3>
            <ul className="footer-links">
              <li><Link to="/">{t('footerNavHome')}</Link></li>
              <li><Link to="/pooja">{t('footerNavPooja')}</Link></li>
              <li><Link to="/deities">{t('footerNavDeities')}</Link></li>
              <li><Link to="/mantras">{t('footerNavMantras')}</Link></li>
              <li><Link to="/jaap">{t('footerNavJaap')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--color-secondary)' }}>
              {t('footerExploreHeading')}
            </h3>
            <ul className="footer-links">
              {FEATURES.rashifal && (
                <li><Link to="/rashifal">{t('footerExploreRashifal')}</Link></li>
              )}
              <li><Link to="/music">{t('footerExploreMusic')}</Link></li>
              <li><Link to="/settings">{t('footerExploreSettings')}</Link></li>
              <li><Link to="/auth">{t('footerExploreAuth')}</Link></li>
              <li><Link to="/profile">{t('footerExploreProfile')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--color-secondary)' }}>
              {t('footerInfoHeading')}
            </h3>
            <ul className="footer-links">
              <li><Link to="/about">{t('footerInfoAbout')}</Link></li>
              <li><Link to="/contact">{t('footerInfoContact')}</Link></li>
              <li><Link to="/privacy">{t('footerInfoPrivacy')}</Link></li>
              <li><Link to="/terms">{t('footerInfoTerms')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t('footerCopyright', { year: new Date().getFullYear() })}</span>
          <span className="font-hindi">
            {language === 'en'
              ? 'Devotional content is presented for faith, study, and daily spiritual practice.'
              : 'आध्यात्मिक सामग्री केवल श्रद्धा, अध्ययन और दैनिक साधना के लिए है।'}
          </span>
        </div>
      </div>
    </footer>
  );
}
