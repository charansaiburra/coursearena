import React from 'react';

export const SectionHeader = ({ title, subtitle, badge, action }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '0.4rem',
      marginBottom: '1.5rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {badge && <span className="badge badge-orange">{badge}</span>}
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h2>
        </div>
        {action && <div>{action}</div>}
      </div>
      {subtitle && (
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '720px' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
