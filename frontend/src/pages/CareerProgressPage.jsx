import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, TrendingUp, Trophy, CheckCircle2, AlertCircle, BookOpen, Lock, Sparkles } from 'lucide-react';

export const CareerProgressPage = () => {
  const { token } = useAuth();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      apiFetch('/career/progress')
        .then(data => setProgress(data))
        .catch(err => console.error('Failed to load career progress:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) return <LoadingSpinner text="Loading Career Progress & Readiness..." />;

  if (!token) {
    return (
      <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <Lock size={48} color="var(--accent-orange)" style={{ marginBottom: '1rem' }} />
        <h2>Sign In to View Career Progress</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Track your placement mock test scores, topic mastery, and course recommendations.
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

      <SectionHeader title="Career Readiness & Performance Analysis" subtitle="Data-driven evaluation of your placement readiness based on your attempt history." badge="Readiness Analysis" />

      {/* High Level Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tests Attempted</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>{progress ? progress.totalTestsAttempted : 0}</h3>
          </div>
        </div>

        <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Questions Solved</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>{progress ? progress.questionsSolved : 0}</h3>
          </div>
        </div>

        <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
            <Sparkles size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Score</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>{progress ? `${progress.averageScorePercentage}%` : '0%'}</h3>
          </div>
        </div>

        <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
            <Trophy size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Peak Score</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>{progress ? `${progress.bestScorePercentage}%` : '0%'}</h3>
          </div>
        </div>
      </div>

      {/* Strong & Weak Topics Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-card)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#34D399', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} /> Strong Topics (≥70%)
          </h3>
          {progress && progress.strongTopics && progress.strongTopics.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {progress.strongTopics.map((topic, idx) => (
                <span key={idx} className="badge badge-orange">{topic}</span>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Complete more mock tests to identify your strong categories.</p>
          )}
        </div>

        <div className="ca-card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-card)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#F87171', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} /> Topics to Improve (&lt;70%)
          </h3>
          {progress && progress.weakTopics && progress.weakTopics.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {progress.weakTopics.map((topic, idx) => (
                <span key={idx} className="badge badge-gray">{topic}</span>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No weak topics detected yet!</p>
          )}
        </div>
      </div>

      {/* Personalized Course Recommendations */}
      <section>
        <SectionHeader title="Recommended CourseArena Courses" subtitle="Targeted learning recommendations based on your Career Arena assessment scores." badge="Recommendations" />

        {progress && progress.recommendedCourses && progress.recommendedCourses.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {progress.recommendedCourses.map((c, idx) => (
              <div key={idx} className="ca-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-card)' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BookOpen size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF' }}>{c.title}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{c.reason}</p>
                </div>
                <Link to={`/courses/${c.slug}`} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%', fontSize: '0.85rem' }}>
                  Open Course
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="ca-card" style={{ padding: '1.5rem', textAlign: 'center', backgroundColor: '#0B0B0B' }}>
            <p style={{ color: 'var(--text-muted)' }}>Complete placement mock tests to generate personalized course recommendations!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default CareerProgressPage;
