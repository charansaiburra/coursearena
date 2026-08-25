import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, CheckCircle, Trash2, Layers, Award } from 'lucide-react';
import ProgressBar from './ProgressBar';

export const CourseCard = ({ course, isEnrolled = false, progress = null, onUnenroll = null }) => {
  const {
    title,
    slug,
    description,
    thumbnailUrl,
    category = 'Core Engineering',
    difficulty = 'Beginner',
    lessonsCount = 0
  } = course;

  const totalLessons = lessonsCount || (course.lessons ? course.lessons.length : 0);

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
        backgroundColor: 'var(--bg-secondary)',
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
          display: 'flex',
          gap: '0.4rem'
        }}>
          <span className="badge badge-gray">{category}</span>
          <span className="badge badge-blue">{difficulty}</span>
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

        {/* Specs row: Lesson Count */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <Layers size={14} style={{ color: 'var(--accent-orange)' }} />
          <span>{totalLessons > 0 ? `${totalLessons} Structured Lessons` : 'Core Engineering Curriculum'}</span>
        </div>

        {isEnrolled && progress && (
          <div style={{ marginTop: '0.2rem' }}>
            <ProgressBar percentage={progress.completionPercentage} showLabel={true} />
          </div>
        )}

        {/* Footer CTA */}
        <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
          {isEnrolled ? (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Link to={`/courses/${slug}/lessons`} className="btn btn-primary" style={{ flex: 1 }}>
                <span>Continue</span>
                <ArrowRight size={16} />
              </Link>

              {onUnenroll && (
                <button
                  onClick={() => onUnenroll(course)}
                  className="btn btn-secondary"
                  style={{
                    padding: '0.75rem',
                    color: 'var(--danger)',
                    borderColor: 'rgba(239, 68, 68, 0.3)',
                    backgroundColor: 'transparent'
                  }}
                  title="Remove Course / Unenroll"
                  aria-label="Remove Course from My Learning"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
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
