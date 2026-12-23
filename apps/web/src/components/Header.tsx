import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Settings, User, X } from 'lucide-react';
import { FEATURES, type TranslationKey } from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';

const HEADER_LINKS: Array<{ to: string; key: TranslationKey; end?: boolean }> = [
  { to: '/', key: 'navHome', end: true },
  { to: '/pooja', key: 'navPooja' },
  { to: '/deities', key: 'navDeities' },
  { to: '/mantras', key: 'navMantras' },
  { to: '/jaap', key: 'navJaap' },
  ...(FEATURES.rashifal ? [{ to: '/rashifal', key: 'navRashifal' as const }] : []),
  { to: '/music', key: 'navMusic' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAppState();
  const { language, t } = useTranslation();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <img
            src="/images/dainikmantra-logo.png"
            alt={`${t('brandName')} — ${language === 'en' ? t('brandTaglineEnglish') : t('brandTagline')}`}
            className="brand-logo-img"
          />
        </Link>

        <nav className="desktop-nav" aria-label={t('a11yPrimaryNav')}>
          {HEADER_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            to="/settings"
            className="btn btn-soft btn-sm"
            aria-label={t('navSettings')}
            title={t('navSettings')}
            onClick={() => setMenuOpen(false)}
          >
            <Settings size={17} />
          </Link>

          <Link
            to={user ? '/profile' : '/auth'}
            className="btn btn-outline btn-sm"
            onClick={() => setMenuOpen(false)}
          >
            <User size={18} />
            <span className="desktop-auth-label">
              {user ? user.fullName : t('navLoginProfile')}
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="container mobile-drawer-links">
          {HEADER_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span>{t(item.key)}</span>
            </NavLink>
          ))}
          <NavLink
            to="/settings"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>{t('navSettings')} ({language === 'hi' ? t('hindiNativeName') : t('englishNativeName')})</span>
          </NavLink>
          <NavLink
            to={user ? '/profile' : '/auth'}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>{user ? `${t('navProfile')} (${user.fullName})` : t('navLoginRegister')}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
