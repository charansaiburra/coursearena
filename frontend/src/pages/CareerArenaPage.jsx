import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SectionHeader from '../components/SectionHeader';
import {
  Briefcase,
  Calculator,
  Brain,
  MessageSquare,
  Code2,
  Database,
  Cpu,
  HelpCircle,
  Building2,
  CheckSquare,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Lock,
  Compass,
  Layers,
  PlayCircle,
  History
} from 'lucide-react';

export const CareerArenaPage = () => {
  const { token } = useAuth();
  const [careerStats, setCareerStats] = useState(null);

  useEffect(() => {
    if (token) {
      apiFetch('/career/progress')
        .then(data => setCareerStats(data))
        .catch(err => console.warn('Could not load career progress:', err));
    }
  }, [token]);

  const careerModules = [
    {
      icon: Calculator,
      title: 'Quantitative Aptitude',
      link: '/career-arena/aptitude',
      description: 'Percentages, Profit & Loss, Ratios, Time & Work, Speed, Interest, Probability & DI.',
      badge: '150 Questions'
    },
    {
      icon: Brain,
      title: 'Logical Reasoning',
      link: '/career-arena/reasoning',
      description: 'Number Series, Coding-Decoding, Blood Relations, Seating, Syllogisms, Clocks & Calendars.',
      badge: '140 Questions'
    },
    {
      icon: MessageSquare,
      title: 'Verbal Ability',
      link: '/career-arena/verbal',
      description: 'Reading Comprehension, Sentence Correction, Synonyms, Grammar & Communication.',
      badge: '96 Questions'
    },
    {
      icon: Code2,
      title: 'Coding Interview',
      link: '/practice/coding',
      description: 'Original algorithm and data structure problems integrated with Monaco Online Compiler.',
      badge: 'Monaco IDE'
    },
    {
      icon: Database,
      title: 'SQL Interview',
      link: '/practice/sql',
      description: 'Relational queries, GROUP BY aggregations, INNER/LEFT JOINs, subqueries & CTEs.',
      badge: 'SQL Engine'
    },
    {
      icon: Cpu,
      title: 'Core Computer Science',
      link: '/career-arena/core-cs',
      description: 'OOP, Database Systems, Operating Systems, Computer Networks & Algorithms.',
      badge: '144 Questions'
    },
    {
      icon: Layers,
      title: 'Project Defense & Architecture',
      link: '/career-arena/project-interview',
      description: 'Deep preparation for project introduction, tech stack justification, security & 10x scaling.',
      badge: 'Deep Defense'
    },
    {
      icon: PlayCircle,
      title: 'Interactive Interview Session',
      link: '/career-arena/interview-session',
      description: 'Simulated practice session mode with revealable evaluation criteria & sample responses.',
      badge: 'Session Mode'
    },
    {
      icon: Building2,
      title: 'Company Preparation Tracks',
      link: '/career-arena/companies',
      description: 'Curated preparation tracks for TCS, Infosys, Accenture, Wipro, Amazon, Microsoft & Google.',
      badge: '16 Tracks'
    },
    {
      icon: CheckSquare,
      title: 'Placement Mock Tests',
      link: '/career-arena/mock-tests',
      description: 'Timed full placement exams and topic mock assessments with attempt tracking.',
      badge: '15 Mock Tests'
    },
    {
      icon: History,
      title: 'My Career Attempts',
      link: '/career-arena/attempts',
      description: 'View full history of completed placement tests, score accuracy, and assessment dates.',
      badge: 'Attempt Log'
    }
  ];

  const placementRoadmap = [
    { step: 1, title: 'Programming Fundamentals', desc: 'Master Java or Python core syntax', link: '/courses' },
    { step: 2, title: 'Data Structures & Algorithms', desc: 'Arrays, Strings, Trees & Dynamic Programming', link: '/practice/coding' },
    { step: 3, title: 'SQL & Database Design', desc: 'Queries, JOINs & Schema normalization', link: '/practice/sql' },
    { step: 4, title: 'Core Computer Science', desc: 'OOP, OS, DBMS & Computer Networks', link: '/career-arena/core-cs' },
    { step: 5, title: 'Quantitative Aptitude', desc: 'Percentages, Ratios, Speed & Probability', link: '/career-arena/aptitude' },
    { step: 6, title: 'Logical Reasoning', desc: 'Series, Coding-Decoding, Blood Relations & Puzzles', link: '/career-arena/reasoning' },
    { step: 7, title: 'Verbal Ability & Reading', desc: 'Comprehension passages, Grammar & Vocabulary', link: '/career-arena/verbal' },
    { step: 8, title: 'Technical Coding Practice', desc: 'Monaco IDE algorithmic problem solving', link: '/practice/coding' },
    { step: 9, title: 'Technical Interview Track', desc: 'Java, Spring Boot, SQL & System concepts', link: '/career-arena/core-cs' },
    { step: 10, title: 'Project Interview Defense', desc: 'Architecture, Security & Scalability defense', link: '/career-arena/project-interview' },
    { step: 11, title: 'HR & Behavioral Interview', desc: 'Elevator pitch & STAR method responses', link: '/career-arena/interview-session' },
    { step: 12, title: 'Placement Mock Exams', desc: '15 Timed placement mock assessments', link: '/career-arena/mock-tests' },
    { step: 13, title: 'Final Job Ready State', desc: 'Verified placement readiness dashboard', link: '/career-arena/progress' }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Subnavigation Bar */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        overflowX: 'auto',
        paddingBottom: '0.5rem',
        borderBottom: '1px solid var(--border-color)'
      }}>
        {[
          { label: 'Home', link: '/career-arena' },
          { label: 'Aptitude', link: '/career-arena/aptitude' },
          { label: 'Reasoning', link: '/career-arena/reasoning' },
          { label: 'Verbal', link: '/career-arena/verbal' },
          { label: 'Coding', link: '/practice/coding' },
          { label: 'SQL', link: '/practice/sql' },
          { label: 'Core CS', link: '/career-arena/core-cs' },
          { label: 'Project Prep', link: '/career-arena/project-interview' },
          { label: 'Interview Session', link: '/career-arena/interview-session' },
          { label: 'Companies', link: '/career-arena/companies' },
          { label: 'Mock Tests', link: '/career-arena/mock-tests' },
          { label: 'Attempts', link: '/career-arena/attempts' },
          { label: 'Progress', link: '/career-arena/progress' }
        ].map((nav, idx) => (
          <Link
            key={idx}
            to={nav.link}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: nav.label === 'Home' ? 'var(--accent-orange-light)' : 'var(--bg-secondary)',
              color: nav.label === 'Home' ? 'var(--accent-orange)' : 'var(--text-secondary)',
              border: nav.label === 'Home' ? '1px solid var(--accent-orange)' : '1px solid var(--border-color)',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              whiteSpace: 'nowrap'
            }}
          >
            {nav.label}
          </Link>
        ))}
      </div>

      {/* Hero Header */}
      <section className="ca-card" style={{ padding: '3rem 2rem', backgroundColor: 'var(--bg-card)', textAlign: 'center' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="badge badge-orange">
            <Sparkles size={14} /> Career Preparation Platform V3
          </div>

          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            CAREER <span style={{ color: 'var(--accent-orange)' }}>ARENA</span>
          </h1>

          <p style={{ fontSize: '1.4rem', fontStyle: 'italic', fontWeight: 600, color: 'var(--accent-orange)' }}>
            "Prepare with purpose. Perform with confidence."
          </p>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
            Deep campus placement & technical interview preparation: 667 original questions, 15 placement mock tests, project architecture defense, guided interview sessions, and data-driven career readiness analytics.
          </p>
        </div>
      </section>

      {/* Career Readiness Dashboard Card */}
      <section>
        <SectionHeader title="Career Readiness Dashboard" subtitle={token ? "Real-time attempt statistics and preparation tracking." : "Complete assessments to calculate your career readiness score."} badge="Readiness Tracker" />

        {!token ? (
          <div className="ca-card" style={{ padding: '1.75rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)' }}>
            <Lock size={32} style={{ color: 'var(--accent-orange)', marginBottom: '0.5rem' }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '1rem' }}>
              Sign in to track your career mock attempts, performance analysis, and course recommendations.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.95rem' }}>
              Sign In to Track Readiness
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
                <CheckSquare size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mock Tests Attempted</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{careerStats ? careerStats.totalTestsAttempted : 0}</h3>
              </div>
            </div>

            <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)' }}>
                <TrendingUp size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Score</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{careerStats ? `${careerStats.averageScorePercentage}%` : '0%'}</h3>
              </div>
            </div>

            <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                <Sparkles size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Best Score</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{careerStats ? `${careerStats.bestScorePercentage}%` : '0%'}</h3>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Modules Grid */}
      <section>
        <SectionHeader title="Preparation Modules" subtitle="Comprehensive preparation tracks with original CourseArena material." badge="11 Modules" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {careerModules.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="ca-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', backgroundColor: 'var(--bg-card)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-orange-light)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={24} />
                  </div>
                  <span className="badge badge-orange">{item.badge}</span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{item.description}</p>
                </div>

                <Link to={item.link} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%', fontSize: '0.9rem' }}>
                  <span>Enter {item.title}</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 13-Stage Placement Roadmap */}
      <section>
        <SectionHeader title="13-Stage Placement Preparation Roadmap" subtitle="Follow the structured roadmap to achieve complete job readiness." badge="13 Stages" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {placementRoadmap.map(step => (
            <div key={step.step} className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-orange">Stage {step.step}</span>
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{step.title}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{step.desc}</p>
              <Link to={step.link} style={{ fontSize: '0.85rem', color: 'var(--accent-orange)', textDecoration: 'none', fontWeight: 700, marginTop: 'auto' }}>
                Explore Stage →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CareerArenaPage;
