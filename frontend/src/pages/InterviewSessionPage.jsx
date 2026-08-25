import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, CheckCircle2, Eye, HelpCircle, Sparkles, RefreshCw } from 'lucide-react';

export const InterviewSessionPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('Interview');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [showStructure, setShowStructure] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [practicedSet, setPracticedSet] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setCurrentIndex(0);
    setShowEvaluation(false);
    setShowStructure(false);
    setShowAnswer(false);

    let url = `/career/questions?category=${selectedCategory}`;
    apiFetch(url)
      .then(data => setQuestions(data))
      .catch(err => console.error('Failed to load interview session questions:', err))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  const togglePracticed = (qId) => {
    setPracticedSet(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowEvaluation(false);
      setShowStructure(false);
      setShowAnswer(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setShowEvaluation(false);
      setShowStructure(false);
      setShowAnswer(false);
    }
  };

  if (loading) return <LoadingSpinner text="Initializing Interview Session..." />;

  const currentQ = questions[currentIndex];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '850px', margin: '0 auto' }}>
      <Link to="/career-arena" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
        <ArrowLeft size={16} /> Back to Career Arena
      </Link>

      <SectionHeader title="Interactive Interview Practice Session" subtitle="Simulated interview questions with guided evaluation criteria and sample responses." badge="Session Mode" />

      {/* Category Selection Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {[
          { label: 'General Interview Q&A', cat: 'Interview' },
          { label: 'Project Defense', cat: 'ProjectInterview' },
          { label: 'Core CS Concepts', cat: 'CoreCS' }
        ].map(tab => (
          <button
            key={tab.cat}
            onClick={() => setSelectedCategory(tab.cat)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: selectedCategory === tab.cat ? 'var(--accent-orange)' : '#0B0B0B',
              color: selectedCategory === tab.cat ? '#FFFFFF' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {questions.length === 0 ? (
        <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <h2>No interview questions available for this category yet.</h2>
        </div>
      ) : (
        <div className="ca-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-card)' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Question {currentIndex + 1} of {questions.length} | Practiced: {practicedSet.size}
            </span>

            <button
              onClick={() => togglePracticed(currentQ.id)}
              style={{
                backgroundColor: practicedSet.has(currentQ.id) ? 'rgba(16, 185, 129, 0.15)' : '#0B0B0B',
                color: practicedSet.has(currentQ.id) ? '#34D399' : 'var(--text-secondary)',
                border: practicedSet.has(currentQ.id) ? '1px solid #10B981' : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.35rem 0.75rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <CheckCircle2 size={14} />
              <span>{practicedSet.has(currentQ.id) ? 'Practiced' : 'Mark as Practiced'}</span>
            </button>
          </div>

          {/* Question Text */}
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.4 }}>
            "{currentQ.questionText}"
          </h2>

          {/* Guided Toggles */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button onClick={() => setShowEvaluation(!showEvaluation)} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
              <Eye size={14} /> {showEvaluation ? 'Hide Evaluation Criteria' : 'Reveal Evaluation Criteria'}
            </button>

            <button onClick={() => setShowStructure(!showStructure)} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
              <Sparkles size={14} /> {showStructure ? 'Hide Answer Structure' : 'Reveal Answer Structure'}
            </button>

            <button onClick={() => setShowAnswer(!showAnswer)} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
              <HelpCircle size={14} /> {showAnswer ? 'Hide Sample Answer' : 'Reveal Sample Answer'}
            </button>
          </div>

          {/* Revealed Panels */}
          {showEvaluation && currentQ.evaluationCriteria && (
            <div style={{ padding: '1rem', backgroundColor: '#0B0B0B', borderLeft: '3px solid var(--accent-orange)', borderRadius: 'var(--radius-sm)' }}>
              <strong style={{ color: 'var(--accent-orange)', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>
                Interviewer Evaluation Goal:
              </strong>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{currentQ.evaluationCriteria}</p>
            </div>
          )}

          {showStructure && currentQ.answerStructure && (
            <div style={{ padding: '1rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <strong style={{ color: '#FFFFFF', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>
                Recommended Response Framework:
              </strong>
              <pre style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>{currentQ.answerStructure}</pre>
            </div>
          )}

          {showAnswer && (currentQ.exampleAnswer || currentQ.explanation) && (
            <div style={{ padding: '1.25rem', backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-sm)' }}>
              <strong style={{ color: '#34D399', fontSize: '0.9rem', display: 'block', marginBottom: '0.4rem' }}>
                Sample Professional Answer:
              </strong>
              <p style={{ fontSize: '0.9rem', color: '#FFFFFF', lineHeight: 1.6, fontStyle: 'italic' }}>
                "{currentQ.exampleAnswer || currentQ.explanation}"
              </p>
            </div>
          )}

          {/* Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <button onClick={handlePrev} disabled={currentIndex === 0} className="btn btn-secondary">
              Previous Question
            </button>

            <button onClick={handleNext} disabled={currentIndex === questions.length - 1} className="btn btn-primary">
              Next Question
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewSessionPage;
