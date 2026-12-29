import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Music, Settings, Sparkles, User, X } from 'lucide-react';
import { FEATURES, type TranslationKey } from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';

const HEADER_LINKS: Array<{ to: string; key: TranslationKey; end?: boolean }> = [
  { to: '/', key: 'navHome', end: true },
  { to: '/pooja', key: 'navPooja' },
  { to: '/deities', key: 'navDeities' },
  { to: '/mantras', key: 'navMantras' },
  { to: '/jaap', key: 'navJaap' },
  { to: '/panchang', key: 'navPanchang' },
  ...(FEATURES.rashifal ? [{ to: '/rashifal', key: 'navRashifal' as const }] : []),
  { to: '/music', key: 'navMusic' },
];

/** Shortcut icons shown in the app-style header on phones and tablets (same as the Android app). */
const APP_ICON_LINKS: Array<{ to: string; key: TranslationKey; Icon: typeof Music }> = [
  { to: '/deities', key: 'navDeities', Icon: Sparkles },
  { to: '/music', key: 'navMusic', Icon: Music },
  { to: '/settings', key: 'navSettings', Icon: Settings },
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

        <Link to="/" className="app-brand" aria-label={t('navHome')}>
          <img src="/images/icon-192.png" alt="" className="app-brand-logo" width={38} height={38} />
          <span className="app-brand-text">
            <span className="app-brand-name">{t('brandName')}</span>
            <span className="app-brand-tagline font-hindi">{t('brandTagline')}</span>
          </span>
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
          {APP_ICON_LINKS.map(({ to, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `app-icon-btn ${isActive ? 'active' : ''}`}
              aria-label={t(key)}
              title={t(key)}
            >
              <Icon size={20} />
            </NavLink>
          ))}

          <Link
            to="/settings"
            className="btn btn-soft btn-sm header-desktop-only"
            aria-label={t('navSettings')}
            title={t('navSettings')}
            onClick={() => setMenuOpen(false)}
          >
            <Settings size={17} />
          </Link>

          <Link
            to={user ? '/profile' : '/auth'}
            className="btn btn-outline btn-sm header-desktop-only"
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
