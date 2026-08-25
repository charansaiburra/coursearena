import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { CheckSquare, ArrowLeft, Trophy, Clock, CheckCircle2, Bookmark, AlertTriangle, Lock } from 'lucide-react';

export const CareerMockTestsPage = () => {
  const { slug } = useParams();
  const { token } = useAuth();

  const [mockTests, setMockTests] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [currentTest, setCurrentTest] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [attemptResult, setAttemptResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (slug) {
          const test = await apiFetch(`/career/mock-tests/${slug}`);
          setCurrentTest(test);
          setCurrentIndex(0);
          setUserAnswers({});
          setMarkedForReview({});
          setAttemptResult(null);
          setTimeLeftSeconds((test.durationMinutes || 30) * 60);
        } else {
          const list = await apiFetch('/career/mock-tests');
          setMockTests(list);
        }
      } catch (err) {
        console.error('Failed to load mock tests:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  // Countdown timer effect
  useEffect(() => {
    if (!slug || !currentTest || attemptResult || timeLeftSeconds <= 0) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTestAuto();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [slug, currentTest, attemptResult, timeLeftSeconds]);

  const handleSubmitTestAuto = () => {
    alert('Time limit reached! Submitting your placement test automatically.');
    handleSubmitTest();
  };

  const handleSelectOption = (questionId, optionKey) => {
    if (!attemptResult) {
      setUserAnswers(prev => ({ ...prev, [questionId]: optionKey }));
    }
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedForReview(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleSubmitTest = async () => {
    if (!token) {
      alert('Please sign in to submit mock test attempts and save your score.');
      return;
    }

    const answeredCount = Object.keys(userAnswers).length;
    const totalCount = currentTest.questions ? currentTest.questions.length : 0;

    if (answeredCount < totalCount && !window.confirm(`You have answered ${answeredCount} of ${totalCount} questions. Submit test now?`)) {
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiFetch(`/career/mock-tests/${slug}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answers: userAnswers })
      });
      setAttemptResult(res);
    } catch (err) {
      console.error('Mock test submission failed:', err);
      alert('Failed to submit mock test attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <LoadingSpinner text="Loading Placement Mock Tests..." />;

  // Interactive Mock Test Attempt View
  if (slug && currentTest) {
    const questions = currentTest.questions || [];
    const currentQ = questions[currentIndex];
    const answeredCount = Object.keys(userAnswers).length;

    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', maxWidth: '850px', margin: '0 auto' }}>
        <Link to="/career-arena/mock-tests" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
          <ArrowLeft size={16} /> Back to All Mock Tests
        </Link>

        {/* Header & Live Timer */}
        <div className="ca-card" style={{ padding: '1.75rem', backgroundColor: 'var(--bg-card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-orange" style={{ marginBottom: '0.4rem' }}>{currentTest.testType} Exam</span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFFFFF' }}>{currentTest.title}</h1>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{answeredCount} of {questions.length} answered</span>
          </div>

          {!attemptResult && (
            <div style={{ padding: '0.6rem 1.25rem', borderRadius: 'var(--radius-sm)', backgroundColor: '#0B0B0B', border: '1px solid var(--accent-orange)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '1.1rem' }}>
              <Clock size={20} />
              <span>{formatTimer(timeLeftSeconds)}</span>
            </div>
          )}
        </div>

        {!attemptResult ? (
          <div className="ca-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-card)' }}>
            {/* Palette & Status Tracker */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
              {questions.map((q, idx) => {
                const isAns = userAnswers[q.id];
                const isMarked = markedForReview[q.id];
                const isCurrent = currentIndex === idx;

                let bg = '#0B0B0B';
                let color = 'var(--text-secondary)';
                let border = '1px solid var(--border-color)';

                if (isCurrent) {
                  bg = 'var(--accent-orange)';
                  color = '#FFFFFF';
                  border = '1px solid var(--accent-orange)';
                } else if (isMarked) {
                  bg = '#171717';
                  color = '#F97316';
                  border = '1px dashed #F97316';
                } else if (isAns) {
                  bg = 'var(--accent-orange-light)';
                  color = 'var(--accent-orange)';
                  border = '1px solid var(--accent-orange)';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: bg,
                      border: border,
                      color: color,
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Current Question */}
            {currentQ && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-gray">Topic: {currentQ.topic}</span>
                  <button
                    onClick={() => toggleMarkForReview(currentQ.id)}
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      color: markedForReview[currentQ.id] ? 'var(--accent-orange)' : 'var(--text-muted)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <Bookmark size={16} /> {markedForReview[currentQ.id] ? 'Marked' : 'Mark for Review'}
                  </button>
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.5 }}>
                  {currentIndex + 1}. {currentQ.questionText}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {[
                    { key: 'A', text: currentQ.optionA },
                    { key: 'B', text: currentQ.optionB },
                    { key: 'C', text: currentQ.optionC },
                    { key: 'D', text: currentQ.optionD }
                  ].filter(o => o.text).map(opt => (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectOption(currentQ.id, opt.key)}
                      style={{
                        padding: '0.9rem 1rem',
                        backgroundColor: userAnswers[currentQ.id] === opt.key ? 'var(--accent-orange-light)' : '#0B0B0B',
                        border: userAnswers[currentQ.id] === opt.key ? '1px solid var(--accent-orange)' : '1px solid var(--border-color)',
                        color: userAnswers[currentQ.id] === opt.key ? 'var(--accent-orange)' : '#FFFFFF',
                        borderRadius: 'var(--radius-sm)',
                        textAlign: 'left',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {opt.key}. {opt.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation & Submit Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
              <button
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="btn btn-secondary"
              >
                Previous
              </button>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentIndex === questions.length - 1}
                  className="btn btn-secondary"
                >
                  Next
                </button>

                <button
                  onClick={handleSubmitTest}
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ backgroundColor: '#10B981', borderColor: '#10B981' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Assessment'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Submission Results & Review Breakdown */
          <div className="ca-card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '2rem', backgroundColor: 'var(--bg-card)' }}>
            <div style={{ textAlign: 'center' }}>
              <Trophy size={56} style={{ color: '#34D399', marginBottom: '0.5rem' }} />
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF' }}>Mock Test Submitted!</h2>
              <p style={{ fontSize: '1.5rem', color: '#34D399', fontWeight: 800, margin: '0.5rem 0' }}>
                Score: {attemptResult.score} / {attemptResult.totalQuestions} ({attemptResult.percentage}%)
              </p>
            </div>

            <div style={{ padding: '1rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center', gap: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Correct</span>
                <h4 style={{ fontSize: '1.25rem', color: '#34D399', fontWeight: 800 }}>{attemptResult.score}</h4>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Incorrect</span>
                <h4 style={{ fontSize: '1.25rem', color: '#F87171', fontWeight: 800 }}>{answeredCount - attemptResult.score}</h4>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Unanswered</span>
                <h4 style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', fontWeight: 800 }}>{questions.length - answeredCount}</h4>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <Link to="/career-arena/progress" className="btn btn-primary">
                View Career Analytics & Recommendations
              </Link>
              <Link to="/career-arena/mock-tests" className="btn btn-secondary">
                Back to Mock Tests
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  // All Mock Tests List View with Filter Tabs
  const testTypes = ['All', 'Aptitude', 'Reasoning', 'Verbal', 'Technical', 'Coding', 'SQL', 'FullPlacement'];

  const filteredTests = mockTests.filter(t => {
    return selectedFilter === 'All' || t.testType.equalsIgnoreCase ? t.testType.equalsIgnoreCase(selectedFilter) : t.testType === selectedFilter;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link to="/career-arena" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
        <ArrowLeft size={16} /> Back to Career Arena
      </Link>

      <SectionHeader title="Placement Mock Tests" subtitle={`15 simulated placement exams across Aptitude, Reasoning, Verbal, Coding, SQL, and Full Placement.`} badge="15 Mock Exams" />

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Filter by Type:</span>
        {testTypes.map(type => (
          <button
            key={type}
            onClick={() => setSelectedFilter(type)}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: selectedFilter === type ? 'var(--accent-orange)' : '#0B0B0B',
              color: selectedFilter === type ? '#FFFFFF' : 'var(--text-secondary)',
              border: 'none',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {type}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {filteredTests.map(test => (
          <div key={test.id} className="ca-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span className="badge badge-orange" style={{ marginBottom: '0.5rem' }}>{test.testType}</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#FFFFFF' }}>{test.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginTop: '0.4rem' }}>{test.description}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span>{test.totalQuestions} Questions</span>
              <span>{test.durationMinutes} Mins</span>
            </div>

            <Link to={`/career-arena/mock-tests/${test.slug}`} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%' }}>
              <span>Start Assessment</span>
              <CheckSquare size={16} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CareerMockTestsPage;
