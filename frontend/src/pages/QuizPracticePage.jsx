import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { HelpCircle, ArrowLeft, Trophy, CheckCircle, ArrowRight, RefreshCw, Lock } from 'lucide-react';

export const QuizPracticePage = () => {
  const { quizId } = useParams();
  const { token } = useAuth();

  const [quizzes, setQuizzes] = useState([]);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [attemptResult, setAttemptResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (quizId) {
          const q = await apiFetch(`/quizzes/${quizId}`);
          setCurrentQuiz(q);
        } else {
          const list = await apiFetch('/quizzes');
          setQuizzes(list);
        }
      } catch (err) {
        console.error('Failed to load quizzes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [quizId]);

  const handleSelectOption = (questionId, optionKey) => {
    if (!attemptResult) {
      setUserAnswers(prev => ({ ...prev, [questionId]: optionKey }));
    }
  };

  const handleSubmitQuiz = async () => {
    if (!token) {
      alert('Please sign in to submit your quiz attempt and save your score.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiFetch(`/quizzes/${quizId}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answers: userAnswers })
      });
      setAttemptResult(res);
    } catch (err) {
      console.error('Quiz submission failed:', err);
      alert('Failed to submit quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Quiz Practice..." />;

  // Interactive Quiz Attempt View
  if (quizId && currentQuiz) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', maxWidth: '820px', margin: '0 auto' }}>
        <Link to="/practice/quiz" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
          <ArrowLeft size={16} /> Back to Quizzes List
        </Link>

        {/* Quiz Banner */}
        <div className="ca-card" style={{ padding: '2rem', backgroundColor: 'var(--bg-card)' }}>
          <span className="badge badge-orange" style={{ marginBottom: '0.5rem' }}>{currentQuiz.courseSlug.toUpperCase()} Course Quiz</span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.5rem' }}>{currentQuiz.title}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{currentQuiz.description}</p>
        </div>

        {/* Quiz Questions Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {currentQuiz.questions.map((q, idx) => {
            const selectedOpt = userAnswers[q.id];
            return (
              <div key={q.id} className="ca-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF' }}>
                  {idx + 1}. {q.question}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {[
                    { key: 'A', text: q.optionA },
                    { key: 'B', text: q.optionB },
                    { key: 'C', text: q.optionC },
                    { key: 'D', text: q.optionD }
                  ].map(opt => (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectOption(q.id, opt.key)}
                      disabled={Boolean(attemptResult)}
                      style={{
                        padding: '0.85rem 1rem',
                        backgroundColor: selectedOpt === opt.key ? 'var(--accent-orange-light)' : '#0B0B0B',
                        border: selectedOpt === opt.key ? '1px solid var(--accent-orange)' : '1px solid var(--border-color)',
                        color: selectedOpt === opt.key ? 'var(--accent-orange)' : '#FFFFFF',
                        borderRadius: 'var(--radius-sm)',
                        textAlign: 'left',
                        fontWeight: 600,
                        cursor: attemptResult ? 'default' : 'pointer'
                      }}
                    >
                      {opt.key}. {opt.text}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Submission Result / Action */}
          {!attemptResult ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={submitting || Object.keys(userAnswers).length === 0}
              className="btn btn-primary"
              style={{ padding: '0.9rem', fontSize: '1rem' }}
            >
              {submitting ? 'Submitting Score...' : 'Submit Quiz Assessment'}
            </button>
          ) : (
            <div className="ca-card" style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10B981' }}>
              <Trophy size={48} style={{ color: '#34D399', marginBottom: '0.75rem' }} />
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>Quiz Completed!</h2>
              <p style={{ fontSize: '1.25rem', color: '#34D399', fontWeight: 700, margin: '0.5rem 0' }}>
                Your Score: {attemptResult.score} / {attemptResult.totalQuestions} ({attemptResult.percentage}%)
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Your quiz attempt score has been successfully saved to your profile!
              </p>
              <Link to="/practice/quiz" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                Back to All Quizzes
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Quizzes Catalog List View
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader title="Course Assessment Quizzes" subtitle={`Evaluate your learning retention with ${quizzes.length} course-linked quizzes.`} badge="5 Quizzes" />

      {!token && (
        <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: '#0B0B0B', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)' }}>
          <Lock size={18} style={{ color: 'var(--accent-orange)' }} />
          <span>Sign in to save your score and track quiz attempts on your CourseArena dashboard.</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {quizzes.map(quiz => (
          <div key={quiz.id} className="ca-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span className="badge badge-orange" style={{ marginBottom: '0.5rem' }}>{quiz.courseSlug.toUpperCase()}</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#FFFFFF' }}>{quiz.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginTop: '0.4rem' }}>{quiz.description}</p>
            </div>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {quiz.questions ? `${quiz.questions.length} Questions` : '5 Questions'}
            </span>

            <Link to={`/practice/quiz/${quiz.id}`} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%' }}>
              <span>Start Quiz</span>
              <HelpCircle size={16} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuizPracticePage;
