import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, LogOut } from 'lucide-react';
import { useAuth } from '../AuthContext';

const Navbar = () => {
  const { currentUser, loginWithGoogle, logout } = useAuth();

  return (
    <nav className="navbar glass">
      <Link to="/" className="navbar-logo">
        <Briefcase size={28} color="#10b981" />
        Prepify
      </Link>
      <div className="navbar-links">
        <Link to="/resume-builder">Resume Builder</Link>
        <Link to="/cv-generator">CV Generator</Link>
        <Link to="/resume-versioning">Versioning</Link>
        <Link to="/ats-score-calculator">ATS Score</Link>
        <Link to="/resume-job-analyzer">Resume vs Job</Link>
        <Link to="/latest-job-finder">Jobs</Link>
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
