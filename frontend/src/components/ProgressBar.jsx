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
          marginBottom: '0.35rem',
          fontSize: '0.85rem',
          fontWeight: 700,
        }}>
          <span style={{ color: 'var(--text-muted)' }}>Progress</span>
          <span style={{ color: 'var(--accent-orange)' }}>{safePercentage}%</span>
        </div>
      )}
      <div style={{
        width: '100%',
        height,
        backgroundColor: '#262626',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <div style={{
          height: '100%',
          width: `${safePercentage}%`,
          backgroundColor: safePercentage === 100 ? '#10B981' : 'var(--accent-orange)',
          borderRadius: 'var(--radius-sm)',
          transition: 'width 0.4s ease-in-out',
        }} />
      </div>
    </div>
  );
};

export default ProgressBar;
