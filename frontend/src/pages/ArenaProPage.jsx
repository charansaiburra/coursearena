import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { Sparkles, Search, Filter, Calendar, Clock, User, CheckCircle2, ArrowRight, ShieldAlert, Award } from 'lucide-react';

export const ArenaProPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchArenaProCourses = async () => {
      try {
        setLoading(true);
        const data = await apiFetch('/arenapro/courses');
        setCourses(data || []);
      } catch (err) {
        setError(err.message || 'Failed to load ArenaPro courses');
      } finally {
        setLoading(false);
      }
    };

    fetchArenaProCourses();
  }, []);

  // Filter courses by search, category, and level
  const filteredCourses = courses.filter(course => {
    const matchesSearch = searchQuery === '' ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || course.category === selectedCategory;
    const matchesLevel = selectedLevel === 'ALL' || course.level === selectedLevel;

    return matchesSearch && matchesCategory && matchesLevel;
  });

  const categories = ['ALL', ...new Set(courses.map(c => c.category))];
  const levels = ['ALL', ...new Set(courses.map(c => c.level))];

  if (loading) return <LoadingSpinner text="Loading ArenaPro Live Cohorts..." />;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner */}
      <div style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem 2rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '180px',
          height: '180px',
          backgroundColor: 'rgba(249, 115, 22, 0.08)',
          borderRadius: '50%',
          filter: 'blur(30px)',
          pointerEvents: 'none'
        }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }} className="badge badge-orange">
          <Sparkles size={14} /> ArenaPro Live Classes
        </div>

        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          Learn Live. <span style={{ color: 'var(--accent-orange)' }}>Build Further.</span>
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '680px', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          Interactive live cohorts with top industry engineers, real-time system design breakdowns, live code debugging, and scheduled interactive Q&A sessions.
        </p>

        {/* Payment Notice Banner */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.6rem',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          border: '1px solid rgba(37, 99, 235, 0.3)',
          color: 'var(--accent-blue)',
          padding: '0.6rem 1rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.875rem',
          fontWeight: 600
        }}>
          <ShieldAlert size={16} />
          <span>Premium Cohorts — Registration active (Payment integration coming soon)</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="ca-card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 280px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search live cohorts or instructors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            className="form-input"
            style={{ width: 'auto', minWidth: '160px' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {categories.filter(c => c !== 'ALL').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            className="form-input"
            style={{ width: 'auto', minWidth: '140px' }}
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
          >
            <option value="ALL">All Levels</option>
            {levels.filter(l => l !== 'ALL').map(lvl => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <div className="ca-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
          {error}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="ca-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>No ArenaPro live cohorts match your criteria.</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.5rem'
        }}>
          {filteredCourses.map(course => (
            <div key={course.slug} className="ca-card" style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '1.5rem',
              gap: '1rem',
              border: '1px solid var(--border-color)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div className="badge badge-orange" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Sparkles size={12} /> {course.priceStatus || 'Premium'}
                </div>
                {course.isEnrolled && (
                  <div className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <CheckCircle2 size={12} /> Registered
                  </div>
                )}
              </div>

              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                  {course.title}
                </h3>
                <p style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.925rem',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {course.description}
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.6rem',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-secondary)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <User size={14} style={{ color: 'var(--accent-orange)' }} />
                  <span style={{ fontWeight: 600 }}>{course.instructor}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Award size={14} style={{ color: 'var(--accent-blue)' }} />
                  <span>{course.level}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                  <span>{course.duration}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                  <span>{course.totalSessions} Live Sessions</span>
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                <Link to={`/arenapro/${course.slug}`} className="btn btn-primary" style={{ width: '100%' }}>
                  <span>{course.isEnrolled ? "Open Live Cohort" : "Register / View Details"}</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ArenaProPage;
