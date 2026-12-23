import { NavLink } from 'react-router-dom';
import { BookOpen, Flame, Home, Sparkles, Sun, User } from 'lucide-react';
import { FEATURES, type TranslationKey } from '@dainikmantra/shared';
import { useTranslation } from '../i18n';

const MOBILE_TABS: Array<{ to: string; key: TranslationKey; Icon: typeof Home; end?: boolean }> = [
  { to: '/', key: 'navHome', Icon: Home, end: true },
  { to: '/pooja', key: 'navPooja', Icon: Flame },
  { to: '/jaap', key: 'navJaap', Icon: Sparkles },
  FEATURES.rashifal
    ? { to: '/rashifal', key: 'navRashifal', Icon: Sun }
    : { to: '/mantras', key: 'navMantras', Icon: BookOpen },
  { to: '/profile', key: 'navProfile', Icon: User },
];

export function MobileBottomNav() {
  const { t } = useTranslation();

  return (
    <nav className="mobile-bottom-nav" aria-label={t('a11yMobileNav')}>
      <div className="mobile-bottom-nav-grid">
        {MOBILE_TABS.map(({ to, key, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
          >
            <Icon size={22} strokeWidth={1.9} />
            <span>{t(key)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
