import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="jaks-nav">
        <Link to="/" className="jaks-logo">JAKS HALL</Link>

        <nav className="jaks-nav-links">
          <NavLink to="/venue">The Venue</NavLink>
          <NavLink to="/experiences">Experiences</NavLink>
          <NavLink to="/gallery">Gallery</NavLink>
          <NavLink to="/packages">Packages</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <Link to="/booking" className="btn-luxury compact">
            <span>Reserve Your Date</span>
            <ArrowUpRight size={14} />
          </Link>
        </nav>

        <button type="button" className="mobile-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={18} />
        </button>
      </header>

      {open && (
        <div className="mobile-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="jaks-logo">JAKS HALL</span>
            <button type="button" className="mobile-menu-btn" style={{ display: 'inline-flex' }} onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/venue" onClick={() => setOpen(false)}>The Venue</Link>
          <Link to="/virtual-tour" onClick={() => setOpen(false)}>3D Virtual Tour</Link>
          <Link to="/experiences" onClick={() => setOpen(false)}>Experiences</Link>
          <Link to="/gallery" onClick={() => setOpen(false)}>Gallery</Link>
          <Link to="/packages" onClick={() => setOpen(false)}>Packages</Link>
          <Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
          <Link to="/booking" className="btn-luxury" onClick={() => setOpen(false)}>Reserve Your Date</Link>
        </div>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="jaks-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="jaks-logo" style={{ marginBottom: 12 }}>JAKS HALL</div>
            <p style={{ color: 'var(--muted)', maxWidth: 360, fontSize: 14 }}>
              Plot #1053, Block L, Mbezi Beach – Africana (near TANESCO), Dar es Salaam, TZ 8267.
              <br />
              Tel: +255 758 888 805 / +255 654 888 444 · Opens 8:30 AM
            </p>
          </div>

          <div>
            <span className="eyebrow">Navigation</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: 'var(--muted)' }}>
              <Link to="/venue">The Venue</Link>
              <Link to="/virtual-tour">3D Virtual Tour</Link>
              <Link to="/experiences">Experiences</Link>
              <Link to="/packages">Packages</Link>
            </div>
          </div>

          <div>
            <span className="eyebrow">Connect & Reserve</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: 'var(--muted)' }}>
              <Link to="/booking">Reserve Your Date</Link>
              <Link to="/contact">Contact & Directions</Link>
              <a href="https://www.instagram.com/jaks_halls1/" target="_blank" rel="noreferrer">
                Instagram (@jaks_halls1)
              </a>
              <Link to="/admin">Management Portal</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} JAKS HALL Mbezi Beach. 4.5 ★ (221 Google Reviews).</span>
          <span>Privacy Policy · Terms of Hospitality</span>
        </div>
      </div>
    </footer>
  );
}