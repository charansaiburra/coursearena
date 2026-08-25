import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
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
  Award,
  Search,
  Sparkles,
  Terminal,
  Code2,
  FileCode,
  HelpCircle,
  Compass,
  Lightbulb,
  ExternalLink
} from 'lucide-react';

export const LessonViewer = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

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

  const triggerAiForLesson = () => {
    if (!activeLesson) return;
    window.dispatchEvent(new CustomEvent('open-ai-chat', {
      detail: {
        prompt: `Explain "${activeLesson.title}" and give me a practical tip.`,
        context: {
          courseSlug: slug,
          lessonTitle: activeLesson.title,
          lessonContent: activeLesson.content,
          mode: 'LESSON'
        }
      }
    }));
  };

  const handleTryItYourself = () => {
    if (slug.includes('sql')) {
      navigate('/practice/sql');
    } else if (slug.includes('html') || slug.includes('css') || slug.includes('js') || slug.includes('javascript') || slug.includes('react')) {
      navigate('/compiler');
    } else {
      navigate('/compiler');
    }
  };

  const filteredLessons = lessons.filter(l =>
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.content && l.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeIndex = lessons.findIndex(l => l.id === (activeLesson ? activeLesson.id : -1));
  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson = activeIndex >= 0 && activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : null;

  if (loading) return <LoadingSpinner text="Loading Tutorial Workspace..." />;

  if (error) {
    return (
      <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
        <h2>{error}</h2>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <Link to={`/courses/${slug}`} className="btn btn-blue">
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
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header Controls Bar */}
      <div className="ca-card" style={{ padding: '0.85rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to={`/courses/${slug}`} style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--accent-blue)',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 700
          }}>
            <ArrowLeft size={16} /> Course Overview
          </Link>
          <span style={{ color: 'var(--border-primary)' }}>|</span>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {slug.toUpperCase()} Tutorial Workspace
          </span>
        </div>

        {/* Course Content Search Bar */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search course content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.75rem 0.45rem 2.2rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              outline: 'none'
            }}
          />
        </div>

        {progress && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              {progress.completedCount} / {progress.totalLessons} Lessons
            </span>
            <div style={{ width: '120px' }}>
              <ProgressBar percentage={progress.completionPercentage} showLabel={false} height="6px" />
            </div>
          </div>
        )}
      </div>

      {toastMsg && (
        <div style={{
          backgroundColor: 'var(--light-blue)',
          border: '1px solid var(--accent-blue)',
          color: 'var(--accent-blue)',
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

      {/* Main 3-Column Tutorial Workspace Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '280px 1fr 240px',
        gap: '1.25rem',
        alignItems: 'start'
      }} className="tutorial-layout-grid">

        {/* LEFT COLUMN: Sidebar Navigation */}
        <div className="ca-card" style={{ padding: '1rem', maxHeight: '780px', overflowY: 'auto' }}>
          <h3 style={{
            fontSize: '1rem',
            fontWeight: 700,
            marginBottom: '0.85rem',
            paddingBottom: '0.5rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--text-primary)'
          }}>
            <BookOpen size={16} color="var(--accent-blue)" />
            Course Syllabus ({filteredLessons.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {filteredLessons.map((lesson, idx) => {
              const completed = isCompleted(lesson.id);
              const isActive = activeLesson && activeLesson.id === lesson.id;

              return (
                <div
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson)}
                  style={{
                    padding: '0.6rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isActive ? 'var(--light-blue)' : 'transparent',
                    borderLeft: isActive ? '4px solid var(--accent-blue)' : '4px solid transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease'
                  }}
                  className="lesson-sidebar-item"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 0 }}>
                    {completed ? (
                      <CheckCircle size={15} color="var(--success)" style={{ flexShrink: 0 }} />
                    ) : (
                      <Circle size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    )}
                    <span style={{
                      fontSize: '0.85rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? 'var(--accent-blue)' : 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {lesson.lessonOrder}. {lesson.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER COLUMN: Main Tutorial Content Panel */}
        <div className="ca-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {activeLesson ? (
            <>
              {/* Header Info */}
              <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-orange)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Module {activeLesson.lessonOrder} Tutorial
                  </span>
                  <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                    {activeLesson.title}
                  </h1>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button
                    onClick={triggerAiForLesson}
                    style={{
                      padding: '0.5rem 0.85rem',
                      backgroundColor: 'var(--light-blue)',
                      color: 'var(--accent-blue)',
                      border: '1px solid var(--accent-blue)',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    <Sparkles size={16} color="var(--accent-orange)" />
                    Ask AI
                  </button>

                  <button
                    onClick={handleTryItYourself}
                    style={{
                      padding: '0.5rem 0.85rem',
                      backgroundColor: 'var(--accent-blue)',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    <Code2 size={16} />
                    Try It Yourself
                  </button>
                </div>
              </div>

              {/* Formatted Lesson Tutorial Content */}
              <div style={{
                color: 'var(--text-primary)',
                fontSize: '1rem',
                lineHeight: '1.7',
                whiteSpace: 'pre-wrap'
              }} className="tutorial-content-body">
                {activeLesson.content}
              </div>

              {/* Completion Action Box */}
              <div style={{
                marginTop: '1rem',
                padding: '1.25rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {isCompleted(activeLesson.id) ? (
                    <>
                      <CheckCircle size={22} color="var(--success)" />
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Lesson Completed!</h4>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Your progress has been recorded.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <Compass size={22} color="var(--accent-blue)" />
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Finished reading this lesson?</h4>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Mark as complete to update your course progress.</span>
                      </div>
                    </>
                  )}
                </div>

                {!isCompleted(activeLesson.id) && (
                  <button
                    onClick={handleMarkComplete}
                    disabled={completing}
                    className="btn btn-blue"
                  >
                    <Check size={18} />
                    {completing ? 'Updating...' : 'Mark as Complete'}
                  </button>
                )}
              </div>

              {/* Bottom Lesson Navigation */}
              <div style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-color)'
              }}>
                {prevLesson ? (
                  <button
                    onClick={() => handleSelectLesson(prevLesson)}
                    className="btn btn-secondary"
                  >
                    <ChevronLeft size={18} />
                    <span>Previous: {prevLesson.title}</span>
                  </button>
                ) : <div />}

                {nextLesson ? (
                  <button
                    onClick={() => handleSelectLesson(nextLesson)}
                    className="btn btn-blue"
                  >
                    <span>Next: {nextLesson.title}</span>
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <Link to={`/courses/${slug}`} className="btn btn-primary">
                    <Award size={18} /> Take Course Assessment
                  </Link>
                )}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <BookOpen size={48} color="var(--text-muted)" />
              <h3>Select a lesson from the syllabus to start learning.</h3>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: "On This Page" Summary Outline Panel */}
        <div className="ca-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            On This Page
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-blue)', fontWeight: 600 }}>
              <Lightbulb size={14} color="var(--accent-orange)" />
              <span>Introduction</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={14} color="var(--success)" />
              <span>Learning Objectives</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Code2 size={14} />
              <span>Code Demonstration</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertCircle size={14} color="var(--warning)" />
              <span>Best Practices</span>
            </div>
          </div>

          <div style={{ marginTop: '1rem', padding: '0.85rem', backgroundColor: 'var(--light-blue)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--accent-blue)' }}>
            <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: '0.3rem' }}>
              Need Help?
            </h5>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', marginBottom: '0.6rem' }}>
              Ask CourseArena AI for progressive hints or code explanations.
            </p>
            <button
              onClick={triggerAiForLesson}
              style={{
                width: '100%',
                padding: '0.4rem 0.6rem',
                backgroundColor: 'var(--accent-blue)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.3rem'
              }}
            >
              <Sparkles size={14} color="var(--accent-orange)" />
              Ask AI Assistant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonViewer;
