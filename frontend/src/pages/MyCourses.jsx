import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import CourseCard from '../components/CourseCard';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { BookOpen, ArrowRight, AlertTriangle, Trash2, X } from 'lucide-react';

export const MyCourses = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Unenroll Modal state
  const [courseToUnenroll, setCourseToUnenroll] = useState(null);
  const [unenrollLoading, setUnenrollLoading] = useState(false);
  const [unenrollError, setUnenrollError] = useState('');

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

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const handleConfirmUnenroll = async () => {
    if (!courseToUnenroll) return;

    setUnenrollLoading(true);
    setUnenrollError('');

    try {
      await apiFetch(`/enrollments/course/${courseToUnenroll.slug}`, {
        method: 'DELETE',
      });
      setCourseToUnenroll(null);
      await fetchMyCourses();
    } catch (err) {
      setUnenrollError(err.message || 'Failed to remove course enrollment');
    } finally {
      setUnenrollLoading(false);
    }
  };

  if (loading && !dashboardData) return <LoadingSpinner text="Fetching Your Enrolled Courses..." />;

  const enrolledCourses = dashboardData ? dashboardData.enrolledCourses : [];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader
        title="My Learning Workspace"
        subtitle="Access your enrolled courses, monitor your progress, or manage your active enrollments."
        badge="Enrolled Courses"
      />

      {error ? (
        <div className="ca-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
          {error}
        </div>
      ) : enrolledCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No Course Enrollments Yet"
          description="You haven't enrolled in any courses yet. Browse our course catalog to start learning today!"
          action={
            <Link to="/courses" className="btn btn-primary" style={{ padding: '0.8rem 1.75rem' }}>
              <span>Explore Courses</span>
              <ArrowRight size={18} />
            </Link>
          }
        />
      ) : (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}>
            {enrolledCourses.map(item => (
              <CourseCard
                key={item.id || item.slug || item.courseSlug}
                course={{
                  id: item.id || item.courseId,
                  title: item.title || item.courseTitle,
                  slug: item.slug || item.courseSlug,
                  description: item.description,
                  thumbnailUrl: item.thumbnailUrl
                }}
                isEnrolled={true}
                progress={item}
                onUnenroll={(course) => setCourseToUnenroll(course)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Confirmation Modal Dialog for Course Unenrollment */}
      {courseToUnenroll && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.65)',
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          animation: 'fadeIn 0.2s ease forwards'
        }}>
          <div className="ca-card" style={{
            width: '100%',
            maxWidth: '460px',
            padding: '2rem',
            position: 'relative'
          }}>
            <button
              onClick={() => setCourseToUnenroll(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--danger)'
              }}>
                <AlertTriangle size={22} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Remove Course</h3>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              Are you sure you want to remove <strong>{courseToUnenroll.title}</strong> from My Learning?
            </p>

            {unenrollError && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'var(--danger)',
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1rem',
                fontSize: '0.875rem'
              }}>
                {unenrollError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setCourseToUnenroll(null)}
                className="btn btn-secondary"
                disabled={unenrollLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUnenroll}
                className="btn btn-primary"
                disabled={unenrollLoading}
                style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }}
              >
                <Trash2 size={16} />
                <span>{unenrollLoading ? 'Removing...' : 'Confirm Remove'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
