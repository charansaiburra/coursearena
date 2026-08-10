import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '220px',
      gap: '1rem',
      color: 'var(--text-muted)'
    }}>
      <Loader2 className="animate-spin" size={36} style={{ color: 'var(--accent-orange)' }} />
      <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{text}</span>
    </div>
  );
};

export default LoadingSpinner;
