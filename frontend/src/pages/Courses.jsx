import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, BookOpen, Sparkles } from 'lucide-react';

export const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [userEnrollments, setUserEnrollments] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { token } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const courseList = await apiFetch('/courses');
        setCourses(courseList);

        if (token) {
          try {
            const enrollments = await apiFetch('/enrollments');
            setUserEnrollments(enrollments);

            const dash = await apiFetch('/dashboard');
            setDashboardData(dash);
          } catch (e) {
            console.warn('User enrollments failed to load:', e);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load course catalog');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const enrolledSlugsMap = new Map();
  userEnrollments.forEach(e => enrolledSlugsMap.set(e.courseSlug, e));

  const progressMap = new Map();
  if (dashboardData && dashboardData.enrolledCourses) {
    dashboardData.enrolledCourses.forEach(c => progressMap.set(c.slug || c.courseSlug, c));
  }

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(search.toLowerCase()) ||
    course.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero Header */}
      <div className="glass-card glow-effect" style={{
        padding: '3rem 2rem',
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.8) 0%, rgba(30, 27, 75, 0.4) 100%)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="badge badge-accent" style={{ marginBottom: '1rem' }}>
          <Sparkles size={14} /> Explore Learning Paths
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '0.75rem' }}>
          Master Industry Skills with <span style={{
            background: 'var(--accent-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>CourseArena</span>
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          maxWidth: '650px',
          margin: '0 auto 2rem auto',
          fontSize: '1.05rem'
        }}>
          Interactive programming courses, text-based lessons, hands-on challenges, and real-time learning progress tracking.
        </p>

        {/* Search Bar */}
        <div style={{
          maxWidth: '480px',
          margin: '0 auto',
          position: 'relative'
        }}>
          <Search size={20} style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
          <input
            type="text"
            className="form-input"
            style={{
              paddingLeft: '3rem',
              paddingRight: '1rem',
              paddingTop: '0.85rem',
              paddingBottom: '0.85rem',
              borderRadius: '9999px',
              background: 'rgba(15, 23, 42, 0.8)',
              fontSize: '1rem'
            }}
            placeholder="Search courses (e.g. Java, React, Algorithms)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <LoadingSpinner text="Fetching Course Catalog..." />
      ) : error ? (
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
          {error}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No courses found</h3>
          <p style={{ marginTop: '0.5rem' }}>Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.25rem'
          }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              Available Courses ({filteredCourses.length})
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}>
            {filteredCourses.map(course => {
              const isEnrolled = enrolledSlugsMap.has(course.slug);
              const progress = progressMap.get(course.slug);

              return (
                <CourseCard
                  key={course.id}
                  course={course}
                  isEnrolled={isEnrolled}
                  progress={progress}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
