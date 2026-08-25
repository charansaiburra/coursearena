import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle = ({ className = '', style = {} }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`btn-secondary ${className}`}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      style={{
        padding: '0.45rem 0.65rem',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        border: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-secondary)',
        color: 'var(--text-primary)',
        transition: 'all var(--transition-fast)',
        ...style
      }}
    >
      {theme === 'light' ? (
        <Moon size={16} color="var(--accent-orange)" />
      ) : (
        <Sun size={16} color="var(--accent-orange)" />
      )}
    </button>
  );
};

export default ThemeToggle;
