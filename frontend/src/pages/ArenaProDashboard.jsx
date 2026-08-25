import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Sparkles, Calendar, Clock, Video, User, CheckCircle2, ArrowRight, ShieldAlert, X, ExternalLink, Trash2 } from 'lucide-react';

export const ArenaProDashboard = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Session Schedule Modal state
  const [activeCourseSlug, setActiveCourseSlug] = useState(null);
  const [courseSessions, setCourseSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  // Unenroll Modal state
  const [unenrollSlug, setUnenrollSlug] = useState(null);
  const [unenrollLoading, setUnenrollLoading] = useState(false);

  const fetchMyArenaProCourses = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/arenapro/my-courses');
      setEnrollments(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load your ArenaPro registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyArenaProCourses();
  }, []);

  const handleOpenSessions = async (slug) => {
    setActiveCourseSlug(slug);
    setLoadingSessions(true);
    try {
      const data = await apiFetch(`/arenapro/my-courses/${slug}/sessions`);
      setCourseSessions(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch session details');
    } finally {
      setLoadingSessions(false);
    }
  };

  const handleUnenroll = async () => {
    if (!unenrollSlug) return;
    setUnenrollLoading(true);
    try {
      await apiFetch(`/arenapro/courses/${unenrollSlug}/enroll`, {
        method: 'DELETE',
      });
      setUnenrollSlug(null);
      await fetchMyArenaProCourses();
    } catch (err) {
      setError(err.message || 'Failed to cancel registration');
    } finally {
      setUnenrollLoading(false);
    }
  };

  if (loading && enrollments.length === 0) return <LoadingSpinner text="Loading Your ArenaPro Dashboard..." />;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader
        title="My ArenaPro Dashboard"
        subtitle="Manage your active ArenaPro live cohort registrations, view upcoming session schedules, and access live interactive meeting links."
        badge="ArenaPro Workspace"
      />

      {error && (
        <div className="ca-card" style={{ padding: '1.25rem', color: 'var(--danger)', textAlign: 'center' }}>
          {error}
        </div>
      )}

      {enrollments.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No ArenaPro Registrations Yet"
          description="You haven't registered for an ArenaPro course yet. Browse our live interactive cohorts to join premier engineering sessions!"
          action={
            <Link to="/arenapro" className="btn btn-primary" style={{ padding: '0.8rem 1.75rem' }}>
              <span>Explore ArenaPro</span>
              <ArrowRight size={18} />
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {enrollments.map(item => (
            <div key={item.courseSlug} className="ca-card" style={{
              padding: '1.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              border: '1px solid var(--border-color)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }} className="badge badge-orange">
                    <Sparkles size={12} /> {item.priceStatus || 'Premium'}
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {item.courseTitle}
                  </h3>
                </div>

                <button
                  onClick={() => setUnenrollSlug(item.courseSlug)}
                  className="btn btn-secondary"
                  style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)', padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}
                >
                  <Trash2 size={14} /> Cancel Registration
                </button>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                {item.description}
              </p>

              {/* Specs & Enrollment Info */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1.25rem',
                fontSize: '0.875rem',
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-secondary)',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div>Instructor: <strong style={{ color: 'var(--text-primary)' }}>{item.instructor}</strong></div>
                <div>Category: <strong style={{ color: 'var(--text-primary)' }}>{item.category}</strong></div>
                <div>Level: <strong style={{ color: 'var(--text-primary)' }}>{item.level}</strong></div>
                <div>Registered On: <strong style={{ color: 'var(--text-primary)' }}>{new Date(item.enrolledAt).toLocaleDateString()}</strong></div>
              </div>

              {/* Highlighted Next Session */}
              {item.nextSession ? (
                <div style={{
                  border: '1px solid rgba(249, 115, 22, 0.3)',
                  backgroundColor: 'rgba(249, 115, 22, 0.05)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-orange)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Next Live Session
                    </span>
                    <span className="badge badge-orange">{item.nextSession.sessionStatus}</span>
                  </div>

                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{item.nextSession.title}</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.nextSession.description}</p>

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span>Start: <strong style={{ color: 'var(--text-primary)' }}>{new Date(item.nextSession.startTime).toLocaleString()}</strong></span>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No upcoming sessions scheduled at this moment.
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button
                  onClick={() => handleOpenSessions(item.courseSlug)}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  <Video size={16} />
                  <span>View All Sessions & Meeting Links</span>
                </button>
                <Link to={`/arenapro/${item.courseSlug}`} className="btn btn-secondary">
                  <span>Course Details</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Session Schedule Modal */}
      {activeCourseSlug && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          animation: 'fadeIn 0.2s ease forwards'
        }}>
          <div className="ca-card" style={{
            width: '100%',
            maxWidth: '680px',
            maxHeight: '85vh',
            overflowY: 'auto',
            padding: '2rem',
            position: 'relative'
          }}>
            <button
              onClick={() => setActiveCourseSlug(null)}
              style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Video size={20} style={{ color: 'var(--accent-orange)' }} />
              <span>Live Cohort Sessions & Access Links</span>
            </h3>

            {loadingSessions ? (
              <LoadingSpinner text="Fetching Session Links..." />
            ) : courseSessions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No sessions found for this cohort.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {courseSessions.map((sess, i) => (
                  <div key={sess.id || i} style={{
                    padding: '1.25rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{sess.title}</h4>
                      <span className={`badge ${sess.sessionStatus === 'LIVE' ? 'badge-orange' : 'badge-blue'}`}>
                        {sess.sessionStatus}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{sess.description}</p>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Start: <strong>{new Date(sess.startTime).toLocaleString()}</strong>
                    </div>

                    {/* Meeting Link behavior requirement */}
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem 1rem',
                      backgroundColor: sess.meetingUrl ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.875rem'
                    }}>
                      {sess.meetingUrl ? (
                        <a href={sess.meetingUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--success)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
                          <ExternalLink size={16} /> Join Live Meeting
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          {sess.meetingStatusNotice || "Online meeting link will be available before the session."}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unenroll Modal */}
      {unenrollSlug && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          zIndex: 1200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div className="ca-card" style={{ width: '100%', maxWidth: '440px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Cancel ArenaPro Registration?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Are you sure you want to cancel your registration for this ArenaPro live cohort?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setUnenrollSlug(null)} className="btn btn-secondary" disabled={unenrollLoading}>
                Keep Registration
              </button>
              <button onClick={handleUnenroll} className="btn btn-primary" style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }} disabled={unenrollLoading}>
                {unenrollLoading ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArenaProDashboard;
