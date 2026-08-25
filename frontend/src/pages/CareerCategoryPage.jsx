import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, CheckCircle2, XCircle, RefreshCw, Search } from 'lucide-react';

export const CareerCategoryPage = () => {
  const { category } = useParams(); // aptitude, reasoning, verbal, core-cs, interview

  const categoryMap = {
    'aptitude': 'Aptitude',
    'reasoning': 'Reasoning',
    'verbal': 'Verbal',
    'core-cs': 'CoreCS',
    'interview': 'Interview'
  };

  const titleMap = {
    'aptitude': 'Quantitative Aptitude Practice',
    'reasoning': 'Logical Reasoning Practice',
    'verbal': 'Verbal Ability & Reading Comprehension',
    'core-cs': 'Core Computer Science Concepts',
    'interview': 'Technical & HR Interview Q&A'
  };

  const dbCategory = categoryMap[category] || 'Aptitude';
  const pageTitle = titleMap[category] || 'Career Practice';

  const [questions, setQuestions] = useState([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setScore(0);

    let url = `/career/questions?category=${dbCategory}`;
    if (selectedDifficulty !== 'All') {
      url += `&difficulty=${selectedDifficulty}`;
    }
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }

    apiFetch(url)
      .then(data => setQuestions(data))
      .catch(err => console.error('Failed to load questions:', err))
      .finally(() => setLoading(false));
  }, [category, dbCategory, selectedDifficulty, search]);

  if (loading) return <LoadingSpinner text={`Loading ${pageTitle}...`} />;

  const optionsList = ['All', 'Easy', 'Medium', 'Hard'];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '850px', margin: '0 auto' }}>
      <Link to="/career-arena" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
        <ArrowLeft size={16} /> Back to Career Arena
      </Link>

      <SectionHeader title={pageTitle} subtitle={`Comprehensive CourseArena placement practice bank (${questions.length} questions available).`} badge={`${questions.length} Questions`} />

      {/* Filter & Search Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', backgroundColor: '#0B0B0B', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-orange)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem', padding: '0.45rem 2.5rem', fontSize: '0.85rem', backgroundColor: 'var(--bg-card)' }}
            placeholder="Search topic or question text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Difficulty:</span>
          {optionsList.map(diff => (
            <button
              key={diff}
              onClick={() => setSelectedDifficulty(diff)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: selectedDifficulty === diff ? 'var(--accent-orange)' : 'var(--bg-card)',
                color: selectedDifficulty === diff ? '#FFFFFF' : 'var(--text-secondary)',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="ca-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <h2>No matching questions found for current search/filter criteria.</h2>
          <button onClick={() => { setSearch(''); setSelectedDifficulty('All'); }} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
            Reset Filters
          </button>
        </div>
      ) : (
        /* Question Card */
        <div className="ca-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Question {currentIndex + 1} of {questions.length} | Score: {score}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span className="badge badge-orange">{questions[currentIndex].topic}</span>
              <span className="badge badge-gray">{questions[currentIndex].difficulty}</span>
            </div>
          </div>

          {/* Passage */}
          {questions[currentIndex].passageText && (
            <div style={{ padding: '1.25rem', backgroundColor: '#0B0B0B', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              <strong style={{ color: 'var(--accent-orange)', display: 'block', marginBottom: '0.5rem' }}>Reading Passage:</strong>
              {questions[currentIndex].passageText}
            </div>
          )}

          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.5 }}>
            {currentIndex + 1}. {questions[currentIndex].questionText}
          </h2>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { key: 'A', text: questions[currentIndex].optionA },
              { key: 'B', text: questions[currentIndex].optionB },
              { key: 'C', text: questions[currentIndex].optionC },
              { key: 'D', text: questions[currentIndex].optionD }
            ].filter(o => o.text).map(opt => {
              let optionBg = '#0B0B0B';
              let borderStyle = '1px solid var(--border-color)';
              let textColor = '#FFFFFF';

              if (selectedOption === opt.key) {
                optionBg = 'var(--accent-orange-light)';
                borderStyle = '1px solid var(--accent-orange)';
                textColor = 'var(--accent-orange)';
              }

              if (submitted) {
                if (opt.key === questions[currentIndex].correctOption) {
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
                  onClick={() => { if (!submitted) setSelectedOption(opt.key); }}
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
                    gap: '0.75rem'
                  }}
                >
                  <span style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#171717', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
                    {opt.key}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          {!submitted ? (
            <button
              onClick={() => {
                if (!selectedOption) return;
                setSubmitted(true);
                if (selectedOption === questions[currentIndex].correctOption) setScore(prev => prev + 1);
              }}
              disabled={!selectedOption}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem' }}
            >
              Submit Answer
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: selectedOption === questions[currentIndex].correctOption ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                border: selectedOption === questions[currentIndex].correctOption ? '1px solid #10B981' : '1px solid #EF4444',
                color: selectedOption === questions[currentIndex].correctOption ? '#34D399' : '#F87171'
              }}>
                <strong style={{ fontSize: '1rem', display: 'block', marginBottom: '0.25rem' }}>
                  {selectedOption === questions[currentIndex].correctOption ? 'Correct!' : `Incorrect. Correct Option: ${questions[currentIndex].correctOption}`}
                </strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {questions[currentIndex].explanation}
                </p>
              </div>

              {currentIndex < questions.length - 1 ? (
                <button onClick={() => { setCurrentIndex(prev => prev + 1); setSelectedOption(null); setSubmitted(false); }} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                  Next Question
                </button>
              ) : (
                <button onClick={() => { setCurrentIndex(0); setSelectedOption(null); setSubmitted(false); setScore(0); }} className="btn btn-secondary" style={{ width: '100%', padding: '0.85rem' }}>
                  <RefreshCw size={16} /> Restart Practice Set
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CareerCategoryPage;
