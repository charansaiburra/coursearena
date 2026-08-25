import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export const TermsPage = () => {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }} className="animate-fade-in">
      <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-orange)', textDecoration: 'none', fontWeight: 700, marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Registration
      </Link>

      <div className="ca-card" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <ShieldCheck size={32} color="var(--accent-orange)" />
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Terms & Conditions</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          Effective Date: August 12, 2026 | Platform Version: CourseArena 2.0
        </p>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>1. Platform Acceptance</h3>
            <p>
              By accessing or creating a student account on CourseArena ("Learn Today. Build Tomorrow."), you agree to comply with and be bound by these terms. If you do not agree to these terms, please do not use the platform.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>2. Account Security & Responsibilities</h3>
            <p>
              Students are responsible for maintaining the confidentiality of their credentials. You agree not to share account access or bypass security controls. CourseArena reserves the right to suspend accounts engaged in abusive practices.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>3. Code Sandbox & Execution Usage</h3>
            <p>
              The CourseArena Online Compiler and Practice Arena provide isolated Docker-based environments. Attempting to exploit, break out of, or perform denial-of-service attacks against sandbox infrastructure is strictly prohibited.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>4. Intellectual Property</h3>
            <p>
              All CourseArena educational materials, lessons, curriculum structures, assessments, and code challenges are original authored content protected by intellectual property laws.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>5. Contact Information</h3>
            <p>
              For inquiries regarding platform terms, please reach out via our support center or email support@coursearena.org.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default TermsPage;
