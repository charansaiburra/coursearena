import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '200px',
      gap: '1rem',
      color: 'var(--text-secondary)'
    }}>
      <Loader2 className="animate-spin" size={36} style={{ color: 'var(--accent-indigo)' }} />
      <span>{text}</span>
    </div>
  );
};

export default LoadingSpinner;
