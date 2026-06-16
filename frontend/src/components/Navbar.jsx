import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onAboutClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => setMobileOpen(false), [location]);

  const isHome = location.pathname === '/';

  const handleAbout = (e) => {
    e.preventDefault();
    if (isHome && onAboutClick) {
      onAboutClick(e);
    } else {
      navigate('/#about');
      setTimeout(() => {
        const el = document.getElementById('about');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 68, padding: '0 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrolled ? 'rgba(255,254,249,0.98)' : 'rgba(255,254,249,0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        boxShadow: scrolled ? 'var(--shadow-md)' : 'none',
        transition: 'all 0.3s',
      }}>
        {/* Brand */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 26 }}>⚒️</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--earth)' }}>
            Kaam<span style={{ color: 'var(--saffron)' }}>Connect</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Link to="/search" style={{
            padding: '8px 14px', borderRadius: 'var(--r-sm)',
            color: location.pathname === '/search' ? 'var(--saffron)' : 'var(--gray-warm)',
            fontSize: 14, fontWeight: 500, textDecoration: 'none', transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--sand)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >🔍 Find Workers</Link>

          <a href="#about" onClick={handleAbout} style={{
            padding: '8px 14px', borderRadius: 'var(--r-sm)',
            color: 'var(--gray-warm)', fontSize: 14, fontWeight: 500,
            textDecoration: 'none', transition: 'all 0.2s', cursor: 'pointer',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--sand)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >About</a>

          {user ? (
            <>
              <Link to="/dashboard" style={{
                padding: '8px 14px', borderRadius: 'var(--r-sm)',
                color: location.pathname === '/dashboard' ? 'var(--saffron)' : 'var(--gray-warm)',
                fontSize: 14, fontWeight: 500, textDecoration: 'none', transition: 'all 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--sand)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >Dashboard</Link>

              {/* User chip */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '5px 12px', background: 'var(--saffron-pale)',
                borderRadius: 'var(--r-sm)', border: '1px solid rgba(247,148,29,0.2)',
                marginLeft: 4,
              }}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--saffron), var(--saffron-light))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, color: 'white', fontWeight: 700,
                }}>{user.fullName?.[0]?.toUpperCase()}</div>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--earth)' }}>
                  {user.fullName?.split(' ')[0]}
                </span>
                <span style={{
                  fontSize: 10, padding: '2px 7px', borderRadius: 10, fontWeight: 700,
                  background: user.role === 'admin' ? '#FEE2E2' : user.role === 'labor' ? '#D1FAE5' : '#DBEAFE',
                  color: user.role === 'admin' ? '#991B1B' : user.role === 'labor' ? '#065F46' : '#1E40AF',
                }}>{user.role?.toUpperCase()}</span>
              </div>
              <button className="btn btn-outline btn-sm" onClick={logout} style={{ marginLeft: 4 }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ padding: '8px 14px', borderRadius: 'var(--r-sm)', color: 'var(--gray-warm)', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--sand)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >Login</Link>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/register')} style={{ marginLeft: 4 }}>
                Get Started →
              </button>
            </>
          )}
        </div>
      </nav>

      <style>{`
        @media (max-width: 768px) {
          nav { padding: 0 20px !important; }
        }
      `}</style>
    </>
  );
}
