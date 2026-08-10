import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, CheckCircle, Clock, Layers } from 'lucide-react';
import ProgressBar from './ProgressBar';

export const CourseCard = ({ course, isEnrolled = false, progress = null }) => {
  const { title, slug, description, thumbnailUrl, category = 'Core Engineering', difficulty = 'Beginner' } = course;

  return (
    <div className="ca-card" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
    }}>
      {/* Top Banner / Image area */}
      <div style={{
        height: '140px',
        width: '100%',
        backgroundColor: '#0B0B0B',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '1rem'
      }}>
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
            <BookOpen size={36} style={{ color: 'var(--accent-orange)' }} />
          </div>
        )}

        {isEnrolled && (
          <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
          }} className="badge badge-green">
            <CheckCircle size={12} /> Enrolled
          </div>
        )}

        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
        }} className="badge badge-gray">
          {category}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.75rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
        <p style={{
          color: 'var(--text-muted)',
          fontSize: '0.925rem',
          lineHeight: 1.5,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1
        }}>
          {description}
        </p>

        {isEnrolled && progress && (
          <div style={{ marginTop: '0.4rem' }}>
            <ProgressBar percentage={progress.completionPercentage} showLabel={true} />
          </div>
        )}

        {/* Footer CTA */}
        <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid #262626' }}>
          {isEnrolled ? (
            <Link to={`/courses/${slug}/lessons`} className="btn btn-primary" style={{ width: '100%' }}>
              <span>Continue Learning</span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link to={`/courses/${slug}`} className="btn btn-secondary" style={{ width: '100%' }}>
              <span>View Course</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
