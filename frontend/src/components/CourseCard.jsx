import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, CheckCircle } from 'lucide-react';
import ProgressBar from './ProgressBar';

export const CourseCard = ({ course, isEnrolled = false, progress = null }) => {
  const { title, slug, description, thumbnailUrl } = course;

  return (
    <div className="glass-card animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Thumbnail or Image Placeholder */}
      <div style={{
        height: '160px',
        width: '100%',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <BookOpen size={48} style={{ color: 'var(--accent-indigo)', opacity: 0.8 }} />
        )}
        {isEnrolled && (
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
          }} className="badge badge-success">
            <CheckCircle size={12} /> Enrolled
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.75rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>{title}</h3>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1
        }}>
          {description}
        </p>

        {isEnrolled && progress && (
          <div style={{ marginTop: '0.5rem' }}>
            <ProgressBar percentage={progress.completionPercentage} showLabel={true} />
          </div>
        )}

        {/* Footer Actions */}
        <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}>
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
