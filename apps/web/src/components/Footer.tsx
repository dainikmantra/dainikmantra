import { Link } from 'react-router-dom';
import { BRAND } from '@dainikmantra/shared';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" style={{ display: 'inline-block', marginBottom: 12 }}>
              <img
                src="/images/dainikmantra-logo.png"
                alt="DainikMantra"
                style={{ height: 64, width: 'auto', objectFit: 'contain' }}
              />
            </Link>
            <p className="font-hindi" style={{ margin: '0 0 8px', fontWeight: 600, color: 'var(--color-secondary)' }}>
              {BRAND.tagline}
            </p>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-text-muted)', maxWidth: '34ch' }}>
              दैनिक हिंदू पूजा विधि, प्रामाणिक संस्कृत मंत्र, जप साधना, भक्ति संगीत और दैनिक राशिफल के लिए एक सरल आध्यात्मिक मंच।
            </p>
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--color-secondary)' }}>Navigation</h3>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/pooja">Daily Pooja</Link></li>
              <li><Link to="/deities">Deities &amp; Festivals</Link></li>
              <li><Link to="/mantras">Mantra Library</Link></li>
              <li><Link to="/jaap">Jaap Counter</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--color-secondary)' }}>Explore</h3>
            <ul className="footer-links">
              <li><Link to="/rashifal">Daily Rashifal</Link></li>
              <li><Link to="/music">Devotional Music</Link></li>
              <li><Link to="/auth">Login / Register</Link></li>
              <li><Link to="/profile">User Profile</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--color-secondary)' }}>Information</h3>
            <ul className="footer-links">
              <li><Link to="/about">About DainikMantra</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
          <span className="font-hindi">आध्यात्मिक सामग्री केवल श्रद्धा, अध्ययन और दैनिक साधना के लिए है।</span>
        </div>
      </div>
    </footer>
  );
}
