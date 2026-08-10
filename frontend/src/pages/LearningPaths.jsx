import React from 'react';
import SectionHeader from '../components/SectionHeader';
import LearningPathCard from '../components/LearningPathCard';

export const LearningPaths = () => {
  const learningPaths = [
    {
      title: 'Full-Stack Developer',
      description: 'Master end-to-end web application engineering from responsive UI design to Spring Boot REST microservices.',
      steps: ['HTML', 'CSS', 'JavaScript', 'React', 'REST APIs', 'Spring Boot', 'SQL', 'Git & GitHub'],
      ctaText: 'Start Full-Stack Path',
      targetUrl: '/courses/java-fundamentals',
      isPopular: true
    },
    {
      title: 'Java Backend Developer',
      description: 'Build enterprise-grade REST microservices using Core Java, Spring Boot, SQL, and API security.',
      steps: ['Java', 'Spring Boot', 'SQL', 'MySQL', 'REST APIs'],
      ctaText: 'Explore Java Path',
      targetUrl: '/courses/java-fundamentals'
    },
    {
      title: 'Python Developer',
      description: 'Learn Python syntax, object-oriented concepts, algorithms, and backend server development.',
      steps: ['Python', 'Data Structures', 'Django', 'SQL'],
      ctaText: 'Explore Python Path',
      targetUrl: '/courses/python-fundamentals'
    },
    {
      title: 'Frontend Developer',
      description: 'Create responsive web apps using modern HTML5, CSS3, JavaScript ES6+, and React framework.',
      steps: ['HTML', 'CSS', 'Responsive Web', 'JavaScript', 'React'],
      ctaText: 'Explore Frontend Path',
      targetUrl: '/courses/html'
    },
    {
      title: 'AI & Machine Learning',
      description: 'Develop machine learning models, statistical analyses, and Generative AI applications with Python.',
      steps: ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Machine Learning', 'Generative AI'],
      ctaText: 'Explore AI Path',
      targetUrl: '/courses/python-fundamentals'
    },
    {
      title: 'Data Science Developer',
      description: 'Extract actionable data insights using scientific Python computing libraries and statistics.',
      steps: ['Python', 'NumPy', 'Pandas', 'SciPy', 'Statistics', 'Data Science'],
      ctaText: 'Explore Data Science Path',
      targetUrl: '/courses/python-fundamentals'
    }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <SectionHeader
        title="Learning Paths"
        subtitle="Connected course sequences taking you step-by-step from foundational syntax to building projects."
        badge="Career Roadmaps"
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
    </div>
  );
};

export default LearningPaths;
