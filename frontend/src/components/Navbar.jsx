import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  Layers,
  Code2,
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  User,
  LogIn,
  UserPlus,
  Menu,
  X
} from 'lucide-react';

export const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header style={{
      backgroundColor: 'var(--bg-card)',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Brand Area with Tagline */}
        <Link to="/courses" style={{
          textDecoration: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.1rem'
        }} onClick={() => setMobileOpen(false)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '28px',
              height: '28px',
              backgroundColor: 'var(--accent-orange)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1rem'
            }}>
              CA
            </div>
            <span style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.4rem',
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '0.04em'
            }}>
              COURSE<span style={{ color: 'var(--accent-orange)' }}>ARENA</span>
            </span>
          </div>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            fontWeight: 600,
            letterSpacing: '0.02em',
            paddingLeft: '2.2rem'
          }}>
            Learn Today. Build Tomorrow.
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }} className="desktop-nav">
          <Link to="/courses" style={{
            color: isActive('/courses') ? 'var(--accent-orange)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            borderBottom: isActive('/courses') ? '2px solid var(--accent-orange)' : '2px solid transparent',
          }}>
            <BookOpen size={16} />
            <span>Courses</span>
          </Link>

          <Link to="/learning-paths" style={{
            color: isActive('/learning-paths') ? 'var(--accent-orange)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            borderBottom: isActive('/learning-paths') ? '2px solid var(--accent-orange)' : '2px solid transparent',
          }}>
            <Layers size={16} />
            <span>Learning Paths</span>
          </Link>

          <Link to="/practice" style={{
            color: isActive('/practice') ? 'var(--accent-orange)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            borderBottom: isActive('/practice') ? '2px solid var(--accent-orange)' : '2px solid transparent',
          }}>
            <Code2 size={16} />
            <span>Practice</span>
          </Link>

          <Link to="/career-arena" style={{
            color: isActive('/career-arena') ? 'var(--accent-orange)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            borderBottom: isActive('/career-arena') ? '2px solid var(--accent-orange)' : '2px solid transparent',
          }}>
            <Briefcase size={16} />
            <span>Career Arena</span>
          </Link>

          {token && (
            <>
              <Link to="/my-courses" style={{
                color: isActive('/my-courses') ? 'var(--accent-orange)' : 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 0.6rem',
                borderRadius: 'var(--radius-sm)',
                borderBottom: isActive('/my-courses') ? '2px solid var(--accent-orange)' : '2px solid transparent',
              }}>
                <GraduationCap size={16} />
                <span>My Learning</span>
              </Link>

              <Link to="/dashboard" style={{
                color: isActive('/dashboard') ? 'var(--accent-orange)' : 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 0.6rem',
                borderRadius: 'var(--radius-sm)',
                borderBottom: isActive('/dashboard') ? '2px solid var(--accent-orange)' : '2px solid transparent',
              }}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
            </>
          )}
        </nav>

        {/* User Auth Info / Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-black)',
                border: '1px solid var(--border-color)',
                fontSize: '0.875rem',
                color: 'var(--text-secondary)'
              }}>
                <User size={14} color="var(--accent-orange)" />
                <span style={{ fontWeight: 700 }}>{user ? user.name : 'Student'}</span>
              </div>

              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}>
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.875rem' }}>
                <LogIn size={14} />
                <span>Login</span>
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.875rem' }}>
                <UserPlus size={14} />
                <span>Register</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="mobile-nav-toggle"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'none',
              padding: '0.4rem'
            }}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: 'var(--bg-dark-gray)',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }} className="mobile-drawer">
          <Link to="/courses" onClick={() => setMobileOpen(false)} style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>Courses</Link>
          <Link to="/learning-paths" onClick={() => setMobileOpen(false)} style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>Learning Paths</Link>
          <Link to="/practice" onClick={() => setMobileOpen(false)} style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>Practice</Link>
          <Link to="/career-arena" onClick={() => setMobileOpen(false)} style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>Career Arena</Link>
          {token && (
            <>
              <Link to="/my-courses" onClick={() => setMobileOpen(false)} style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>My Learning</Link>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>Dashboard</Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: block !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
