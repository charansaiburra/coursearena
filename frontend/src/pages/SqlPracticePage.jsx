import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { Database, ArrowLeft, Play, Search, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const SqlPracticePage = () => {
  const { slug } = useParams();
  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sqlQuery, setSqlQuery] = useState('');
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (slug) {
          const prob = await apiFetch(`/practice/sql/${slug}`);
          setCurrentProblem(prob);
          setSqlQuery(`SELECT * FROM courses;\n-- Write your SQL query here`);
        } else {
          const list = await apiFetch('/practice/sql');
          setProblems(list);
        }
      } catch (err) {
        console.error('Failed to load SQL problems:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const handleExecuteSql = async () => {
    try {
      setExecuting(true);
      setExecutionResult(null);
      const res = await apiFetch(`/practice/sql/${slug}/execute`, {
        method: 'POST',
        body: JSON.stringify({ query: sqlQuery })
      });
      setExecutionResult(res);
    } catch (err) {
      console.error('SQL execution error:', err);
      setExecutionResult({
        status: 'SQL_ERROR',
        message: err.message || 'Failed to execute SQL query',
        result: []
      });
    } finally {
      setExecuting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading SQL Practice..." />;

  // Problem Workspace View
  if (slug && currentProblem) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Link to="/practice/sql" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
          <ArrowLeft size={16} /> Back to SQL Practice List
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
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-orange)', marginBottom: '0.4rem' }}>Database Schema</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{currentProblem.schemaDescription}</p>
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-orange)', marginBottom: '0.4rem' }}>Sample Table Data</h4>
              <pre style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{currentProblem.sampleTables}</pre>
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-orange)', marginBottom: '0.4rem' }}>Expected Task</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{currentProblem.expectedTask}</p>
            </div>
          </div>

          {/* SQL Query Editor & Output */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>SQL Query Editor</h3>

            <textarea
              rows={12}
              className="form-input"
              style={{
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--accent-orange)',
                padding: '1rem',
                lineHeight: 1.5
              }}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
            />

            {/* Execution Result */}
            {executionResult && (
              <div style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: executionResult.status === 'FORBIDDEN_STATEMENT'
                  ? 'rgba(239, 68, 68, 0.12)'
                  : executionResult.status === 'CORRECT'
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'rgba(249, 115, 22, 0.12)',
                border: executionResult.status === 'FORBIDDEN_STATEMENT'
                  ? '1px solid #EF4444'
                  : executionResult.status === 'CORRECT'
                    ? '1px solid #10B981'
                    : '1px solid var(--accent-orange)',
                color: executionResult.status === 'FORBIDDEN_STATEMENT'
                  ? 'var(--danger)'
                  : executionResult.status === 'CORRECT'
                    ? 'var(--success)'
                    : 'var(--accent-orange)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', fontWeight: 700 }}>
                  {executionResult.status === 'FORBIDDEN_STATEMENT' ? (
                    <>
                      <ShieldAlert size={18} />
                      <span>Security Violation: {executionResult.status}</span>
                    </>
                  ) : executionResult.status === 'CORRECT' ? (
                    <>
                      <CheckCircle2 size={18} />
                      <span>Status: CORRECT</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={18} />
                      <span>Status: {executionResult.status}</span>
                    </>
                  )}
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  {executionResult.message}
                </p>

                {executionResult.result && executionResult.result.length > 0 && (
                  <div style={{ overflowX: 'auto', marginTop: '0.5rem' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                      <thead>
                        <tr style={{ backgroundColor: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)' }}>
                          {Object.keys(executionResult.result[0]).map(col => (
                            <th key={col} style={{ padding: '0.4rem 0.6rem', textAlign: 'left', color: 'var(--text-primary)' }}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {executionResult.result.map((row, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                            {Object.values(row).map((val, i) => (
                              <td key={i} style={{ padding: '0.4rem 0.6rem', color: 'var(--text-secondary)' }}>{String(val)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <button onClick={handleExecuteSql} disabled={executing} className="btn btn-primary" style={{ padding: '0.8rem 1.5rem', marginTop: 'auto' }}>
              <Play size={16} /> {executing ? 'Executing Query...' : 'Execute SQL Query'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Problems Catalog View
  const filteredProblems = problems.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader title="SQL Practice Arena" subtitle={`Master relational database queries across ${problems.length} original SQL schema tasks.`} badge="15 Tasks" />

      {/* Filter Search */}
      <div style={{ position: 'relative' }}>
        <Search size={20} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-orange)' }} />
        <input
          type="text"
          className="form-input"
          style={{ paddingLeft: '3rem', backgroundColor: 'var(--bg-card)' }}
          placeholder="Search SQL tasks (SELECT, JOIN, GROUP BY, CTE)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>{prob.description}</p>
            </div>

            <Link to={`/practice/sql/${prob.slug}`} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%', fontSize: '0.9rem' }}>
              <span>Solve SQL Task</span>
              <Database size={16} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SqlPracticePage;
