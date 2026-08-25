import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import LearningPathCard from '../components/LearningPathCard';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import {
  Search,
  BookOpen,
  ArrowRight,
  Sparkles,
  Filter,
  ArrowUpDown,
  GraduationCap
} from 'lucide-react';

export const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [userEnrollments, setUserEnrollments] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [sortBy, setSortBy] = useState('Popular');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { token } = useAuth();

  const categories = [
    'All',
    'Web Development',
    'Programming',
    'Backend',
    'Databases',
    'Data / AI',
    'Cloud / DevOps',
    'Security',
    'Productivity & Tools',
    'Markup & Formats'
  ];

  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const courseList = await apiFetch('/courses');
        setCourses(courseList);

        if (token) {
          try {
            const enrollments = await apiFetch('/enrollments');
            setUserEnrollments(enrollments);

            const dash = await apiFetch('/dashboard');
            setDashboardData(dash);
          } catch (e) {
            console.warn('Could not fetch user enrollments:', e);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load courses');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const enrolledSlugsMap = new Map();
  userEnrollments.forEach(e => enrolledSlugsMap.set(e.courseSlug, e));

  const progressMap = new Map();
  if (dashboardData && dashboardData.enrolledCourses) {
    dashboardData.enrolledCourses.forEach(c => progressMap.set(c.slug || c.courseSlug, c));
  }

  // Multi-tier filtering & sorting
  const filteredCourses = courses.filter(course => {
    const matchesSearch =
      course.title.toLowerCase().includes(search.toLowerCase()) ||
      course.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      (course.category && course.category.toLowerCase() === selectedCategory.toLowerCase());

    const matchesDifficulty =
      selectedDifficulty === 'All' ||
      (course.difficulty && course.difficulty.toLowerCase() === selectedDifficulty.toLowerCase());

    return matchesSearch && matchesCategory && matchesDifficulty;
  }).sort((a, b) => {
    if (sortBy === 'A-Z') return a.title.localeCompare(b.title);
    if (sortBy === 'Newest') return b.id - a.id;
    return a.id - b.id; // Popular / Default
  });

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  // 6 Complete Learning Paths referencing real backend courses
  const learningPaths = [
    {
      title: 'Full-Stack Developer',
      description: 'Master complete end-to-end web engineering from responsive UI design to Spring Boot REST APIs and Docker deployment.',
      steps: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'REST APIs', 'Spring Boot', 'SQL', 'MySQL', 'Git', 'Docker'],
      ctaText: 'Start Full-Stack Path',
      targetUrl: '/courses/java-fundamentals',
      isPopular: true
    },
    {
      title: 'Java Backend Developer',
      description: 'Build enterprise REST microservices using Core Java, OOP, DSA, SQL, Spring Boot, MySQL, and Docker.',
      steps: ['Java', 'OOP', 'DSA', 'SQL', 'Spring Boot', 'REST APIs', 'MySQL', 'Git', 'Docker'],
      ctaText: 'Explore Java Path',
      targetUrl: '/courses/java-fundamentals'
    },
    {
      title: 'Python Developer',
      description: 'Learn Python programming, data structures, relational databases, Django web frameworks, and microservices.',
      steps: ['Python', 'DSA', 'SQL', 'Django', 'REST APIs', 'Git', 'Docker'],
      ctaText: 'Explore Python Path',
      targetUrl: '/courses/python-fundamentals'
    },
    {
      title: 'Frontend Developer',
      description: 'Create responsive web apps using modern HTML5, CSS3, Responsive Web Design, JavaScript, TypeScript, and React.',
      steps: ['HTML', 'CSS', 'Responsive Web Design', 'JavaScript', 'TypeScript', 'React', 'Web Accessibility'],
      ctaText: 'Explore Frontend Path',
      targetUrl: '/courses/html'
    },
    {
      title: 'AI / ML Developer',
      description: 'Develop machine learning models, statistical data workflows, and Generative AI applications with Python.',
      steps: ['Python', 'NumPy', 'Pandas', 'Statistics', 'Data Science', 'Machine Learning', 'Generative AI'],
      ctaText: 'Explore AI Path',
      targetUrl: '/courses/python-fundamentals'
    },
    {
      title: 'Data Science Developer',
      description: 'Extract actionable data insights using scientific Python computing libraries, statistics, and Matplotlib.',
      steps: ['Python', 'NumPy', 'Pandas', 'Statistics', 'SciPy', 'Matplotlib', 'Data Science', 'Machine Learning'],
      ctaText: 'Explore Data Science Path',
      targetUrl: '/courses/python-fundamentals'
    }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
      {/* HERO SECTION */}
      <section className="ca-card" style={{
        padding: '3.5rem 2rem',
        backgroundColor: 'var(--bg-card)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
          <div className="badge badge-orange" style={{ fontSize: '0.85rem' }}>
            <Sparkles size={14} /> Official Platform Tagline
          </div>

          <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.15, color: 'var(--text-primary)' }}>
            COURSE<span style={{ color: 'var(--accent-orange)' }}>ARENA</span>
          </h1>

          <p style={{ fontSize: '1.5rem', fontStyle: 'italic', fontWeight: 600, color: 'var(--accent-orange)' }}>
            "Learn Today. Build Tomorrow."
          </p>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', lineHeight: 1.6, maxWidth: '720px' }}>
            Comprehensive learning ecosystem covering Web Development, Programming, Backend, Databases, Data & AI, Cloud & DevOps, Security, Productivity, and Markup Formats.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginTop: '0.75rem' }}>
            <a href="#catalog-section" className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1.05rem' }}>
              <span>Explore All {courses.length > 0 ? courses.length : '75'} Courses</span>
              <ArrowRight size={18} />
            </a>
            <a href="#learning-paths-section" className="btn btn-secondary" style={{ padding: '0.85rem 2rem', fontSize: '1.05rem' }}>
              <span>Explore Learning Paths</span>
            </a>
          </div>
        </div>
      </section>

      {/* CONTINUE LEARNING */}
      {token && userEnrollments.length > 0 && (
        <section>
          <SectionHeader
            title="Continue Learning"
            subtitle="Resume your active course enrollments and track your completion progress."
            badge="Learning Workspace"
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {userEnrollments.map((enrollment) => {
              const prog = progressMap.get(enrollment.courseSlug);
              return (
                <div key={enrollment.id} className="ca-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <span className="badge badge-orange" style={{ marginBottom: '0.4rem' }}>Active Course</span>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{enrollment.courseTitle}</h3>
                  </div>

                  {prog && <ProgressBar percentage={prog.completionPercentage} showLabel={true} />}

                  <Link to={`/courses/${enrollment.courseSlug}/lessons`} className="btn btn-primary" style={{ marginTop: 'auto', width: '100%' }}>
                    <span>Continue Course</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ALL COURSES CATALOG & FILTERS */}
      <section id="catalog-section">
        <SectionHeader
          title="Comprehensive Course Catalog"
          subtitle={`Explore ${filteredCourses.length} of ${courses.length} production-grade technology courses.`}
          badge="Course Ecosystem"
        />

        {/* Search & Filter Controls Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
          {/* Search Box */}
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={22} style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--accent-orange)'
            }} />
            <input
              type="text"
              className="form-input"
              style={{
                paddingLeft: '3.2rem',
                paddingRight: '1rem',
                paddingTop: '0.85rem',
                paddingBottom: '0.85rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '1rem',
                backgroundColor: 'var(--bg-card)'
              }}
              placeholder="Search 75 courses, skills, frameworks (e.g. Python, React, Docker, AWS, SQL)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category Tabs Filter */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.4rem',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: '0.5rem' }}>
              Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: selectedCategory === cat ? 'var(--accent-orange)' : 'var(--bg-card)',
                  color: selectedCategory === cat ? '#FFFFFF' : 'var(--text-secondary)',
                  border: selectedCategory === cat ? '1px solid var(--accent-orange)' : '1px solid var(--border-color)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Difficulty & Sorting Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                Difficulty:
              </span>
              {difficulties.map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: selectedDifficulty === diff ? 'var(--bg-secondary)' : 'transparent',
                    color: selectedDifficulty === diff ? 'var(--accent-orange)' : 'var(--text-muted)',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  {diff}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowUpDown size={14} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Sort:</span>
              {['Popular', 'Newest', 'A-Z'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSortBy(s)}
                  style={{
                    padding: '0.25rem 0.6rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: sortBy === s ? 'var(--bg-secondary)' : 'transparent',
                    color: sortBy === s ? 'var(--accent-orange)' : 'var(--text-muted)',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Course Grid */}
        {loading ? (
          <LoadingSpinner text="Loading 75 Comprehensive Courses..." />
        ) : error ? (
          <div className="ca-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
            {error}
          </div>
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            title="No courses match your criteria"
            description="Try selecting another category or clear your search input."
          />
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: '1.5rem'
          }}>
            {filteredCourses.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={enrolledSlugsMap.has(course.slug)}
                progress={progressMap.get(course.slug)}
              />
            ))}
          </div>
        )}
      </section>

      {/* LEARNING PATHS */}
      <section id="learning-paths-section">
        <SectionHeader
          title="Career Learning Paths"
          subtitle="Connected course sequences taking you step-by-step from foundational syntax to building production applications."
          badge="Structured Roadmaps"
        />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {learningPaths.map((path, idx) => (
            <LearningPathCard key={idx} path={path} />
          ))}
        </div>
      </section>

      {/* FULL-STACK FEATURE ROADMAP */}
      <section className="ca-card" style={{ padding: '2.5rem 2rem', backgroundColor: 'var(--bg-card)' }}>
        <SectionHeader
          title="Become a Full-Stack Developer"
          subtitle="Follow CourseArena's structured 10-step full-stack learning roadmap."
          badge="Featured Roadmap"
        />

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.75rem',
          padding: '1.5rem',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)'
        }}>
          {[
            'HTML', 'CSS', 'JavaScript', 'React', 'REST APIs',
            'Spring Boot', 'SQL', 'MySQL', 'Git & GitHub', 'Full-Stack Project'
          ].map((step, idx, arr) => (
            <React.Fragment key={idx}>
              <div style={{
                padding: '0.6rem 1.1rem',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--accent-orange)',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 700,
                fontSize: '0.95rem',
                color: 'var(--text-primary)'
              }}>
                {step}
              </div>
              {idx < arr.length - 1 && (
                <span style={{ color: 'var(--accent-orange)', fontWeight: 700, fontSize: '1.1rem' }}>↓</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Courses;
