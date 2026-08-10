import React from 'react';
import { Link } from 'react-router-dom';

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
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '2.5rem',
        marginBottom: '2rem',
      }}>
        {/* Brand Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <div style={{
              width: '24px',
              height: '24px',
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
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.04em' }}>
              COURSE<span style={{ color: 'var(--accent-orange)' }}>ARENA</span>
            </span>
          </div>
          <p style={{ color: 'var(--accent-orange)', fontSize: '0.9rem', fontStyle: 'italic', fontWeight: 600 }}>
            Learn Today. Build Tomorrow.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.4rem', lineHeight: 1.5 }}>
            Production-grade learning platform for students, developers, and career preparation.
          </p>
        </div>

        {/* Links Column */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.75rem' }}>Platform</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
            <li><Link to="/courses" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Courses</Link></li>
            <li><Link to="/learning-paths" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Learning Paths</Link></li>
            <li><Link to="/practice" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Practice</Link></li>
            <li><Link to="/career-arena" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Career Arena</Link></li>
            <li><Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Student Dashboard</Link></li>
          </ul>
        </div>

        {/* Tech Stack Column */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.75rem' }}>Technology</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <li>React & Vite</li>
            <li>Spring Boot 3.5 & Java 25</li>
            <li>JWT Authentication</li>
            <li>SQL & MySQL</li>
          </ul>
        </div>
      </div>

      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        paddingTop: '1.5rem',
        borderTop: '1px solid #262626',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        fontSize: '0.85rem',
        color: 'var(--text-muted)'
      }}>
        <p>© 2026 CourseArena. All rights reserved.</p>
        <p>Learn Today. Build Tomorrow.</p>
      </div>
    </footer>
  );
};

export default Footer;
