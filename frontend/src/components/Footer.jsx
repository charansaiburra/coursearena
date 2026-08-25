import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Share2, MessageCircle, Heart, ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--bg-card)',
      borderTop: '1px solid var(--border-color)',
      padding: '3rem 1.5rem 2rem 1.5rem',
      marginTop: 'auto',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '2.5rem',
        marginBottom: '2rem',
      }}>
        {/* Brand Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <div style={{
              width: '26px',
              height: '26px',
              backgroundColor: 'var(--accent-orange)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.85rem'
            }}>
              CA
            </div>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '0.04em' }}>
              COURSE<span style={{ color: 'var(--accent-orange)' }}>ARENA</span>
            </span>
          </div>
          <p style={{ color: 'var(--accent-orange)', fontSize: '0.9rem', fontStyle: 'italic', fontWeight: 600 }}>
            Learn Today. Build Tomorrow.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.4rem', lineHeight: 1.5 }}>
            Production-grade learning platform for computer science, software engineering, and career preparation.
          </p>
        </div>

        {/* Learn Section */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Learn</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
            <li><Link to="/courses" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Courses</Link></li>
            <li><Link to="/learning-paths" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Learning Paths</Link></li>
            <li><Link to="/practice" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Practice</Link></li>
            <li><Link to="/compiler" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Compiler</Link></li>
          </ul>
        </div>

        {/* Career Section */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Career</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
            <li><Link to="/career-arena" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Career Arena</Link></li>
            <li><Link to="/career-arena/project-interview" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Interview Preparation</Link></li>
            <li><Link to="/career-arena/mock-tests" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Mock Tests</Link></li>
          </ul>
        </div>

        {/* Premium Section */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Premium</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
            <li><Link to="/arenapro" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>ArenaPro</Link></li>
            <li><Link to="/arenapro" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Online Classes</Link></li>
          </ul>
        </div>

        {/* Support Section */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Support</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
            <li><Link to="/terms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Help</Link></li>
            <li><Link to="/privacy" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Contact</Link></li>
            <li><Link to="/terms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms & Conditions</Link></li>
            <li><Link to="/privacy" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Social Section */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Social</h4>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} title="GitHub">
              <Globe size={18} /> GitHub
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} title="LinkedIn">
              <Share2 size={18} /> LinkedIn
            </a>
            <a href="https://whatsapp.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} title="WhatsApp">
              <MessageCircle size={18} /> Community
            </a>
          </div>
        </div>
      </div>

      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        paddingTop: '1.5rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        fontSize: '0.85rem',
        color: 'var(--text-muted)'
      }}>
        <p>© 2026 CourseArena. All rights reserved.</p>
        <p style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
          Made with <Heart size={14} color="var(--accent-orange)" fill="var(--accent-orange)" /> for learners.
        </p>
        <p style={{ color: 'var(--accent-orange)', fontWeight: 600 }}>Learn Today. Build Tomorrow.</p>
      </div>
    </footer>
  );
};

export default Footer;
