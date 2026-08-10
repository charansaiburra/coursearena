import React from 'react';

export const ProgressBar = ({ percentage = 0, showLabel = true, height = '8px' }) => {
  const safePercentage = Math.min(100, Math.max(0, Math.round(percentage)));

  return (
    <div style={{ width: '100%' }}>
      {showLabel && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.4rem',
          fontSize: '0.85rem',
          fontWeight: 600,
        }}>
          <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
          <span style={{ color: 'var(--accent-cyan)' }}>{safePercentage}%</span>
        </div>
      )}
      <div style={{
        width: '100%',
        height,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '9999px',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <div style={{
          height: '100%',
          width: `${safePercentage}%`,
          background: safePercentage === 100 
            ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' 
            : 'var(--accent-gradient)',
          borderRadius: '9999px',
          transition: 'width 0.5s ease-in-out',
          boxShadow: '0 0 10px rgba(99, 102, 241, 0.5)'
        }} />
      </div>
    </div>
  );
};

export default ProgressBar;
