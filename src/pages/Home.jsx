import React from 'react';
import { Link } from 'react-router-dom';
import Hero3D from '../components/Hero3D';
import { FileText, Award, Search } from 'lucide-react';

const Home = () => {
  return (
    <>
      <section className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title">Your Career,<br/>Powered By AI</h1>
          <p className="hero-subtitle">
            Generate ATS-friendly resumes, analyze your skill gaps, and find the perfect job matches instantly. Enhance your placement readiness today.
          </p>
          <div className="hero-cta">
            <Link to="/resume-builder" className="btn btn-primary">
              Build Your Resume
            </Link>
            <button className="btn btn-secondary">
              Calculate ATS Score
            </button>
          </div>
        </div>
        
        {/* 3D Canvas Background Component */}
        <Hero3D />
      </section>

      {/* Basic features section just to extend the page */}
      <section style={{ padding: '8rem 5%', background: 'var(--bg-color)', position: 'relative' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '4rem', fontSize: '3.5rem', fontWeight: 900 }}>Features Designed for Success</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '3rem', position: 'relative', zIndex: 5 }}>
          
          <div className="feature-card">
            <FileText size={48} color="var(--primary-hover)" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ marginBottom: '1rem', fontSize: '1.75rem' }}>ATS-Friendly Resumes</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Generate professional, perfectly formatted resumes that easily pass through Applicant Tracking Systems.</p>
          </div>

          <div className="feature-card">
            <Award size={48} color="var(--secondary-color)" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ marginBottom: '1rem', fontSize: '1.75rem' }}>Resume Analyzer</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Match your resume against job descriptions to identify missing skills and get an instant ATS score.</p>
          </div>

          <div className="feature-card">
            <Search size={48} color="#ff007f" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ marginBottom: '1rem', fontSize: '1.75rem' }}>Job Discovery</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Find the latest opportunities tailored to your role with our fast real-time job scraper.</p>
          </div>

        </div>
      </section>
    </>
  );
};

export default Home;
