import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { BookOpen, CheckCircle, ArrowRight, ArrowLeft, Lock, Play, AlertCircle, Layers } from 'lucide-react';

export const CourseDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [enrollMsg, setEnrollMsg] = useState('');

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        const courseData = await apiFetch(`/courses/${slug}`);
        setCourse(courseData);

        if (token) {
          try {
            const enrollments = await apiFetch('/enrollments');
            const enrolled = enrollments.some(e => e.courseSlug === slug);
            setIsEnrolled(enrolled);

            if (enrolled) {
              const lessonList = await apiFetch(`/courses/${slug}/lessons`);
              setLessons(lessonList);
            }
          } catch (e) {
            console.warn('Could not fetch enrollment status:', e);
          }
        }
      } catch (err) {
        setError(err.message || 'Course not found');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetails();
  }, [slug, token]);

  const handleEnroll = async () => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      setEnrolling(true);
      setError('');
      await apiFetch('/enrollments', {
        method: 'POST',
        body: JSON.stringify({ courseSlug: slug }),
      });
      setIsEnrolled(true);
      setEnrollMsg('Successfully enrolled! Redirecting to course lessons...');
      setTimeout(() => {
        navigate(`/courses/${slug}/lessons`);
      }, 1200);
    } catch (err) {
      if (err.message && err.message.includes('already enrolled')) {
        setIsEnrolled(true);
        navigate(`/courses/${slug}/lessons`);
      } else {
        setError(err.message || 'Failed to enroll in course');
      }
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Course Overview..." />;
  if (error || !course) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
        <h2>{error || 'Course not found'}</h2>
        <Link to="/courses" className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link to="/courses" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        fontSize: '0.9rem',
        fontWeight: 600
      }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      {/* Header Banner */}
      <div className="glass-card glow-effect" style={{
        padding: '2.5rem',
        display: 'grid',
        gridTemplateColumns: '1fr 300px',
        gap: '2rem',
        alignItems: 'center'
      }}>
        <div>
          <div className="badge badge-accent" style={{ marginBottom: '0.75rem' }}>
            <Layers size={14} /> Full Course Access
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem', color: '#fff' }}>
            {course.title}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            {course.description}
          </p>

          {enrollMsg && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#6ee7b7',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <CheckCircle size={18} />
              <span>{enrollMsg}</span>
            </div>
          )}

          {isEnrolled ? (
            <Link to={`/courses/${slug}/lessons`} className="btn btn-success" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
              <span>Go to Lessons</span>
              <ArrowRight size={18} />
            </Link>
          ) : (
            <button
              onClick={handleEnroll}
              className="btn btn-primary"
              disabled={enrolling}
              style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
            >
              <span>{enrolling ? 'Enrolling...' : 'Enroll Now — Free'}</span>
              <ArrowRight size={18} />
            </button>
          )}
        </div>

        {/* Thumbnail Preview */}
        <div style={{
          height: '200px',
          borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(168, 85, 247, 0.25) 100%)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {course.thumbnailUrl ? (
            <img src={course.thumbnailUrl} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <BookOpen size={64} style={{ color: 'var(--accent-indigo)' }} />
          )}
        </div>
      </div>

      {/* Syllabus / Lessons Preview */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={20} color="var(--accent-indigo)" />
          Course Curriculum & Lessons
        </h2>

        {isEnrolled && lessons.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {lessons.map(lesson => (
              <Link
                key={lesson.id}
                to={`/courses/${slug}/lessons?lessonId=${lesson.id}`}
                style={{ textDecoration: 'none' }}
              >
                <div style={{
                  padding: '1rem 1.25rem',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: 'rgba(99, 102, 241, 0.15)',
                      color: 'var(--accent-indigo)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.85rem'
                    }}>
                      {lesson.lessonOrder}
                    </div>
                    <span style={{ fontWeight: 600, color: '#fff', fontSize: '1rem' }}>{lesson.title}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)', fontSize: '0.875rem' }}>
                    <Play size={16} /> Start
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div style={{
            padding: '2rem',
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--border-color)',
            textAlign: 'center',
            color: 'var(--text-secondary)'
          }}>
            <Lock size={32} style={{ marginBottom: '0.75rem', opacity: 0.6 }} />
            <p style={{ fontWeight: 600 }}>Lessons are locked</p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Enroll in this course to gain immediate access to all lesson contents and exercises.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
