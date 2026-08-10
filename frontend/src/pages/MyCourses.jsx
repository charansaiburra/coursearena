import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import CourseCard from '../components/CourseCard';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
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
      <SectionHeader
        title="My Learning Workspace"
        subtitle="Access your enrolled courses and continue learning where you left off."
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
