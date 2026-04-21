import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../AuthContext';

const Navbar = () => {
  const { currentUser, loginWithGoogle, logout } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <nav className="navbar glass">
      <Link to="/" className="navbar-logo">
        <Briefcase size={28} color="var(--border-color)" />
        Prepify
      </Link>
      <div className="navbar-links">
        <Link to="/resume-builder">Resume Builder</Link>
        <Link to="/cv-generator">Templates</Link>
        <Link to="/resume-versioning">Versioning</Link>
        <Link to="/ats-score-calculator">ATS Score</Link>
        <Link to="/latest-job-finder">Jobs</Link>
        
        <button 
          onClick={toggleTheme} 
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}
          aria-label="Toggle Dark Mode"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {currentUser ? (
          <div className="user-profile">
            <img src={currentUser.picture || 'https://via.placeholder.com/40'} alt="Profile" />
            <button className="btn btn-secondary" onClick={logout} style={{ padding: '0.4rem 0.8rem' }}>
              <LogOut size={16} style={{ marginRight: '0.5rem' }} /> Sign Out
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={loginWithGoogle}>
            Sign In with Google
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

