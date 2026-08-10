import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import {
  BookOpen,
  CheckCircle,
  Circle,
  Play,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle,
  Award
} from 'lucide-react';

export const LessonViewer = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const currentLessonIdParam = searchParams.get('lessonId');

  const fetchLessonsAndProgress = async () => {
    try {
      setLoading(true);
      setError('');

      const [lessonList, progressData] = await Promise.all([
        apiFetch(`/courses/${slug}/lessons`),
        apiFetch(`/courses/${slug}/progress`),
      ]);

      setLessons(lessonList);
      setProgress(progressData);

      if (lessonList.length > 0) {
        let targetLesson = lessonList[0];
        if (currentLessonIdParam) {
          const found = lessonList.find(l => String(l.id) === String(currentLessonIdParam));
          if (found) targetLesson = found;
        }
        setActiveLesson(targetLesson);
      }
    } catch (err) {
      if (err.status === 403) {
        setError('You are not enrolled in this course.');
      } else {
        setError(err.message || 'Failed to load lesson content');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessonsAndProgress();
  }, [slug]);

  useEffect(() => {
    if (lessons.length > 0 && currentLessonIdParam) {
      const found = lessons.find(l => String(l.id) === String(currentLessonIdParam));
      if (found) setActiveLesson(found);
    }
  }, [currentLessonIdParam, lessons]);

  const isCompleted = (lessonId) => {
    return progress && progress.completedLessonIds && progress.completedLessonIds.includes(lessonId);
  };

  const handleSelectLesson = (lesson) => {
    setActiveLesson(lesson);
    setSearchParams({ lessonId: lesson.id });
  };

  const handleMarkComplete = async () => {
    if (!activeLesson) return;

    try {
      setCompleting(true);
      await apiFetch(`/courses/${slug}/lessons/${activeLesson.id}/complete`, {
        method: 'POST',
      });

      setToastMsg(`Lesson "${activeLesson.title}" marked as complete!`);
      setTimeout(() => setToastMsg(''), 3000);

      const updatedProgress = await apiFetch(`/courses/${slug}/progress`);
      setProgress(updatedProgress);
    } catch (err) {
      console.error('Failed to mark lesson complete:', err);
    } finally {
      setCompleting(false);
    }
  };

  const activeIndex = lessons.findIndex(l => l.id === (activeLesson ? activeLesson.id : -1));
  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson = activeIndex >= 0 && activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : null;

  if (loading) return <LoadingSpinner text="Loading Lesson Workspace..." />;

  if (error) {
    return (
      <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
        <h2>{error}</h2>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <Link to={`/courses/${slug}`} className="btn btn-primary">
            <span>View Course Details</span>
          </Link>
          <Link to="/courses" className="btn btn-secondary">
            <ArrowLeft size={16} /> Course Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Navigation Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/my-courses" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--text-muted)',
          textDecoration: 'none',
          fontSize: '0.95rem',
          fontWeight: 700
        }}>
          <ArrowLeft size={16} /> Back to My Courses
        </Link>

        {progress && (
          <div style={{ width: '220px' }}>
            <ProgressBar percentage={progress.completionPercentage} showLabel={true} height="6px" />
          </div>
        )}
      </div>

      {toastMsg && (
        <div style={{
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          color: '#34D399',
          padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          fontSize: '0.9rem',
          fontWeight: 700
        }}>
          <CheckCircle size={18} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '300px 1fr',
        gap: '1.5rem',
        alignItems: 'start'
      }}>
        {/* Left Sidebar: Lesson List */}
        <div className="ca-card" style={{ padding: '1.25rem' }}>
          <h3 style={{
            fontSize: '1.1rem',
            fontWeight: 700,
            marginBottom: '1rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#FFFFFF'
          }}>
            <BookOpen size={18} color="var(--accent-orange)" />
            Syllabus
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {lessons.map((lesson) => {
              const completed = isCompleted(lesson.id);
              const isActive = activeLesson && activeLesson.id === lesson.id;

              return (
                <div
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isActive ? '#1F1F1F' : 'var(--bg-black)',
                    border: isActive
                      ? '1px solid var(--accent-orange)'
                      : '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {completed ? (
                      <CheckCircle size={18} color="var(--success)" />
                    ) : (
                      <Circle size={18} color="var(--text-muted)" />
                    )}
                    <span style={{
                      fontWeight: isActive ? 700 : 600,
                      color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                      fontSize: '0.9rem'
                    }}>
                      {lesson.lessonOrder}. {lesson.title}
                    </span>
                  </div>

                  {isActive && <Play size={14} color="var(--accent-orange)" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Main Viewer */}
        {activeLesson ? (
          <div className="ca-card" style={{ padding: '2.5rem' }}>
            {/* Header */}
            <div style={{
              paddingBottom: '1.5rem',
              marginBottom: '1.5rem',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <span className="badge badge-orange" style={{ marginBottom: '0.5rem' }}>
                  Lesson #{activeLesson.lessonOrder}
                </span>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{activeLesson.title}</h1>
              </div>

              {isCompleted(activeLesson.id) ? (
                <div className="badge badge-green" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                  <Check size={16} /> Completed
                </div>
              ) : (
                <button
                  onClick={handleMarkComplete}
                  disabled={completing}
                  className="btn btn-primary"
                  style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}
                >
                  <Check size={16} />
                  <span>{completing ? 'Saving...' : 'Mark as Complete'}</span>
                </button>
              )}
            </div>

            {/* Lesson Body Content */}
            <div style={{
              lineHeight: 1.8,
              fontSize: '1.1rem',
              color: 'var(--text-secondary)',
              minHeight: '280px',
              whiteSpace: 'pre-line'
            }}>
              {activeLesson.content}
            </div>

            {/* Bottom Navigation */}
            <div style={{
              marginTop: '3rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center'
            }}>
              {prevLesson ? (
                <button
                  onClick={() => handleSelectLesson(prevLesson)}
                  className="btn btn-secondary"
                >
                  <ChevronLeft size={18} />
                  <span>Prev: {prevLesson.title}</span>
                </button>
              ) : <div />}

              {nextLesson ? (
                <button
                  onClick={() => handleSelectLesson(nextLesson)}
                  className="btn btn-primary"
                >
                  <span>Next: {nextLesson.title}</span>
                  <ChevronRight size={18} />
                </button>
              ) : (
                <div className="badge badge-green">
                  <Award size={16} /> Course End
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
            <p>Select a lesson from the syllabus on the left.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonViewer;
