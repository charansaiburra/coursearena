import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { GraduationCap, BookOpen, ArrowRight } from 'lucide-react';

export const MyCourses = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        setLoading(true);
        const data = await apiFetch('/dashboard');
        setDashboardData(data);
      } catch (err) {
        setError(err.message || 'Failed to load your enrolled courses');
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, []);

  if (loading) return <LoadingSpinner text="Fetching Your Enrolled Courses..." />;

  const enrolledCourses = dashboardData ? dashboardData.enrolledCourses : [];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <GraduationCap size={22} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>My Learning Workspace</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Continue learning where you left off
            </p>
          </div>
        </div>
      </div>

      {error ? (
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
          {error}
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div className="glass-card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <BookOpen size={56} style={{ color: 'var(--accent-indigo)', marginBottom: '1rem', opacity: 0.7 }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>No Enrollments Yet</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0.5rem auto 1.5rem auto' }}>
            You haven't enrolled in any courses yet. Browse our course catalog to start learning today!
          </p>
          <Link to="/courses" className="btn btn-primary" style={{ padding: '0.8rem 1.75rem' }}>
            <span>Explore Courses</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            Enrolled Courses ({enrolledCourses.length})
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}>
            {enrolledCourses.map(item => (
              <CourseCard
                key={item.id || item.slug}
                course={{
                  id: item.id || item.courseId,
                  title: item.title || item.courseTitle,
                  slug: item.slug || item.courseSlug,
                  description: item.description,
                  thumbnailUrl: item.thumbnailUrl
                }}
                isEnrolled={true}
                progress={item}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
