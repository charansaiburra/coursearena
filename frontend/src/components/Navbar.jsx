import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import {
  BookOpen,
  Layers,
  Code2,
  Terminal,
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  User,
  LogIn,
  UserPlus,
  Menu,
  X,
  Sparkles,
  Settings,
  Flame
} from 'lucide-react';

export const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef(null);

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Close drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  // Close drawer on location change
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <header style={{
      backgroundColor: 'var(--bg-card)',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      boxShadow: 'var(--shadow-sm)'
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
        }} onClick={() => setDrawerOpen(false)}>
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
              color: 'var(--text-primary)',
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
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }} className="desktop-nav" aria-label="Main Navigation">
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

          <Link to="/compiler" style={{
            color: isActive('/compiler') ? 'var(--accent-orange)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            borderBottom: isActive('/compiler') ? '2px solid var(--accent-orange)' : '2px solid transparent',
          }}>
            <Terminal size={16} />
            <span>Compiler</span>
          </Link>

          <Link to="/arenapro" style={{
            color: isActive('/arenapro') ? 'var(--accent-orange)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            borderBottom: isActive('/arenapro') ? '2px solid var(--accent-orange)' : '2px solid transparent',
          }}>
            <Sparkles size={16} color="var(--accent-orange)" />
            <span>ArenaPro</span>
          </Link>

          {token && (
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
          )}
        </nav>

        {/* User Auth / Controls / Hamburger Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ThemeToggle />

          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="desktop-user-pill" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                fontSize: '0.875rem',
                color: 'var(--text-primary)'
              }}>
                <User size={14} color="var(--accent-orange)" />
                <span style={{ fontWeight: 700 }}>{user ? user.name : 'Student'}</span>
              </div>

              <button
                onClick={handleLogout}
                className="btn btn-secondary desktop-logout"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
                aria-label="Logout"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="desktop-auth-btns">
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.875rem' }}>
                <LogIn size={14} />
                <span>Login</span>
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.875rem' }}>
                <UserPlus size={14} />
                <span>Register</span>
              </Link>
            </div>
          )}

          {/* Hamburger Menu Toggle Button (Visible on all viewports for full navigation menu) */}
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="hamburger-btn"
            aria-expanded={drawerOpen}
            aria-label="Toggle Navigation Menu"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.45rem',
              transition: 'all var(--transition-fast)'
            }}
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Hamburger Drawer Menu Overlay */}
      {drawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            top: '60px',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            display: 'flex',
            justifyContent: 'flex-end',
            animation: 'fadeIn 0.2s ease forwards'
          }}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '320px',
              maxWidth: '85vw',
              height: 'calc(100vh - 60px)',
              backgroundColor: 'var(--bg-card)',
              borderLeft: '1px solid var(--border-color)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              overflowY: 'auto',
              boxShadow: 'var(--shadow-lg)'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '0.75rem',
              borderBottom: '1px solid var(--border-color)',
              marginBottom: '0.5rem'
            }}>
              <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Navigation Menu
              </span>
              <button
                onClick={() => setDrawerOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <Link to="/courses" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/courses'))}>
              <BookOpen size={18} /> <span>Courses</span>
            </Link>
            <Link to="/learning-paths" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/learning-paths'))}>
              <Layers size={18} /> <span>Learning Paths</span>
            </Link>
            <Link to="/practice" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/practice'))}>
              <Code2 size={18} /> <span>Practice</span>
            </Link>
            <Link to="/compiler" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/compiler'))}>
              <Terminal size={18} /> <span>Compiler</span>
            </Link>
            <Link to="/career-arena" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/career-arena'))}>
              <Briefcase size={18} /> <span>Career Arena</span>
            </Link>

            {token && (
              <>
                <Link to="/my-courses" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/my-courses'))}>
                  <GraduationCap size={18} /> <span>My Learning</span>
                </Link>
                <Link to="/dashboard" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/dashboard'))}>
                  <LayoutDashboard size={18} /> <span>Dashboard</span>
                </Link>
              </>
            )}

            <div style={{ margin: '0.5rem 0', borderTop: '1px solid var(--border-color)' }} />

            <Link to="/arenapro" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/arenapro'))}>
              <Sparkles size={18} color="var(--accent-orange)" /> <span>ArenaPro</span>
              <span className="badge badge-orange" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>PRO</span>
            </Link>

            {token && (
              <>
                <Link to="/arenapro/dashboard" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(isActive('/arenapro/dashboard'))}>
                  <Sparkles size={18} color="var(--accent-blue)" /> <span>ArenaPro Dashboard</span>
                </Link>
                <Link to="/dashboard" onClick={() => setDrawerOpen(false)} className="drawer-item" style={drawerItemStyle(false)}>
                  <User size={18} /> <span>Profile</span>
                </Link>
              </>
            )}

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.4rem 0.6rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Theme Mode</span>
                <ThemeToggle />
              </div>

              {token ? (
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                >
                  <LogOut size={16} /> <span>Logout</span>
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link to="/login" onClick={() => setDrawerOpen(false)} className="btn btn-secondary" style={{ flex: 1, textAlign: 'center' }}>Login</Link>
                  <Link to="/register" onClick={() => setDrawerOpen(false)} className="btn btn-primary" style={{ flex: 1, textAlign: 'center' }}>Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 840px) {
          .desktop-nav { display: none !important; }
          .desktop-user-pill { display: none !important; }
          .desktop-logout { display: none !important; }
          .desktop-auth-btns { display: none !important; }
        }
      `}</style>
    </header>
  );
};

const drawerItemStyle = (active) => ({
  color: active ? 'var(--accent-orange)' : 'var(--text-primary)',
  backgroundColor: active ? 'var(--accent-orange-light)' : 'transparent',
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: '0.95rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.65rem',
  padding: '0.65rem 0.85rem',
  borderRadius: 'var(--radius-sm)',
  transition: 'all var(--transition-fast)'
});

export default Navbar;
