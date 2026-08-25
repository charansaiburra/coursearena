import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';

export const PrivacyPage = () => {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }} className="animate-fade-in">
      <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-orange)', textDecoration: 'none', fontWeight: 700, marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Registration
      </Link>

      <div className="ca-card" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <Lock size={32} color="var(--accent-orange)" />
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Privacy Policy</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          Effective Date: August 12, 2026 | Platform Version: CourseArena 2.0
        </p>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>1. Data We Collect</h3>
            <p>
              CourseArena collects minimal necessary student data to provide learning services: your full name, email address, password hash (hashed securely using BCrypt), lesson progress records, and practice activity submissions.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>2. How We Protect Your Data</h3>
            <p>
              All passwords are stored as salted BCrypt hashes. Communications take place over encrypted HTTP channels. JWT bearer tokens are stored in client storage and evaluated per request.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>3. Data Sharing & Third Parties</h3>
            <p>
              CourseArena does not sell, rent, or trade student personal information to third parties. Data is utilized exclusively for course tracking, progress analytics, and security logging.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>4. Student Data Rights</h3>
            <p>
              You have the right to request access to your stored account data, unenroll from courses, or request account removal at any time.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPage;
