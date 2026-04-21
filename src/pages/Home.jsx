import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Award, Search, ArrowRight, ShieldCheck, CheckCircle2, Star, Zap, TrendingUp, Users } from 'lucide-react';

const LandingPage = () => {
  const [atsScore, setAtsScore] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Trigger animations on mount
  useEffect(() => {
    setIsVisible(true);
    // Animate ATS score count-up after a slight delay
    setTimeout(() => {
      let current = 0;
      const interval = setInterval(() => {
        if (current < 92) {
          current += 2;
          setAtsScore(current);
        } else {
          clearInterval(interval);
        }
      }, 30);
      return () => clearInterval(interval);
    }, 500);
  }, []);

  return (
    <div style={{ background: 'var(--bg-color)', minHeight: '100vh', width: '100%' }}>

      {/* 1. HERO SECTION */}
      <section style={{
        padding: '5rem 5% 4rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        maxWidth: '1200px',
        margin: '0 auto',
        gap: '4rem',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.8s ease'
      }}>
        <div style={{ flex: '1', maxWidth: '500px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary-brand)', padding: '0.3rem 0.8rem', borderRadius: '99px', fontSize: '0.85rem', fontWeight: '600', marginBottom: '1.5rem' }}>
            <Zap size={14} fill="currentColor" /> Welcome to Prepify
          </div>
          <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1', marginBottom: '1.5rem', color: 'var(--text-main)', letterSpacing: '-0.04em' }}>
            The professional standard for <span style={{ color: 'var(--border-color)' }}>ATS optimization.</span>
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '2.5rem', lineHeight: '1.6' }}>
            A precision-engineered platform to build layouts that pass screeners, analyze your keyword gaps, and map your profile directly to top-tier roles.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/resume-builder" className="btn btn-primary" style={{ padding: '0.8rem 1.5rem', fontSize: '1.05rem' }}>
              Start Building <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
            </Link>
            <Link to="/ats-score-calculator" className="btn btn-secondary" style={{ padding: '0.8rem 1.5rem', fontSize: '1.05rem' }}>
              Analyze Resume
            </Link>
          </div>
        </div>

        {/* Hero Mock UI - Right Side */}
        <div style={{ flex: '1', position: 'relative' }}>
          <div className="glass" style={{
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.1)',
            background: 'var(--surface-color)',
            position: 'relative',
            zIndex: 2
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>System Analysis</h3>
                <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>Acme Corp - Software Engineer</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: atsScore > 80 ? 'var(--success-color)' : 'var(--primary-brand)', lineHeight: 1 }}>{atsScore}</p>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ATS MATCH SCORE</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-sm)' }}>
                <CheckCircle2 color="var(--success-color)" size={20} />
                <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>Format compatible with Workday & Greenhouse</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-sm)' }}>
                <CheckCircle2 color="var(--success-color)" size={20} />
                <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>High keyword density for "React" and "Node.js"</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <ShieldCheck color="var(--warning-color)" size={20} />
                <span style={{ fontSize: '0.9rem', color: 'var(--warning-color)', fontWeight: 500 }}>Missing core requirement: "AWS Deployment"</span>
              </div>
            </div>
          </div>

          {/* Decorative background grid behind Mock UI */}
          <div style={{
            position: 'absolute', top: '-10%', right: '-10%', width: '100%', height: '100%',
            background: 'linear-gradient(var(--border-color) 1px, transparent 1px), linear-gradient(90deg, var(--border-color) 1px, transparent 1px)', backgroundSize: '40px 40px',
            zIndex: 1, opacity: 0.5, maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 70%)'
          }}></div>
        </div>
      </section>

      {/* 2. TRUST SECTION */}
      <section style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-color)', padding: '3rem 5%' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '2rem' }}>
            Built for modern job seekers & placement drives
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <TrendingUp size={24} color="var(--border-color)" /> <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>Data-Driven Parsing</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <FileText size={24} color="var(--border-color)" /> <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>Standardized Exports</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <Search size={24} color="var(--border-color)" /> <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>Live Job Pipeline</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <Users size={24} color="var(--border-color)" /> <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>Recruiter Approved</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. GUIDED FLOW (Feature Breakdown) */}
      <section style={{ padding: '6rem 5%', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '1rem', letterSpacing: '-0.02em' }}>A systematic approach to hiring.</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '4rem', maxWidth: '600px', margin: '0 auto 4rem auto' }}>
          Stop shooting in the dark. Prepify gives you a structured, proven workflow to transform your placeholder resume into a high-converting profile.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>

          {/* Step 1 */}
          <div style={{ gridColumn: 'span 12', display: 'flex', gap: '2rem', background: 'var(--surface-color)', padding: '3rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ flex: '1' }}>
              <span style={{ fontSize: '0.8rem', background: 'var(--surface-hover)', color: 'var(--text-muted)', padding: '0.3rem 0.6rem', borderRadius: '4px', fontWeight: 600, letterSpacing: '0.05em' }}>STEP 1</span>
              <h3 style={{ fontSize: '1.5rem', marginTop: '1rem', marginBottom: '0.8rem' }}>Architecture & Layout</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Generate a flawlessly structured document. We enforce standard top-to-bottom parsing rules to ensure automated systems can extract your contact information, education, and experience without crashing.</p>
            </div>
            <div style={{ flex: '1', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--surface-hover)', borderRadius: 'var(--radius-md)' }}>
              <img src="/resume-wireframe.png" alt="" style={{ height: '150px', opacity: 0.1 }} onError={(e) => e.target.style.display = 'none'} />
              <div style={{ padding: '1rem', background: 'var(--surface-color)', borderRadius: '4px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ width: '100px', height: '4px', background: 'var(--text-muted)', marginBottom: '8px' }}></div>
                <div style={{ width: '140px', height: '4px', background: '#E2E8F0', marginBottom: '16px' }}></div>
                <div style={{ width: '180px', height: '4px', background: '#E2E8F0', marginBottom: '4px' }}></div>
              </div>
            </div>
          </div>

          {/* Step 2 & 3 */}
          <div style={{ gridColumn: 'span 6', background: 'var(--surface-color)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '0.8rem', background: 'var(--surface-hover)', color: 'var(--text-muted)', padding: '0.3rem 0.6rem', borderRadius: '4px', fontWeight: 600, letterSpacing: '0.05em' }}>STEP 2</span>
            <h3 style={{ fontSize: '1.3rem', marginTop: '1rem', marginBottom: '0.8rem' }}>Semantic Match Analysis</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.95rem' }}>Drop in a target job description. Our engine calculates a deterministic match score and identifies exact missing keywords you need to bypass initial screening.</p>
          </div>

          <div style={{ gridColumn: 'span 6', background: 'var(--surface-color)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '0.8rem', background: 'var(--surface-hover)', color: 'var(--text-muted)', padding: '0.3rem 0.6rem', borderRadius: '4px', fontWeight: 600, letterSpacing: '0.05em' }}>STEP 3</span>
            <h3 style={{ fontSize: '1.3rem', marginTop: '1rem', marginBottom: '0.8rem' }}>Live Job Pipeline</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.95rem' }}>Once your confidence score is high, seamlessly migrate into our live job finder. Apply instantly with your curated profile, directly to tailored open positions.</p>
          </div>

        </div>
      </section>

      {/* 4. FEATURE GRID (Minimal) */}
      <section style={{ padding: '5rem 5%', background: 'var(--bg-color)', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '3rem', letterSpacing: '-0.02em', textAlign: 'center' }}>Purpose-built toolkit</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

            <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(79, 70, 229, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText color="var(--border-color)" size={20} />
              </div>
              <h4 style={{ fontSize: '1.1rem' }}>Version Control</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Maintain and swap multiple tailored renditions of your resume for different tech stacks natively in local storage.</p>
            </div>

            <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(79, 70, 229, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Award color="var(--border-color)" size={20} />
              </div>
              <h4 style={{ fontSize: '1.1rem' }}>Actionable Insights</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Get line-by-line feedback on phrasing. Shift from descriptive language to impact-focused, metric-driven bullet points.</p>
            </div>

            <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(79, 70, 229, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle2 color="var(--border-color)" size={20} />
              </div>
              <h4 style={{ fontSize: '1.1rem' }}>Render to PDF</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Generate sharp, uncorrupted, standard A4 PDFs that parse cleanly through Optical Character Recognition (OCR) systems.</p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. FINAL CTA */}
      <section style={{ padding: '6rem 5%', background: 'var(--primary-brand)', color: 'var(--text-main)', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', color: 'var(--text-main)', marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>Ready to ship your career?</h2>
        <p style={{ fontSize: '1.1rem', color: '#94A3B8', marginBottom: '3rem', maxWidth: '500px', margin: '0 auto 3rem auto' }}>
          Join the platform that treats your resume like a product and your applications like a deployment pipeline.
        </p>
        <p style={{ fontSize: '1.1rem', color: '#94A3B8', marginBottom: '3rem', maxWidth: '500px', margin: '0 auto 3rem auto' }}>
          Made with Love by THE BOYS💗
        </p>
        <Link to="/resume-builder" className="btn" style={{ background: 'var(--surface-color)', color: 'var(--text-main)', padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: 'var(--radius-md)' }}>
          Start building for free
        </Link>
      </section>
    </div>
  );
};

export default LandingPage;

