import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import {
  BookOpen,
  CheckCircle,
  Award,
  ArrowRight,
  TrendingUp,
  Sparkles
} from 'lucide-react';

export const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const data = await apiFetch('/dashboard');
        setDashboard(data);
      } catch (err) {
        setError(err.message || 'Failed to load student dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner text="Loading Student Dashboard..." />;
  if (error || !dashboard) {
    return (
      <div className="ca-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--danger)' }}>
        <h2>{error || 'Dashboard unavailable'}</h2>
      </div>
    );
  }

  const { user, totalEnrolledCourses, totalCompletedLessons, enrolledCourses } = dashboard;

  const totalLessonsAcrossCourses = enrolledCourses.reduce((acc, c) => acc + (c.totalLessons || 0), 0);
  const overallPercentage = totalLessonsAcrossCourses > 0
    ? Math.round((totalCompletedLessons / totalLessonsAcrossCourses * 100) * 10) / 10
    : 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Banner */}
      <div className="ca-card" style={{
        padding: '2.5rem 2rem',
        backgroundColor: 'var(--bg-card)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <span className="badge badge-orange" style={{ marginBottom: '0.5rem' }}>
            <Sparkles size={14} /> Student Dashboard
          </span>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Welcome back, {user ? user.name : 'Student'}! 👋
          </h1>
          <p style={{ color: 'var(--accent-orange)', fontSize: '0.95rem', fontStyle: 'italic', fontWeight: 600, marginTop: '0.25rem' }}>
            "Learn Today. Build Tomorrow."
          </p>
        </div>

        <Link to="/courses" className="btn btn-primary" style={{ padding: '0.8rem 1.5rem' }}>
          <span>Explore Catalog</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Metrics Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.25rem'
      }}>
        {/* Metric 1 */}
        <div className="ca-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 700 }}>
              Enrolled Courses
            </span>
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
              <BookOpen size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {totalEnrolledCourses}
          </div>
        </div>

        {/* Metric 2 */}
        <div className="ca-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 700 }}>
              Lessons Completed
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CheckCircle size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {totalCompletedLessons}
          </div>
        </div>

        {/* Metric 3 */}
        <div className="ca-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 700 }}>
              Overall Completion Rate
            </span>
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
              <TrendingUp size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {overallPercentage}%
          </div>
        </div>
      </div>

      {/* Active Course Progress Breakdown */}
      <div className="ca-card" style={{ padding: '2rem' }}>
        <SectionHeader
          title="Course Progress Breakdown"
          subtitle="Detailed completion breakdown across your enrolled technologies."
          badge="Learning Analytics"
        />

        {enrolledCourses.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p>You have not enrolled in any courses yet.</p>
            <Link to="/courses" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Enroll in a Course
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {enrolledCourses.map((c) => {
              const slug = c.slug || c.courseSlug;
              const title = c.title || c.courseTitle;
              const completed = c.completedLessons || 0;
              const total = c.totalLessons || 0;
              const percentage = c.completionPercentage || 0;

              return (
                <div
                  key={c.id || slug}
                  style={{
                    padding: '1.25rem',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'grid',
                    gridTemplateColumns: '1fr 200px 140px',
                    gap: '1.5rem',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {completed} of {total} lessons completed
                    </p>
                  </div>

                  <div>
                    <ProgressBar percentage={percentage} showLabel={true} />
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <Link
                      to={`/courses/${slug}/lessons`}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    >
                      <span>{completed > 0 ? 'Resume' : 'Start'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
