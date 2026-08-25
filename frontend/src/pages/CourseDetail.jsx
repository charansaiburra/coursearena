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
  CheckSquare,
  Terminal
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

  // Course Assessment State
  const [latestAttempt, setLatestAttempt] = useState(null);
  const [assessmentState, setAssessmentState] = useState('PRE_ASSESSMENT'); // PRE_ASSESSMENT | ACTIVE | SUBMITTED
  const [userAnswers, setUserAnswers] = useState({});
  const [submittingAssessment, setSubmittingAssessment] = useState(false);
  const [attemptResult, setAttemptResult] = useState(null);
  const [showReviewMode, setShowReviewMode] = useState(false);
  const [assessmentError, setAssessmentError] = useState('');

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        setError('');
        const courseData = await apiFetch(`/courses/${slug}`);

        if (!courseData || !courseData.slug) {
          setError('Course details are unavailable.');
          return;
        }

        setCourse(courseData);

        // Fetch Practice & Quiz items related to this course category / slug safely
        try {
          const [codingList, sqlList, mcqList, quizList] = await Promise.all([
            apiFetch('/practice/coding').catch(() => []),
            apiFetch('/practice/sql').catch(() => []),
            apiFetch('/practice/mcq').catch(() => []),
            apiFetch(`/quizzes?courseSlug=${slug}`).catch(() => [])
          ]);

          if (Array.isArray(codingList)) {
            setRelatedCoding(codingList.filter(p => p && p.category && courseData.title && (p.category.toLowerCase().includes(courseData.title.toLowerCase()) || courseData.title.toLowerCase().includes(p.category.toLowerCase()))));
          }
          if (Array.isArray(sqlList)) {
            setRelatedSql(sqlList.filter(p => courseData.title && (courseData.title.toLowerCase().includes('sql') || courseData.category === 'Databases')));
          }
          if (Array.isArray(mcqList)) {
            setRelatedMcqs(mcqList.filter(m => m && m.category && courseData.title && (m.category.toLowerCase() === courseData.title.toLowerCase() || courseData.title.toLowerCase().includes(m.category.toLowerCase()))));
          }
          if (Array.isArray(quizList) && quizList.length > 0) {
            setCourseQuiz(quizList[0]);
          }
        } catch (e) {
          console.warn('Could not fetch practice items:', e);
        }

        if (token) {
          try {
            const enrollments = await apiFetch('/enrollments');
            if (Array.isArray(enrollments)) {
              const enrolled = enrollments.some(e => e && e.courseSlug === slug);
              setIsEnrolled(enrolled);

              if (enrolled) {
                const [lessonList, progressData, attemptData] = await Promise.all([
                  apiFetch(`/courses/${slug}/lessons`).catch(() => []),
                  apiFetch(`/courses/${slug}/progress`).catch(() => null),
                  apiFetch(`/quizzes/course/${slug}/my-latest-attempt`).catch(() => null)
                ]);
                setLessons(Array.isArray(lessonList) ? lessonList : []);
                setProgress(progressData);
                setLatestAttempt(attemptData);
              }
            }
          } catch (e) {
            console.warn('Could not fetch enrollment status or progress:', e);
          }
        }
      } catch (err) {
        setError(err.message || 'Unable to load this course');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetails();
  }, [slug, token]);

  const handleSelectAnswer = (questionId, optionKey) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: optionKey
    }));
  };

  const handleSubmitAssessment = async () => {
    if (!courseQuiz || !courseQuiz.id) return;
    setSubmittingAssessment(true);
    setAssessmentError('');

    try {
      const res = await apiFetch(`/quizzes/${courseQuiz.id}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answers: userAnswers })
      });
      setAttemptResult(res);
      setLatestAttempt(res);
      setAssessmentState('SUBMITTED');
    } catch (err) {
      setAssessmentError(err.message || 'Failed to submit course assessment');
    } finally {
      setSubmittingAssessment(false);
    }
  };

  const handleRetryAssessment = () => {
    setUserAnswers({});
    setAttemptResult(null);
    setShowReviewMode(false);
    setAssessmentError('');
    setAssessmentState('ACTIVE');
  };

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
        <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{error || 'Course not found'}</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          The requested course information is currently unavailable or may not exist in the catalog.
        </p>
        <Link to="/courses" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={16} /> Back to Course Catalog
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

          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-primary)' }}>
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

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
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

            {course.title && (course.title.toLowerCase().includes('java') || course.title.toLowerCase().includes('python')) ? (
              <Link
                to={`/compiler?lang=${course.title.toLowerCase().includes('python') ? 'Python' : 'Java'}`}
                className="btn btn-secondary"
                style={{ padding: '0.85rem 1.5rem', fontSize: '1rem' }}
              >
                <Terminal size={16} />
                <span>Open Compiler</span>
              </Link>
            ) : (
              <button
                disabled
                className="btn btn-secondary"
                style={{ padding: '0.85rem 1.5rem', fontSize: '0.9rem', opacity: 0.65, cursor: 'not-allowed' }}
              >
                <Terminal size={16} />
                <span>Compiler support coming soon.</span>
              </button>
            )}
          </div>
        </div>

        {/* Thumbnail Preview Card */}
        <div style={{
          height: '180px',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--bg-secondary)',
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
          { id: 'practice', label: 'Practice' },
          { id: 'assessment', label: 'Assessment' },
          { id: 'progress', label: 'Progress' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.6rem 1.25rem',
              backgroundColor: (activeTab === tab.id || (tab.id === 'assessment' && activeTab === 'quiz')) ? 'var(--accent-orange-light)' : 'transparent',
              color: (activeTab === tab.id || (tab.id === 'assessment' && activeTab === 'quiz')) ? 'var(--accent-orange)' : 'var(--text-secondary)',
              border: 'none',
              borderBottom: (activeTab === tab.id || (tab.id === 'assessment' && activeTab === 'quiz')) ? '2px solid var(--accent-orange)' : '2px solid transparent',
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
                      backgroundColor: 'var(--bg-secondary)',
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
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem', display: 'block' }}>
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
                  <div key={lesson.id} style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                      {lesson.title} Example
                    </h3>
                    <pre style={{ backgroundColor: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-sm)', color: 'var(--accent-orange)', overflowX: 'auto', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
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
            <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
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
                  <div key={p.id} style={{ padding: '1rem 1.25rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge badge-orange">{p.category}</span>
                      <h4 style={{ color: 'var(--text-primary)', marginTop: '0.2rem' }}>{p.title}</h4>
                    </div>
                    <Link to={`/practice/coding/${p.slug}`} className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>Solve Code</Link>
                  </div>
                ))}

                {relatedSql.map(p => (
                  <div key={p.id} style={{ padding: '1rem 1.25rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge badge-orange">SQL Task</span>
                      <h4 style={{ color: 'var(--text-primary)', marginTop: '0.2rem' }}>{p.title}</h4>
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

        {/* Course-Specific Assessment Tab */}
        {(activeTab === 'assessment' || activeTab === 'quiz') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {!courseQuiz ? (
              <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                <HelpCircle size={40} style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                  No Assessment Published Yet
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
                  An assessment has not been published yet for {course.title}. Explore domain practice in the global Practice Arena!
                </p>
                <Link to="/practice" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>Browse Practice Arena</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            ) : assessmentState === 'PRE_ASSESSMENT' ? (
              <div style={{
                padding: '2rem',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="badge badge-orange">Course Assessment</span>
                  {latestAttempt && (
                    <span className={`badge ${latestAttempt.passed ? 'badge-green' : 'badge-orange'}`}>
                      Latest Score: {latestAttempt.percentage}% ({latestAttempt.passed ? 'PASSED' : 'NOT PASSED'})
                    </span>
                  )}
                </div>

                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {courseQuiz.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
                  {courseQuiz.description}
                </p>

                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.5rem',
                  padding: '1rem',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)'
                }}>
                  <div>Questions: <strong style={{ color: 'var(--text-primary)' }}>{courseQuiz.questions ? courseQuiz.questions.length : 5}</strong></div>
                  <div>Estimated Time: <strong style={{ color: 'var(--text-primary)' }}>15 Minutes</strong></div>
                  <div>Passing Score: <strong style={{ color: 'var(--accent-orange)' }}>70%</strong></div>
                </div>

                {/* Enrollment & Authentication Access Protection Checks */}
                {!token ? (
                  <div style={{
                    padding: '1.25rem',
                    backgroundColor: 'rgba(249, 115, 22, 0.08)',
                    border: '1px solid var(--accent-orange)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--accent-orange)' }}>
                      <Lock size={18} />
                      <span>Sign In Required</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Please sign in with your student account to take this course assessment and save your official attempt results.
                    </p>
                    <Link to="/login" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}>
                      Sign In to Take Assessment
                    </Link>
                  </div>
                ) : !isEnrolled ? (
                  <div style={{
                    padding: '1.25rem',
                    backgroundColor: 'rgba(37, 99, 235, 0.08)',
                    border: '1px solid var(--accent-blue)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--accent-blue)' }}>
                      <Lock size={18} />
                      <span>Enrollment Required</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Enrollment is required to take this official course assessment. Please enroll in {course.title} first.
                    </p>
                    <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}>
                      {enrolling ? 'Enrolling...' : 'Enroll in Course to Unlock'}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => setAssessmentState('ACTIVE')}
                      className="btn btn-primary"
                      style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
                    >
                      <Sparkles size={18} />
                      <span>{latestAttempt ? 'Retake Course Assessment' : 'Start Course Assessment'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : assessmentState === 'ACTIVE' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <span className="badge badge-orange">Active Assessment</span>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      {courseQuiz.title}
                    </h3>
                  </div>
                  <button onClick={() => setAssessmentState('PRE_ASSESSMENT')} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                    Exit Assessment
                  </button>
                </div>

                {assessmentError && (
                  <div style={{ padding: '0.85rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.12)', border: '1px solid #EF4444', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}>
                    {assessmentError}
                  </div>
                )}

                {/* Questions List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {courseQuiz.questions.map((q, idx) => (
                    <div key={q.id} style={{
                      padding: '1.5rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-secondary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem'
                    }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {idx + 1}. {q.question}
                      </h4>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {[
                          { key: 'A', text: q.optionA },
                          { key: 'B', text: q.optionB },
                          { key: 'C', text: q.optionC },
                          { key: 'D', text: q.optionD }
                        ].map(opt => (
                          <label
                            key={opt.key}
                            onClick={() => handleSelectAnswer(q.id, opt.key)}
                            style={{
                              padding: '0.75rem 1rem',
                              borderRadius: 'var(--radius-sm)',
                              border: userAnswers[q.id] === opt.key ? '1px solid var(--accent-orange)' : '1px solid var(--border-color)',
                              backgroundColor: userAnswers[q.id] === opt.key ? 'var(--accent-orange-light)' : 'var(--bg-card)',
                              color: userAnswers[q.id] === opt.key ? 'var(--accent-orange)' : 'var(--text-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.75rem',
                              cursor: 'pointer',
                              fontWeight: userAnswers[q.id] === opt.key ? 700 : 500,
                              fontSize: '0.925rem',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <span style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              backgroundColor: userAnswers[q.id] === opt.key ? 'var(--accent-orange)' : 'var(--bg-secondary)',
                              color: userAnswers[q.id] === opt.key ? '#FFFFFF' : 'var(--text-muted)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.8rem'
                            }}>
                              {opt.key}
                            </span>
                            <span>{opt.text}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <button
                    onClick={handleSubmitAssessment}
                    disabled={submittingAssessment || Object.keys(userAnswers).length === 0}
                    className="btn btn-primary"
                    style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
                  >
                    <span>{submittingAssessment ? 'Evaluating Answers...' : 'Submit Assessment'}</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ) : (
              /* SUBMITTED RESULTS STATE */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{
                  padding: '2rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: attemptResult.passed ? 'rgba(16, 185, 129, 0.08)' : 'rgba(249, 115, 22, 0.08)',
                  border: attemptResult.passed ? '1px solid #10B981' : '1px solid var(--accent-orange)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <span className={`badge ${attemptResult.passed ? 'badge-green' : 'badge-orange'}`} style={{ marginBottom: '0.5rem' }}>
                        {attemptResult.passed ? 'PASSED ASSESSMENT' : 'ASSESSMENT NOT PASSED'}
                      </span>
                      <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        Assessment Results
                      </h2>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '2.2rem', fontWeight: 800, color: attemptResult.passed ? 'var(--success)' : 'var(--accent-orange)' }}>
                        {attemptResult.percentage}%
                      </div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Score: {attemptResult.score} / {attemptResult.totalQuestions} (Passing: 70%)
                      </span>
                    </div>
                  </div>

                  {attemptResult.aiRecommendation && (
                    <div style={{
                      padding: '1rem 1.25rem',
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      fontSize: '0.925rem',
                      color: 'var(--text-secondary)'
                    }}>
                      <Sparkles size={20} style={{ color: 'var(--accent-orange)', flexShrink: 0 }} />
                      <span>{attemptResult.aiRecommendation}</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => setShowReviewMode(!showReviewMode)}
                      className="btn btn-secondary"
                    >
                      <HelpCircle size={16} />
                      <span>{showReviewMode ? 'Hide Answer Review' : 'Review Answers'}</span>
                    </button>

                    <button
                      onClick={handleRetryAssessment}
                      className="btn btn-secondary"
                    >
                      <span>Retry Assessment</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('curriculum')}
                      className="btn btn-primary"
                    >
                      <span>Continue Learning</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Review Mode Breakdown */}
                {showReviewMode && attemptResult.questionResults && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Question Breakdown & Explanations
                    </h3>

                    {attemptResult.questionResults.map((qRes, idx) => (
                      <div key={qRes.questionId || idx} style={{
                        padding: '1.25rem',
                        border: qRes.isCorrect ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(239, 68, 68, 0.4)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-secondary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.6rem'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {idx + 1}. {qRes.question}
                          </h4>
                          <span className={`badge ${qRes.isCorrect ? 'badge-green' : 'badge-orange'}`}>
                            {qRes.isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.2rem' }}>
                          <div>Your Choice: <strong style={{ color: qRes.isCorrect ? 'var(--success)' : 'var(--danger)' }}>{qRes.userOption || 'None'}</strong></div>
                          <div>Correct Option: <strong style={{ color: 'var(--success)' }}>{qRes.correctOption}</strong></div>
                        </div>

                        <div style={{
                          padding: '0.75rem 1rem',
                          backgroundColor: 'var(--bg-card)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.85rem',
                          color: 'var(--text-muted)',
                          marginTop: '0.25rem'
                        }}>
                          <strong style={{ color: 'var(--accent-orange)' }}>Explanation: </strong>
                          {qRes.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Your Course Progress</h2>
            {isEnrolled && progress ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px' }}>
                {/* 1. Lesson Progress Card */}
                <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Lesson Progress</span>
                    <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>{progress.completedLessons} / {progress.totalLessons} Lessons</span>
                  </div>
                  <ProgressBar percentage={progress.completionPercentage} showLabel={true} />
                </div>

                {/* 2. Course Assessment Status Card */}
                <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>
                    Course Assessment Status
                  </span>
                  {latestAttempt ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: latestAttempt.passed ? 'var(--success)' : 'var(--accent-orange)' }}>
                          {latestAttempt.percentage}% Score
                        </div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Attempted on {new Date(latestAttempt.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <span className={`badge ${latestAttempt.passed ? 'badge-green' : 'badge-orange'}`}>
                        {latestAttempt.passed ? 'PASSED' : 'NOT PASSED'}
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No assessment attempts recorded yet.</span>
                      <button onClick={() => setActiveTab('assessment')} className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.85rem' }}>
                        Take Assessment
                      </button>
                    </div>
                  )}
                </div>

                {/* 3. Overall Course Progress */}
                <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Overall Course Progress</span>
                    <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>
                      {Math.round((progress.completionPercentage * 0.7) + ((latestAttempt && latestAttempt.passed) ? 30 : 0))}%
                    </span>
                  </div>
                  <ProgressBar percentage={Math.round((progress.completionPercentage * 0.7) + ((latestAttempt && latestAttempt.passed) ? 30 : 0))} showLabel={true} />
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>
                You are not currently enrolled in this course. Enroll to track your lesson progress and assessment scores.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
