import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, Code2, Layers, ShieldCheck, Cpu, AlertTriangle, HelpCircle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

export const ProjectInterviewPage = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    setLoading(true);
    apiFetch('/career/questions?category=ProjectInterview')
      .then(data => setQuestions(data))
      .catch(err => console.error('Failed to load project interview questions:', err))
      .finally(() => setLoading(false));
  }, []);

  const projectTopics = [
    { title: '1. Project Overview & Elevator Pitch', desc: 'Summarize problem solved, users, and core functionality in 2 minutes.' },
    { title: '2. Architecture & Design Decisions', desc: 'Explain modularity, microservices vs monolith, and layer separation.' },
    { title: '3. Technology Stack Justification', desc: 'Justify Spring Boot, React, Docker, and PostgreSQL over alternatives.' },
    { title: '4. Database & Relational Schema', desc: 'Table relationships, indexes, transactions, and normalization.' },
    { title: '5. Security & Authentication', desc: 'Stateless JWT tokens, BCrypt hashing, CORS, and endpoint authorization.' },
    { title: '6. Performance & 10x Scalability', desc: 'Redis caching, async worker queues, read-replicas, and load balancing.' }
  ];

  if (loading) return <LoadingSpinner text="Loading Project Interview Preparation..." />;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link to="/career-arena" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700 }}>
        <ArrowLeft size={16} /> Back to Career Arena
      </Link>

      <SectionHeader title="Project Interview Preparation" subtitle="Master project architecture defense, technical decisions, and live interview questions." badge="Project Mastery" />

      {/* Structured Project Pillars Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {projectTopics.map((top, idx) => (
          <div key={idx} className="ca-card" style={{ padding: '1.5rem', backgroundColor: '#0B0B0B', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-orange)' }}>{top.title}</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{top.desc}</p>
          </div>
        ))}
      </div>

      {/* Deep Project Interview Questions & Answers */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF' }}>Essential Project Interview Scenarios</h2>

        {questions.map((q, idx) => {
          const isExpanded = expandedId === q.id;

          return (
            <div key={q.id || idx} className="ca-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-card)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div>
                  <span className="badge badge-orange" style={{ marginBottom: '0.4rem' }}>{q.topic}</span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.4 }}>
                    {idx + 1}. {q.questionText}
                  </h3>
                </div>

                <button
                  onClick={() => setExpandedId(isExpanded ? null : q.id)}
                  className="btn btn-secondary"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
                >
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  <span>{isExpanded ? 'Hide Strategy' : 'View Strategy'}</span>
                </button>
              </div>

              {isExpanded && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                  {/* Evaluation Criteria */}
                  {q.evaluationCriteria && (
                    <div style={{ padding: '1rem', backgroundColor: '#0B0B0B', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-orange)' }}>
                      <strong style={{ color: 'var(--accent-orange)', fontSize: '0.9rem', display: 'block', marginBottom: '0.25rem' }}>
                        What the Interviewer Is Evaluating:
                      </strong>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{q.evaluationCriteria}</p>
                    </div>
                  )}

                  {/* Answer Structure */}
                  {q.answerStructure && (
                    <div style={{ padding: '1rem', backgroundColor: '#0B0B0B', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                      <strong style={{ color: '#FFFFFF', fontSize: '0.9rem', display: 'block', marginBottom: '0.25rem' }}>
                        Recommended Answer Structure:
                      </strong>
                      <pre style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>{q.answerStructure}</pre>
                    </div>
                  )}

                  {/* Example Answer */}
                  {q.exampleAnswer && (
                    <div style={{ padding: '1.25rem', backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-sm)' }}>
                      <strong style={{ color: '#34D399', fontSize: '0.95rem', display: 'block', marginBottom: '0.5rem' }}>
                        Sample Strong Response:
                      </strong>
                      <p style={{ fontSize: '0.9rem', color: '#FFFFFF', lineHeight: 1.6, fontStyle: 'italic' }}>"{q.exampleAnswer}"</p>
                    </div>
                  )}

                  {/* Common Mistakes */}
                  {q.commonMistakes && (
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-sm)', color: '#F87171' }}>
                      <strong style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Common Mistakes to Avoid:</strong>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{q.commonMistakes}</p>
                    </div>
                  )}

                  {/* Follow-up Questions */}
                  {q.followUpQuestions && (
                    <div style={{ padding: '1rem', backgroundColor: '#0B0B0B', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                      <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Potential Follow-Up Questions:</strong>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{q.followUpQuestions}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default ProjectInterviewPage;
