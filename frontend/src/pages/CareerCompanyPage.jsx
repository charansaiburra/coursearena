import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { Building2, ArrowLeft, CheckCircle2, ArrowRight, ShieldAlert } from 'lucide-react';

const COMPANIES = [
  'TCS', 'Infosys', 'Cognizant', 'Accenture', 'Wipro', 'Capgemini',
  'Deloitte', 'Coforge', 'Tech Mahindra', 'HCLTech', 'IBM', 'Amazon',
  'Microsoft', 'Google', 'Oracle', 'JPMorgan Chase'
];

export const CareerCompanyPage = () => {
  const { company } = useParams();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (company) {
      setLoading(true);
      apiFetch(`/career/questions/company/${company}`)
        .then(data => setQuestions(data))
        .catch(err => console.error('Failed to load company track questions:', err))
        .finally(() => setLoading(false));
    }
  }, [company]);

  // Specific Company Preparation Track View
  if (company) {
    if (loading) return <LoadingSpinner text={`Loading ${company} Preparation Track...`} />;

    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <Link to="/career-arena/companies" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
          <ArrowLeft size={16} /> Back to All Company Tracks
        </Link>

        <div className="ca-card" style={{ padding: '2rem', backgroundColor: 'var(--bg-card)' }}>
          <span className="badge badge-orange" style={{ marginBottom: '0.5rem' }}>{company} Preparation Track</span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.5rem' }}>
            {company} Technical Preparation Track
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Curated CourseArena original practice questions organized for {company} technical rounds.
          </p>
        </div>

        {questions.length === 0 ? (
          <div className="ca-card" style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)' }}>No company-specific questions tagged yet. Explore general Aptitude, Technical, and Core CS tracks.</p>
            <Link to="/career-arena" className="btn btn-secondary" style={{ marginTop: '1rem', display: 'inline-block' }}>
              Explore Career Arena
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {questions.map((q, idx) => (
              <div key={q.id} className="ca-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="badge badge-orange">{q.category}</span>
                  <span className="badge badge-gray">{q.topic}</span>
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF' }}>{idx + 1}. {q.questionText}</h3>
                <div style={{ padding: '0.75rem 1rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#34D399', fontSize: '0.9rem' }}>
                  <strong>Correct Answer: Option {q.correctOption}</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{q.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // All Company Tracks List View
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link to="/career-arena" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
        <ArrowLeft size={16} /> Back to Career Arena
      </Link>

      <SectionHeader title="Company Preparation Tracks" subtitle="Targeted technical and aptitude practice tracks for top IT and Tech employers." badge="16 Tracks" />

      <div style={{ padding: '1rem 1.25rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <ShieldAlert size={20} color="var(--accent-orange)" style={{ flexShrink: 0 }} />
        <span>
          <strong>Notice:</strong> These are CourseArena original preparation tracks organized for placement preparation. CourseArena is not officially affiliated with or endorsed by any listed company.
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.25rem' }}>
        {COMPANIES.map((name, idx) => (
          <div key={idx} className="ca-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-card)' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyCenter: 'center' }}>
              <Building2 size={22} style={{ margin: 'auto' }} />
            </div>

            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.25rem' }}>{name}</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Preparation Track</span>
            </div>

            <Link to={`/career-arena/companies/${encodeURIComponent(name)}`} className="btn btn-secondary" style={{ width: '100%', fontSize: '0.85rem', marginTop: 'auto' }}>
              <span>Start Track</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CareerCompanyPage;
