import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { Sparkles, Calendar, Clock, User, Award, CheckCircle2, ArrowRight, ShieldAlert, Video, AlertCircle } from 'lucide-react';

export const ArenaProDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const [courseData, sessionData] = await Promise.all([
        apiFetch(`/arenapro/courses/${slug}`),
        apiFetch(`/arenapro/courses/${slug}/sessions`)
      ]);
      setCourse(courseData);
      setSessions(sessionData || []);
    } catch (err) {
      setError(err.message || 'Failed to load ArenaPro course details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseDetails();
  }, [slug]);

  const handleRegister = async () => {
    if (!user) {
      navigate('/login', { state: { returnUrl: `/arenapro/${slug}` } });
      return;
    }

    setRegistering(true);
    setError('');
    setSuccessMsg('');

    try {
      await apiFetch(`/arenapro/courses/${slug}/enroll`, {
        method: 'POST',
      });
      setSuccessMsg('You are registered for this ArenaPro course. Premium access active.');
      await fetchCourseDetails();
    } catch (err) {
      setError(err.message || 'Failed to register for ArenaPro course');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading ArenaPro Cohort Details..." />;

  if (error && !course) {
    return (
      <div className="ca-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
        {error}
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Course Hero Header */}
      <div style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem 2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <span className="badge badge-orange" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Sparkles size={14} /> ArenaPro Live Cohort
          </span>
          <span className="badge badge-gray">{course.category}</span>
          <span className="badge badge-gray">{course.level}</span>
          {course.isEnrolled && (
            <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <CheckCircle2 size={14} /> You're Registered
            </span>
          )}
        </div>

        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {course.title}
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, maxWidth: '800px' }}>
          {course.description}
        </p>

        {/* Quick Specs */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-color)',
          fontSize: '0.95rem',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} style={{ color: 'var(--accent-orange)' }} />
            <span>Instructor: <strong>{course.instructor}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} style={{ color: 'var(--accent-blue)' }} />
            <span>Duration: <strong>{course.duration}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={18} style={{ color: 'var(--text-muted)' }} />
            <span>Total Live Sessions: <strong>{course.totalSessions}</strong></span>
          </div>
        </div>

        {/* Payment Notice */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          border: '1px solid rgba(37, 99, 235, 0.3)',
          color: 'var(--accent-blue)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.9rem',
          fontWeight: 600,
          marginTop: '0.5rem'
        }}>
          <ShieldAlert size={18} />
          <span>{course.paymentNotice}</span>
        </div>

        {/* Registration CTAs & Messaging */}
        {successMsg && (
          <div style={{
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: 'var(--success)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.95rem'
          }}>
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'var(--danger)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.95rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
          {course.isEnrolled ? (
            <Link to="/arenapro/dashboard" className="btn btn-primary" style={{ padding: '0.85rem 1.75rem' }}>
              <span>Open ArenaPro Dashboard</span>
              <ArrowRight size={18} />
            </Link>
          ) : (
            <button
              onClick={handleRegister}
              disabled={registering}
              className="btn btn-primary"
              style={{ padding: '0.85rem 2rem' }}
            >
              <Sparkles size={18} />
              <span>{registering ? 'Registering...' : 'Register for ArenaPro'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Session Schedule */}
      <div className="ca-card" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Video size={20} style={{ color: 'var(--accent-orange)' }} />
          <span>Live Session Schedule</span>
        </h2>

        {sessions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No live sessions scheduled yet for this cohort.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {sessions.map((sess, idx) => (
              <div key={sess.id || idx} style={{
                padding: '1.25rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {sess.title}
                  </h3>
                  <span className={`badge ${
                    sess.sessionStatus === 'LIVE' ? 'badge-orange' :
                    sess.sessionStatus === 'COMPLETED' ? 'badge-gray' : 'badge-blue'
                  }`}>
                    {sess.sessionStatus}
                  </span>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 1.5 }}>
                  {sess.description}
                </p>

                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  marginTop: '0.2rem'
                }}>
                  <span>Instructor: <strong style={{ color: 'var(--text-primary)' }}>{sess.instructor}</strong></span>
                  <span>Start: <strong style={{ color: 'var(--text-primary)' }}>{new Date(sess.startTime).toLocaleString()}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArenaProDetail;
