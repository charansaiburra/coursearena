import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import {
  LayoutDashboard,
  BookOpen,
  CheckCircle,
  Award,
  ArrowRight,
  TrendingUp,
  User,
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

  if (loading) return <LoadingSpinner text="Generating Your Student Dashboard..." />;
  if (error || !dashboard) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--danger)' }}>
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
      <div className="glass-card glow-effect" style={{
        padding: '2.5rem 2rem',
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.15) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div>
          <div className="badge badge-accent" style={{ marginBottom: '0.5rem' }}>
            <Sparkles size={14} /> Student Dashboard Overview
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
            Welcome back, {user ? user.name : 'Student'}! 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.35rem' }}>
            Track your course enrollments, lesson completions, and learning progress.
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
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
              Enrolled Courses
            </span>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(99, 102, 241, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-indigo)'
            }}>
              <BookOpen size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
            {totalEnrolledCourses}
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
              Lessons Completed
            </span>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--success)'
            }}>
              <CheckCircle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
            {totalCompletedLessons}
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
              Overall Completion Rate
            </span>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(6, 182, 212, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-cyan)'
            }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
            {overallPercentage}%
          </div>
        </div>
      </div>

      {/* Active Course Progress Table / Grid */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{
          fontSize: '1.3rem',
          fontWeight: 700,
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Award size={20} color="var(--accent-indigo)" />
          Course Progress Breakdown
        </h2>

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
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    display: 'grid',
                    gridTemplateColumns: '1fr 220px 140px',
                    gap: '1.5rem',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{title}</h3>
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
