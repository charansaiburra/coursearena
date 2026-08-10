import React from 'react';

export const Footer = () => {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-color)',
      padding: '2rem 1.5rem',
      background: 'rgba(11, 15, 25, 0.95)',
      marginTop: 'auto',
      textAlign: 'center',
      color: 'var(--text-muted)',
      fontSize: '0.875rem'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
        <p>© 2026 CourseArena 2.0. Production Ready MVP Learning Platform.</p>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
          <span>Java 25</span> • <span>Spring Boot 3.5</span> • <span>React 18</span> • <span>JWT Auth</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
