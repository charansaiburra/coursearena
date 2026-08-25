import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import {
  Code,
  Database,
  CheckSquare,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Trophy,
  Activity,
  UserCheck
} from 'lucide-react';

export const PracticePage = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    if (token) {
      setLoadingStats(true);
      apiFetch('/practice/stats')
        .then(data => setStats(data))
        .catch(err => console.warn('Could not load practice stats:', err))
        .finally(() => setLoadingStats(false));
    }
  }, [token]);

  const practiceModules = [
    {
      icon: Code,
      title: 'Coding Practice',
      slug: 'coding',
      count: '20 Original Problems',
      description: 'Solve algorithm and data structure problems in Arrays, Strings, Sorting, Trees, and Dynamic Programming.',
      link: '/practice/coding',
      badge: '20 Problems'
    },
    {
      icon: Database,
      title: 'SQL Practice',
      slug: 'sql',
      count: '15 Schema Tasks',
      description: 'Master relational queries, GROUP BY aggregations, INNER/LEFT JOINs, subqueries, and window functions.',
      link: '/practice/sql',
      badge: '15 Tasks'
    },
    {
      icon: CheckSquare,
      title: 'MCQ Practice',
      slug: 'mcq',
      count: '30 Concept Questions',
      description: 'Rapid-fire multiple choice questions testing Java, Python, JS, SQL, HTML, CSS, React, and Git.',
      link: '/practice/mcq',
      badge: '30 MCQs'
    },
    {
      icon: HelpCircle,
      title: 'Quiz Practice',
      slug: 'quiz',
      count: '5 Course Assessments',
      description: 'Comprehensive course-linked quizzes evaluating your knowledge retention and domain mastery.',
      link: '/practice/quiz',
      badge: '5 Quizzes'
    }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Hero Header */}
      <section className="ca-card" style={{
        padding: '3rem 2rem',
        backgroundColor: 'var(--bg-card)',
        textAlign: 'center',
        position: 'relative'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="badge badge-orange">
            <Sparkles size={14} /> CourseArena Practice Arena
          </div>

          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            PRACTICE <span style={{ color: 'var(--accent-orange)' }}>ARENA</span>
          </h1>

          <p style={{ fontSize: '1.4rem', fontStyle: 'italic', fontWeight: 600, color: 'var(--accent-orange)' }}>
            "Learn it. Practice it. Master it."
          </p>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.6 }}>
            Reinforce your course learning with hands-on coding problems, SQL query tasks, multiple-choice questions, and course-linked assessment quizzes.
          </p>
        </div>
      </section>

      {/* User Practice Stats Dashboard */}
      <section>
        <SectionHeader
          title="Your Practice Performance"
          subtitle={token ? "Real-time practice statistics and quiz completion tracking." : "Sign in to track your practice progress and quiz attempt history."}
          badge="Performance Dashboard"
        />

        {!token ? (
          <div className="ca-card" style={{ padding: '1.75rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)' }}>
            <UserCheck size={32} style={{ color: 'var(--accent-orange)', marginBottom: '0.5rem' }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '1rem' }}>
              Sign in to track your practice progress, saved scores, and quiz history.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.95rem' }}>
              Sign In to Track Progress
            </Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem'
          }}>
            <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
                <Trophy size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Quiz Attempts</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats ? stats.quizAttempts : 0}</h3>
              </div>
            </div>

            <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
                <Activity size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Quiz Score</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {stats ? `${stats.averageQuizScorePercentage}%` : '0%'}
                </h3>
              </div>
            </div>

            <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                <Code size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Problems Solved</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>0</h3>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Practice Modules Grid */}
      <section>
        <SectionHeader
          title="Practice Arenas"
          subtitle="Choose your domain and start practicing with 100% original CourseArena problems."
          badge="Practice Modes"
        />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {practiceModules.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="ca-card" style={{
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                backgroundColor: 'var(--bg-card)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--accent-orange-light)',
                    color: 'var(--accent-orange)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={26} />
                  </div>
                  <span className="badge badge-orange">{item.badge}</span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {item.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                    {item.description}
                  </p>
                </div>

                <Link to={item.link} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%' }}>
                  <span>Enter {item.title}</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default PracticePage;
