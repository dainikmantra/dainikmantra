import { NavLink } from 'react-router-dom';
import { Flame, Home, Sparkles, Sun, User } from 'lucide-react';

const MOBILE_TABS = [
  { to: '/', label: 'Home', Icon: Home, end: true },
  { to: '/pooja', label: 'Pooja', Icon: Flame },
  { to: '/jaap', label: 'Jaap', Icon: Sparkles },
  { to: '/rashifal', label: 'Rashifal', Icon: Sun },
  { to: '/profile', label: 'Profile', Icon: User },
];

export function MobileBottomNav() {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Bottom Navigation">
      <div className="mobile-bottom-nav-grid">
        {MOBILE_TABS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
