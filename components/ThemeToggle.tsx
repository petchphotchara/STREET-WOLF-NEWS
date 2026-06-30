
import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  toggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, toggle }) => {
  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`
        relative inline-flex items-center h-8 w-16 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyber-cyan
        ${isDark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-200 border border-slate-300'}
      `}
    >
      <span className="sr-only">{isDark ? "Dark Mode Active" : "Light Mode Active"}</span>
      <span
        className={`
          ${isDark ? 'translate-x-9 bg-cyber-cyan' : 'translate-x-1 bg-yellow-500'}
          inline-block w-6 h-6 transform rounded-full transition-transform duration-300 shadow-lg flex items-center justify-center
        `}
      >
        {isDark ? <Moon size={14} className="text-black" /> : <Sun size={14} className="text-white" />}
      </span>
    </button>
  );
};

export default ThemeToggle;
