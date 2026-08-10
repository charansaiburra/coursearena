import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { CheckSquare, CheckCircle, XCircle, HelpCircle, RefreshCw } from 'lucide-react';

export const McqPracticePage = () => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/practice/mcq')
      .then(list => setQuestions(list))
      .catch(err => console.error('Failed to load MCQs:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading MCQ Practice Questions..." />;
  if (!questions || questions.length === 0) {
    return <div className="ca-card" style={{ padding: '2rem', textAlign: 'center' }}>No MCQ questions available.</div>;
  }

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optKey) => {
    if (!submitted) {
      setSelectedOption(optKey);
    }
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption || submitted) return;
    setSubmitted(true);
    if (selectedOption === currentQ.correctOption) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setSubmitted(false);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setScore(0);
  };

  const options = [
    { key: 'A', label: currentQ.optionA },
    { key: 'B', label: currentQ.optionB },
    { key: 'C', label: currentQ.optionC },
    { key: 'D', label: currentQ.optionD }
  ];

  const isCorrect = submitted && selectedOption === currentQ.correctOption;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <SectionHeader
        title="MCQ Practice Arena"
        subtitle={`Test your technical knowledge across ${questions.length} original multiple-choice questions.`}
        badge={`Question ${currentIndex + 1} of ${questions.length}`}
      />

      {/* Progress Bar & Score Tracker */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Score: {score} / {questions.length}
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <span className="badge badge-orange">{currentQ.category}</span>
          <span className="badge badge-gray">{currentQ.difficulty}</span>
        </div>
      </div>

      {/* MCQ Question Card */}
      <div className="ca-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-card)' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.5 }}>
          {currentIndex + 1}. {currentQ.question}
        </h2>

        {/* Options List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {options.map(opt => {
            let optionBg = '#0B0B0B';
            let borderStyle = '1px solid var(--border-color)';
            let textColor = '#FFFFFF';

            if (selectedOption === opt.key) {
              optionBg = 'var(--accent-orange-light)';
              borderStyle = '1px solid var(--accent-orange)';
              textColor = 'var(--accent-orange)';
            }

            if (submitted) {
              if (opt.key === currentQ.correctOption) {
                optionBg = 'rgba(16, 185, 129, 0.15)';
                borderStyle = '1px solid #10B981';
                textColor = '#34D399';
              } else if (selectedOption === opt.key) {
                optionBg = 'rgba(239, 68, 68, 0.15)';
                borderStyle = '1px solid #EF4444';
                textColor = '#F87171';
              }
            }

            return (
              <button
                key={opt.key}
                onClick={() => handleSelectOption(opt.key)}
                disabled={submitted}
                style={{
                  padding: '1rem 1.25rem',
                  backgroundColor: optionBg,
                  border: borderStyle,
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'left',
                  color: textColor,
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  cursor: submitted ? 'default' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#171717',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.85rem',
                  fontWeight: 700
                }}>
                  {opt.key}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Action Controls & Explanation */}
        {!submitted ? (
          <button
            onClick={handleSubmitAnswer}
            disabled={!selectedOption}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem', opacity: !selectedOption ? 0.6 : 1 }}
          >
            Submit Answer
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{
              padding: '1rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: isCorrect ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: isCorrect ? '1px solid #10B981' : '1px solid #EF4444',
              color: isCorrect ? '#34D399' : '#F87171',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem'
            }}>
              {isCorrect ? <CheckCircle size={22} style={{ flexShrink: 0 }} /> : <XCircle size={22} style={{ flexShrink: 0 }} />}
              <div>
                <strong style={{ fontSize: '1rem', display: 'block', marginBottom: '0.25rem' }}>
                  {isCorrect ? 'Correct!' : `Incorrect. Correct Option: ${currentQ.correctOption}`}
                </strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {currentQ.explanation}
                </p>
              </div>
            </div>

            {currentIndex < questions.length - 1 ? (
              <button onClick={handleNextQuestion} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                Next Question
              </button>
            ) : (
              <button onClick={handleRestart} className="btn btn-secondary" style={{ width: '100%', padding: '0.85rem' }}>
                <RefreshCw size={16} /> Restart MCQ Practice
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default McqPracticePage;
