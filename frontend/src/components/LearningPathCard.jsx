import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Layers, ArrowRight } from 'lucide-react';

export const LearningPathCard = ({ path }) => {
  const { title, description, steps = [], ctaText = 'Explore Path', targetUrl = '/courses', isPopular = false } = path;

  return (
    <div className="ca-card" style={{
      padding: '1.75rem',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      position: 'relative',
      borderColor: isPopular ? 'var(--accent-orange)' : 'var(--border-color)',
    }}>
      {isPopular && (
        <div style={{
          position: 'absolute',
          top: '-12px',
          right: '16px',
        }} className="badge badge-orange">
          Popular Choice
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--accent-orange-light)',
          color: 'var(--accent-orange)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Layers size={20} />
        </div>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.25rem', flex: 1 }}>
        {description}
      </p>

      {/* Step Flow Visualization */}
      {steps.length > 0 && (
        <div style={{
          padding: '1rem',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '1.25rem'
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-orange)', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
            LEARNING SEQUENCE
          </span>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)'
          }}>
            {steps.map((step, idx) => (
              <React.Fragment key={idx}>
                <span style={{
                  padding: '0.2rem 0.5rem',
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}>
                  {step}
                </span>
                {idx < steps.length - 1 && (
                  <ChevronRight size={14} style={{ color: 'var(--accent-orange)' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: 'auto' }}>
        <Link to={targetUrl} className="btn btn-primary" style={{ width: '100%' }}>
          <span>{ctaText}</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
};

export default LearningPathCard;
