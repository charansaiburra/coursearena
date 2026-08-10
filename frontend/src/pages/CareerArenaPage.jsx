import React from 'react';
import SectionHeader from '../components/SectionHeader';
import { Briefcase, CheckCircle2 } from 'lucide-react';

export const CareerArenaPage = () => {
  const categories = [
    { title: 'Aptitude', desc: 'Quantitative aptitude, logical reasoning, and data interpretation practice.' },
    { title: 'Coding Rounds', desc: 'Placement-level coding questions and algorithm optimization.' },
    { title: 'SQL & Database', desc: 'Relational database concepts, SQL queries, and normalization questions.' },
    { title: 'Core CS Topics', desc: 'Operating Systems, Computer Networks, DBMS, and Object-Oriented Design.' },
    { title: 'Interview Preparation', desc: 'Technical & HR interview preparation guides with sample responses.' },
    { title: 'Company Preparation', desc: 'Company-specific recruitment process breakdowns and past question patterns.' },
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader
        title="Career Arena"
        subtitle="Prepare for campus placements, technical interview rounds, and engineering hiring assessments."
        badge="Career & Placements"
      />

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        {categories.map((cat, idx) => (
          <div key={idx} className="ca-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent-orange-light)',
                color: 'var(--accent-orange)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Briefcase size={20} />
              </div>
              <span className="badge badge-gray">Coming Soon</span>
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.4rem' }}>{cat.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>{cat.desc}</p>
            </div>
            <button disabled className="btn btn-secondary" style={{ marginTop: 'auto', width: '100%', opacity: 0.6 }}>
              Category In Development
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CareerArenaPage;
