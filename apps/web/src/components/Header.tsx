import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, User, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

const HEADER_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/pooja', label: 'Pooja' },
  { to: '/deities', label: 'Deities' },
  { to: '/mantras', label: 'Mantras' },
  { to: '/jaap', label: 'Jaap' },
  { to: '/rashifal', label: 'Rashifal' },
  { to: '/music', label: 'Music' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAppState();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <img
            src="/images/dainikmantra-logo.png"
            alt="DainikMantra — हर दिन, हर मंत्र, हर आस्था।"
            className="brand-logo-img"
          />
        </Link>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          {HEADER_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            to={user ? '/profile' : '/auth'}
            className="btn btn-outline btn-sm"
            onClick={() => setMenuOpen(false)}
          >
            <User size={18} />
            <span className="desktop-auth-label">{user ? user.fullName : 'Login / Profile'}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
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
              <span>{item.label}</span>
            </NavLink>
          ))}
          <NavLink
            to={user ? '/profile' : '/auth'}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>{user ? `Profile (${user.fullName})` : 'Login / Register'}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
