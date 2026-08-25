import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { Code, ArrowLeft, Terminal, CheckCircle2, Play, Search, AlertCircle, AlertTriangle } from 'lucide-react';

export const CodingPracticePage = () => {
  const { slug } = useParams();
  const { token } = useAuth();

  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('Java');
  const [userCode, setUserCode] = useState('');
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);

  const categories = ['All', 'Arrays', 'Strings', 'Searching', 'Sorting', 'Hashing', 'Two Pointers', 'Stack', 'Queue', 'Linked List', 'Recursion', 'Trees', 'Graphs', 'Dynamic Programming'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (slug) {
          const prob = await apiFetch(`/practice/coding/${slug}`);
          setCurrentProblem(prob);
          setUserCode(prob.starterCode || '');
          setSelectedLanguage(prob.language || 'Java');
        } else {
          const list = await apiFetch('/practice/coding');
          setProblems(list);
        }
      } catch (err) {
        console.error('Failed to load coding problems:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const handleRunCode = async () => {
    try {
      setExecuting(true);
      setExecutionResult(null);
      const res = await apiFetch(`/practice/coding/${slug}/run`, {
        method: 'POST',
        body: JSON.stringify({ language: selectedLanguage, code: userCode })
      });
      setExecutionResult(res);
    } catch (err) {
      console.error('Run code error:', err);
      setExecutionResult({
        status: 'ERROR',
        passed: false,
        error: err.message || 'Execution request failed'
      });
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!token) {
      alert('Please sign in to submit coding solutions and save your progress.');
      return;
    }

    try {
      setExecuting(true);
      setExecutionResult(null);
      const res = await apiFetch(`/practice/coding/${slug}/submit`, {
        method: 'POST',
        body: JSON.stringify({ language: selectedLanguage, code: userCode })
      });
      setExecutionResult(res);
    } catch (err) {
      console.error('Submit solution error:', err);
      setExecutionResult({
        status: 'ERROR',
        passed: false,
        error: err.message || 'Submission request failed'
      });
    } finally {
      setExecuting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Coding Practice..." />;

  // Problem Workspace View
  if (slug && currentProblem) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Link to="/practice/coding" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
          <ArrowLeft size={16} /> Back to Coding Practice List
        </Link>

        <div className="ca-card" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', backgroundColor: 'var(--bg-card)' }}>
          {/* Problem Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className="badge badge-orange">{currentProblem.category}</span>
              <span className="badge badge-gray">{currentProblem.difficulty}</span>
            </div>

            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>{currentProblem.title}</h1>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{currentProblem.description}</p>

            <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-orange)', marginBottom: '0.4rem' }}>Constraints</h4>
              <pre style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{currentProblem.constraintsText}</pre>
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-orange)', marginBottom: '0.4rem' }}>Sample Input & Output</h4>
              <div style={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>
                <p><strong>Input:</strong> {currentProblem.sampleInput}</p>
                <p><strong>Output:</strong> {currentProblem.sampleOutput}</p>
              </div>
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Explanation</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{currentProblem.explanation}</p>
            </div>
          </div>

          {/* Code Workspace Editor */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Code Editor</h3>
              <select
                className="form-input"
                style={{ width: 'auto', padding: '0.3rem 0.75rem', fontSize: '0.85rem' }}
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
              >
                <option value="Java">Java</option>
                <option value="Python">Python</option>
              </select>
            </div>

            <textarea
              rows={16}
              className="form-input"
              style={{
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--accent-orange)',
                padding: '1rem',
                lineHeight: 1.5
              }}
              value={userCode}
              onChange={(e) => setUserCode(e.target.value)}
            />

            {/* Execution Result Banner */}
            {executionResult && (
              <div style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: executionResult.status === 'DOCKER_REQUIRED'
                  ? 'rgba(239, 68, 68, 0.12)'
                  : executionResult.passed
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'rgba(249, 115, 22, 0.12)',
                border: executionResult.status === 'DOCKER_REQUIRED'
                  ? '1px solid #EF4444'
                  : executionResult.passed
                    ? '1px solid #10B981'
                    : '1px solid var(--accent-orange)',
                color: executionResult.status === 'DOCKER_REQUIRED'
                  ? 'var(--danger)'
                  : executionResult.passed
                    ? 'var(--success)'
                    : 'var(--accent-orange)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', fontWeight: 700 }}>
                  {executionResult.status === 'DOCKER_REQUIRED' ? (
                    <>
                      <AlertTriangle size={18} />
                      <span>Docker Required for Code Execution</span>
                    </>
                  ) : executionResult.passed ? (
                    <>
                      <CheckCircle2 size={18} />
                      <span>Status: ACCEPTED</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={18} />
                      <span>Status: {executionResult.status}</span>
                    </>
                  )}
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {executionResult.error || (executionResult.passed
                    ? `All test cases passed (${executionResult.testCasesPassed} / ${executionResult.totalTestCases}).`
                    : `Test cases passed: ${executionResult.testCasesPassed} / ${executionResult.totalTestCases}.`)}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', flexWrap: 'wrap' }}>
              <button onClick={handleRunCode} disabled={executing} className="btn btn-secondary" style={{ flex: 1 }}>
                <Play size={16} /> {executing ? 'Running...' : 'Run Code'}
              </button>

              <button onClick={handleSubmitSolution} disabled={executing} className="btn btn-primary" style={{ flex: 1 }}>
                <Terminal size={16} /> {executing ? 'Submitting...' : 'Submit Solution'}
              </button>

              <Link to={`/compiler?lang=${selectedLanguage}`} className="btn btn-secondary" style={{ flex: 1, textDecoration: 'none' }}>
                <Code size={16} /> Open in Compiler
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Problems List View
  const filteredProblems = problems.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesDiff = selectedDifficulty === 'All' || p.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
    return matchesSearch && matchesCat && matchesDiff;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader title="Coding Practice Arena" subtitle={`Master algorithmic problem solving across ${problems.length} original coding tasks.`} badge="20 Problems" />

      {/* Filter Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-orange)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '3rem', backgroundColor: 'var(--bg-card)' }}
            placeholder="Search coding problems by title or algorithm category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Category:</span>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: selectedCategory === cat ? 'var(--accent-orange)' : 'var(--bg-card)',
                color: selectedCategory === cat ? '#FFFFFF' : 'var(--text-secondary)',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Problem Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
        {filteredProblems.map(prob => (
          <div key={prob.id} className="ca-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-orange">{prob.category}</span>
              <span className="badge badge-gray">{prob.difficulty}</span>
            </div>

            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>{prob.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>{prob.description.substring(0, 100)}...</p>
            </div>

            <Link to={`/practice/coding/${prob.slug}`} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%', fontSize: '0.9rem' }}>
              <span>Solve Problem</span>
              <Terminal size={16} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CodingPracticePage;
