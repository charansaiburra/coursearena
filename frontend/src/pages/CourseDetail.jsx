import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import {
  BookOpen,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Lock,
  Play,
  AlertCircle,
  Code2,
  FileCode2,
  FileText,
  Check,
  HelpCircle,
  Sparkles,
  Compass,
  Database,
  CheckSquare
} from 'lucide-react';

export const CourseDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [enrollMsg, setEnrollMsg] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Related Practice Data State
  const [relatedCoding, setRelatedCoding] = useState([]);
  const [relatedSql, setRelatedSql] = useState([]);
  const [relatedMcqs, setRelatedMcqs] = useState([]);
  const [courseQuiz, setCourseQuiz] = useState(null);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        const courseData = await apiFetch(`/courses/${slug}`);
        setCourse(courseData);

        // Fetch Practice & Quiz items related to this course category / slug
        try {
          const [codingList, sqlList, mcqList, quizList] = await Promise.all([
            apiFetch('/practice/coding'),
            apiFetch('/practice/sql'),
            apiFetch('/practice/mcq'),
            apiFetch(`/quizzes?courseSlug=${slug}`)
          ]);

          setRelatedCoding(codingList.filter(p => p.category.toLowerCase().includes(courseData.title.toLowerCase()) || courseData.title.toLowerCase().includes(p.category.toLowerCase())));
          setRelatedSql(sqlList.filter(p => courseData.title.toLowerCase().includes('sql') || courseData.category === 'Databases'));
          setRelatedMcqs(mcqList.filter(m => m.category.toLowerCase() === courseData.title.toLowerCase() || courseData.title.toLowerCase().includes(m.category.toLowerCase())));
          if (quizList && quizList.length > 0) {
            setCourseQuiz(quizList[0]);
          }
        } catch (e) {
          console.warn('Could not fetch practice items:', e);
        }

        if (token) {
          try {
            const enrollments = await apiFetch('/enrollments');
            const enrolled = enrollments.some(e => e.courseSlug === slug);
            setIsEnrolled(enrolled);

            if (enrolled) {
              const [lessonList, progressData] = await Promise.all([
                apiFetch(`/courses/${slug}/lessons`),
                apiFetch(`/courses/${slug}/progress`),
              ]);
              setLessons(lessonList);
              setProgress(progressData);
            }
          } catch (e) {
            console.warn('Could not fetch enrollment status or progress:', e);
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
      setEnrollMsg('Successfully enrolled! Opening course lessons...');
      setTimeout(() => {
        navigate(`/courses/${slug}/lessons`);
      }, 1000);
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
      <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
        <h2>{error || 'Course not found'}</h2>
        <Link to="/courses" className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const category = course.category || 'General';
  const difficulty = course.difficulty || 'Beginner';

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link to="/courses" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        color: 'var(--text-muted)',
        textDecoration: 'none',
        fontSize: '0.95rem',
        fontWeight: 700
      }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      {/* Hero Header Banner */}
      <div className="ca-card" style={{
        padding: '2.5rem',
        display: 'grid',
        gridTemplateColumns: '1fr 280px',
        gap: '2rem',
        alignItems: 'center',
        backgroundColor: 'var(--bg-card)'
      }}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span className="badge badge-orange">{category}</span>
            <span className="badge badge-gray">{difficulty} Level</span>
          </div>

          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem', color: '#FFFFFF' }}>
            {course.title}
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            {course.description}
          </p>

          {enrollMsg && (
            <div style={{
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34D399',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <CheckCircle size={18} />
              <span>{enrollMsg}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isEnrolled ? (
              <Link to={`/courses/${slug}/lessons`} className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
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
                <span>{enrolling ? 'Enrolling...' : 'Enroll in Course'}</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Thumbnail Preview Card */}
        <div style={{
          height: '180px',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: '#0B0B0B',
          border: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          padding: '1rem'
        }}>
          <BookOpen size={48} style={{ color: 'var(--accent-orange)' }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {lessons.length > 0 ? `${lessons.length} Deep Modules` : 'Structured Curriculum'}
          </span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '0.75rem',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '0.5rem',
        overflowX: 'auto'
      }}>
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'curriculum', label: 'Curriculum' },
          { id: 'examples', label: 'Examples' },
          { id: 'reference', label: 'Reference' },
          { id: 'practice', label: 'Practice' },
          { id: 'quiz', label: 'Quiz' },
          { id: 'progress', label: 'Progress' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.6rem 1.25rem',
              backgroundColor: activeTab === tab.id ? 'var(--accent-orange-light)' : 'transparent',
              color: activeTab === tab.id ? 'var(--accent-orange)' : 'var(--text-secondary)',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent-orange)' : '2px solid transparent',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.95rem'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="ca-card" style={{ padding: '2rem' }}>
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>Course Overview</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7 }}>
                {course.description}
              </p>
            </div>

            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--accent-orange)' }}>
                What You'll Learn
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
                {[
                  `Master fundamental and advanced ${course.title} concepts.`,
                  'Build modular, maintainable, production-ready code.',
                  'Apply best practices, patterns, and security principles.',
                  'Complete hands-on original exercises and a practical capstone project.'
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <Check size={18} style={{ color: 'var(--accent-orange)', flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'curriculum' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Curriculum & Lessons</h2>
            {lessons.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {lessons.map(lesson => (
                  <div
                    key={lesson.id}
                    style={{
                      padding: '1rem 1.25rem',
                      backgroundColor: '#0B0B0B',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--accent-orange-light)',
                        color: 'var(--accent-orange)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.9rem'
                      }}>
                        {lesson.lessonOrder}
                      </div>
                      <div>
                        <span style={{ fontWeight: 700, color: '#FFFFFF', fontSize: '1rem', display: 'block' }}>
                          {lesson.title}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {lesson.content ? lesson.content.substring(0, 90) + '...' : ''}
                        </span>
                      </div>
                    </div>

                    {isEnrolled ? (
                      <Link
                        to={`/courses/${slug}/lessons?lessonId=${lesson.id}`}
                        className="btn btn-primary"
                        style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
                      >
                        <Play size={14} /> Start
                      </Link>
                    ) : (
                      <Lock size={18} color="var(--text-muted)" />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>Enroll to view syllabus lessons.</p>
            )}
          </div>
        )}

        {activeTab === 'examples' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Code Examples</h2>
            {lessons.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {lessons.map(lesson => (
                  <div key={lesson.id} style={{ padding: '1.25rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.5rem' }}>
                      {lesson.title} Example
                    </h3>
                    <pre style={{ backgroundColor: '#171717', padding: '1rem', borderRadius: 'var(--radius-sm)', color: '#F97316', overflowX: 'auto', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                      {lesson.content && lesson.content.includes('Example:')
                        ? lesson.content.split('Example:')[1].split('Key Points:')[0].trim()
                        : `// ${course.title} Code Snippet`}
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>Examples are available in course lessons.</p>
            )}
          </div>
        )}

        {activeTab === 'reference' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Language & API Reference</h2>
            <div style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.5rem' }}>
                {course.title} Core Reference Overview
              </h3>
              <ul style={{ listStyle: 'circle', paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.8 }}>
                <li>Category: <strong>{category}</strong></li>
                <li>Recommended Skill Level: <strong>{difficulty}</strong></li>
                <li>Original Curriculum: <strong>{lessons.length} Modules</strong></li>
                <li>Status: <strong>Production Ready & Enrollable</strong></li>
              </ul>
            </div>
          </div>
        )}

        {/* Dynamic Related Practice Tab */}
        {activeTab === 'practice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Practice This Course</h2>
            {(relatedCoding.length === 0 && relatedSql.length === 0 && relatedMcqs.length === 0) ? (
              <p style={{ color: 'var(--text-muted)' }}>No practice problems available yet for this specific course. Explore the global Practice Arena!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {relatedCoding.map(p => (
                  <div key={p.id} style={{ padding: '1rem 1.25rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge badge-orange">{p.category}</span>
                      <h4 style={{ color: '#FFFFFF', marginTop: '0.2rem' }}>{p.title}</h4>
                    </div>
                    <Link to={`/practice/coding/${p.slug}`} className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>Solve Code</Link>
                  </div>
                ))}

                {relatedSql.map(p => (
                  <div key={p.id} style={{ padding: '1rem 1.25rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge badge-orange">SQL Task</span>
                      <h4 style={{ color: '#FFFFFF', marginTop: '0.2rem' }}>{p.title}</h4>
                    </div>
                    <Link to={`/practice/sql/${p.slug}`} className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>Solve SQL</Link>
                  </div>
                ))}
              </div>
            )}
            <Link to="/practice" className="btn btn-secondary" style={{ marginTop: '0.5rem', alignSelf: 'flex-start' }}>
              Explore Full Practice Arena
            </Link>
          </div>
        )}

        {/* Dynamic Course Quiz Tab */}
        {activeTab === 'quiz' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Course Assessment Quiz</h2>
            {courseQuiz ? (
              <div style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF' }}>{courseQuiz.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{courseQuiz.description}</p>
                </div>
                <Link to={`/practice/quiz/${courseQuiz.id}`} className="btn btn-primary">
                  Start Quiz Assessment
                </Link>
              </div>
            ) : (
              <div>
                <p style={{ color: 'var(--text-muted)' }}>No quiz published yet for this specific course. Take available topic quizzes in the Practice Arena.</p>
                <Link to="/practice/quiz" className="btn btn-secondary" style={{ marginTop: '1rem', display: 'inline-block' }}>
                  Browse All Quizzes
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Your Progress</h2>
            {isEnrolled && progress ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '480px' }}>
                <ProgressBar percentage={progress.completionPercentage} showLabel={true} />
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                  You have completed <strong>{progress.completedLessons}</strong> of <strong>{progress.totalLessons}</strong> lessons.
                </p>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>
                You are not currently enrolled in this course. Enroll to track your lesson progress.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
