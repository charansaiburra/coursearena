import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, CheckSquare, Trophy, Calendar, Lock } from 'lucide-react';

export const CareerAttemptsPage = () => {
  const { token } = useAuth();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      apiFetch('/career/progress')
        .then(data => setProgress(data))
        .catch(err => console.error('Failed to load career attempts:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) return <LoadingSpinner text="Loading My Career Attempts..." />;

  if (!token) {
    return (
      <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <Lock size={48} color="var(--accent-orange)" style={{ marginBottom: '1rem' }} />
        <h2>Sign In to View Attempt History</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Authenticated users can view their full placement test attempt history and score trends.
        </p>
        <Link to="/login" className="btn btn-primary">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link to="/career-arena" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
        <ArrowLeft size={16} /> Back to Career Arena
      </Link>

      <SectionHeader title="My Placement Attempt History" subtitle="Verified record of your completed placement mock exams and assessment scores." badge="Attempt Log" />

      {!progress || progress.totalTestsAttempted === 0 ? (
        <div className="ca-card" style={{ padding: '3rem', textAlign: 'center', backgroundColor: '#0B0B0B' }}>
          <CheckSquare size={48} style={{ color: 'var(--accent-orange)', marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No mock tests attempted yet.</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            Complete your first Placement Mock Test to track score history and performance analysis.
          </p>
          <Link to="/career-arena/mock-tests" className="btn btn-primary">
            Take a Mock Test Now
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-card)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Mock Tests</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>{progress.totalTestsAttempted}</h3>
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Average Accuracy</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-orange)' }}>{progress.averageScorePercentage}%</h3>
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Best Score</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34D399' }}>{progress.bestScorePercentage}%</h3>
            </div>
          </div>

          <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-card)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF' }}>Recent Assessment History</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Completed placement tests are securely associated with your authenticated CourseArena identity.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <Link to="/career-arena/mock-tests" className="btn btn-primary">Take Another Test</Link>
              <Link to="/career-arena/progress" className="btn btn-secondary">View Career Analytics</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerAttemptsPage;
