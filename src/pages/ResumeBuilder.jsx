import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, Plus, Trash2, Undo2, Redo2 } from 'lucide-react';
import ResumePreview from '../components/ResumePreview';

const ResumeBuilder = () => {
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('currentResume');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch(e) {}
    }
    return {
      personalInfo: {
        name: 'Alex Chen',
        email: 'alex.chen@email.com',
        phone: '(555) 123-4567',
        linkedin: 'linkedin.com/in/alexchen',
        github: 'github.com/alexchen'
      },
      summary: 'Results-driven Full Stack Software Engineer with 3+ years of experience designing scalable microservices and high-performance web applications. Expertise in React.js, Node.js, and AWS cloud infrastructure. Proven track record of improving system efficiency by 40% and leading agile cross-functional teams to deliver enterprise SaaS products ahead of schedule.',
      education: [
        { id: Date.now(), institution: 'University of California, Berkeley', location: 'Berkeley, CA', degree: 'Bachelor of Science in Computer Science', year: 'Aug 2017 – May 2021' }
      ],
      experience: [
        { id: Date.now() + 1, role: 'Software Engineer II', company: 'TechNova Solutions', location: 'San Francisco, CA', duration: 'June 2021 – Present', description: 'Architected and deployed highly scalable RESTful microservices using Node.js and Express, supporting over 100,000 Daily Active Users (DAU). Reduced database query latency by 35% by implementing Redis caching and optimizing complex PostgreSQL queries. Spearheaded the migration of a legacy monolithic frontend to a modern Next.js/React architecture, improving Core Web Vitals (LCP) by 2.1 seconds. Configured CI/CD pipelines using GitHub Actions and Docker, reducing deployment times by 50%.' }
      ],
      projects: [
        { id: Date.now() + 2, name: 'CloudMetrics Analytics Dashboard', tech: 'React, TypeScript, Python, FastAPI, AWS S3', duration: 'Jan 2023 – April 2023', description: 'Developed a real-time analytics dashboard that ingests, processes, and visualizes over 1 million daily data points. Implemented secure OAuth 2.0 authentication architecture utilizing JSON Web Tokens (JWT) and Role-Based Access Control (RBAC). Containerized the backend infrastructure with Docker and orchestrated deployment via Kubernetes.' }
      ],
      certifications: [
        { id: Date.now() + 3, title: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services (AWS)', date: 'Oct 2022' }
      ],
      skills: 'Languages: JavaScript (ES6+), TypeScript, Python, SQL, HTML5, CSS3. Frameworks: React.js, Next.js, Node.js, Express, FastAPI. Databases: PostgreSQL, MongoDB, Redis. Tools: Git, Docker, Kubernetes, AWS (EC2, S3, RDS), Jest, Webpack, CI/CD.'
    };
  });

  // --- History State for Undo/Redo ---
  const [history, setHistory] = useState([formData]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Debounced history push
  useEffect(() => {
    const timeout = setTimeout(() => {
      // Create a string version for comparison to avoid deep equality check overhead
      const currentFormStr = JSON.stringify(formData);
      const lastHistoryStr = JSON.stringify(history[historyIndex]);
      
      if (currentFormStr !== lastHistoryStr) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(formData);
        if (newHistory.length > 50) newHistory.shift(); // Keep last 50 states to prevent memory bloat
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }, 800); // Wait 800ms after last keystroke to save state
    
    return () => clearTimeout(timeout);
  }, [formData]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setFormData(history[newIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setFormData(history[newIndex]);
    }
  };

  useEffect(() => {
    localStorage.setItem('currentResume', JSON.stringify(formData));
  }, [formData]);

  const resumeRef = useRef();

  // --- Handlers for simple strings / personal info ---
  const handlePersonalInfoChange = (e) => {
    setFormData({
      ...formData,
      personalInfo: { ...formData.personalInfo, [e.target.name]: e.target.value }
    });
  };

  const handleSkillsChange = (e) => {
    setFormData({ ...formData, skills: e.target.value });
  };

  // --- Generic Array Handlers ---
  const handleArrayAdd = (key, defaultObj) => {
    setFormData({
      ...formData,
      [key]: [...formData[key], { id: Date.now(), ...defaultObj }]
    });
  };

  const handleArrayRemove = (key, id) => {
    setFormData({
      ...formData,
      [key]: formData[key].filter(item => item.id !== id)
    });
  };

  const handleArrayChange = (key, id, field, value) => {
    setFormData({
      ...formData,
      [key]: formData[key].map(item => item.id === id ? { ...item, [field]: value } : item)
    });
  };

  // --- PDF Download ---
  const downloadPDF = () => {
    const input = resumeRef.current;
    
    // Temporarily apply white background to ensure clean PDF export
    const originalBackground = input.style.background;
    input.style.background = 'white';
    
    html2canvas(input, { scale: 2, useCORS: true }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      // Calculate height strictly based on content scaling
      const contentHeight = (canvas.height * pdfWidth) / canvas.width;
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // If content is larger than a page, let it overflow onto a new page, 
      // but typically we scale to fit A4 width. We want it strictly Full Page.
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.max(contentHeight, pdfHeight));
      
      const fileName = formData.personalInfo.name ? `${formData.personalInfo.name.replace(/\s+/g, '_')}_Resume.pdf` : 'Professional_Resume.pdf';
      pdf.save(fileName);
      
      input.style.background = originalBackground;
    });
  };

  return (
    <div className="builder-container">
      {/* Left side: Form Controls */}
      <div className="builder-controls">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem'}}>Resume Builder</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={handleUndo} disabled={historyIndex === 0} style={{ padding: '0.4rem 0.6rem', fontSize: '0.875rem' }} title="Undo">
              <Undo2 size={16} />
            </button>
            <button className="btn btn-secondary" onClick={handleRedo} disabled={historyIndex === history.length - 1} style={{ padding: '0.4rem 0.6rem', fontSize: '0.875rem' }} title="Redo">
              <Redo2 size={16} />
            </button>
            <button className="btn btn-primary" onClick={() => {
                const savedVersions = JSON.parse(localStorage.getItem('resumeVersions') || '[]');
                const newVer = { 
                  id: Date.now().toString(), 
                  name: `Version ${savedVersions.length + 1} - ${formData.personalInfo.name || 'Untitled'}`, 
                  updatedAt: new Date().toLocaleDateString(), 
                  formData 
                };
                localStorage.setItem('resumeVersions', JSON.stringify([newVer, ...savedVersions]));
                alert('Version saved successfully!');
              }} style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}>
              Save Version
            </button>
            <button className="btn btn-secondary" onClick={() => setFormData({ personalInfo: {name:'',email:'',phone:'',linkedin:'',github:''}, summary:'', education:[], experience:[], projects:[], certifications:[], skills:'' })} style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}>
              Clear All
            </button>
          </div>
        </div>
        
        {/* Personal Info */}
        <div className="form-section">
          <h3>Personal Information</h3>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="name" className="form-control" value={formData.personalInfo.name} onChange={handlePersonalInfoChange} placeholder="Jake Ryan" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" className="form-control" value={formData.personalInfo.email} onChange={handlePersonalInfoChange} placeholder="jake@su.edu" />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="text" name="phone" className="form-control" value={formData.personalInfo.phone} onChange={handlePersonalInfoChange} placeholder="123-456-7890" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>LinkedIn</label>
              <input type="text" name="linkedin" className="form-control" value={formData.personalInfo.linkedin} onChange={handlePersonalInfoChange} placeholder="linkedin.com/in/jake" />
            </div>
            <div className="form-group">
              <label>GitHub</label>
              <input type="text" name="github" className="form-control" value={formData.personalInfo.github} onChange={handlePersonalInfoChange} placeholder="github.com/jake" />
            </div>
          </div>
        </div>

        {/* Professional Summary */}
        <div className="form-section">
          <h3>Professional Summary</h3>
          <div className="form-group">
            <label>Brief overview of your professional background and goals</label>
            <textarea className="form-control" name="summary" value={formData.summary} onChange={(e) => setFormData({...formData, summary: e.target.value})} style={{ minHeight: '80px'}}></textarea>
          </div>
        </div>

        {/* Education */}
        <div className="form-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Education</h3>
            <button className="btn btn-secondary" onClick={() => handleArrayAdd('education', { institution: '', location: '', degree: '', year: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
               <Plus size={16} /> Add
            </button>
          </div>
          
          {formData.education.map((edu, index) => (
            <div key={edu.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
              <button 
                onClick={() => handleArrayRemove('education', edu.id)}
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
              >
                <Trash2 size={16} />
              </button>
              
              <div className="form-group"><label>Institution</label><input type="text" className="form-control" value={edu.institution} onChange={(e) => handleArrayChange('education', edu.id, 'institution', e.target.value)} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group"><label>Degree / Major</label><input type="text" className="form-control" value={edu.degree} onChange={(e) => handleArrayChange('education', edu.id, 'degree', e.target.value)} /></div>
                <div className="form-group"><label>Location</label><input type="text" className="form-control" value={edu.location} onChange={(e) => handleArrayChange('education', edu.id, 'location', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Dates (e.g., Aug 2018 - May 2022)</label><input type="text" className="form-control" value={edu.year} onChange={(e) => handleArrayChange('education', edu.id, 'year', e.target.value)} /></div>
            </div>
          ))}
        </div>

        {/* Experience */}
        <div className="form-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Experience</h3>
            <button className="btn btn-secondary" onClick={() => handleArrayAdd('experience', { role: '', company: '', location: '', duration: '', description: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
               <Plus size={16} /> Add
            </button>
          </div>
          
          {formData.experience.map((exp, index) => (
            <div key={exp.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
              <button onClick={() => handleArrayRemove('experience', exp.id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                <Trash2 size={16} />
              </button>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                 <div className="form-group"><label>Role / Title</label><input type="text" className="form-control" value={exp.role} onChange={(e) => handleArrayChange('experience', exp.id, 'role', e.target.value)} /></div>
                 <div className="form-group"><label>Company / Organization</label><input type="text" className="form-control" value={exp.company} onChange={(e) => handleArrayChange('experience', exp.id, 'company', e.target.value)} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group"><label>Location</label><input type="text" className="form-control" value={exp.location} onChange={(e) => handleArrayChange('experience', exp.id, 'location', e.target.value)} /></div>
                <div className="form-group"><label>Duration</label><input type="text" className="form-control" value={exp.duration} onChange={(e) => handleArrayChange('experience', exp.id, 'duration', e.target.value)} /></div>
              </div>
              <div className="form-group">
                <label>Description (Separate bullets using periods '. ')</label>
                <textarea className="form-control" value={exp.description} onChange={(e) => handleArrayChange('experience', exp.id, 'description', e.target.value)} style={{ minHeight: '80px'}}></textarea>
              </div>
            </div>
          ))}
        </div>

        {/* Projects */}
        <div className="form-section">
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Projects</h3>
            <button className="btn btn-secondary" onClick={() => handleArrayAdd('projects', { name: '', tech: '', duration: '', description: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
               <Plus size={16} /> Add
            </button>
          </div>
          
          {formData.projects.map((proj, index) => (
            <div key={proj.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
              <button 
                onClick={() => handleArrayRemove('projects', proj.id)}
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
              >
                <Trash2 size={16} />
              </button>
              
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                 <div className="form-group"><label>Project Name</label><input type="text" className="form-control" value={proj.name} onChange={(e) => handleArrayChange('projects', proj.id, 'name', e.target.value)} /></div>
                 <div className="form-group"><label>Dates</label><input type="text" className="form-control" value={proj.duration} onChange={(e) => handleArrayChange('projects', proj.id, 'duration', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Technologies Used (e.g., React, Node, AWS)</label><input type="text" className="form-control" value={proj.tech} onChange={(e) => handleArrayChange('projects', proj.id, 'tech', e.target.value)} /></div>
              
              <div className="form-group">
                <label>Description (Separate bullets using periods '. ')</label>
                <textarea className="form-control" value={proj.description} onChange={(e) => handleArrayChange('projects', proj.id, 'description', e.target.value)} style={{ minHeight: '80px'}}></textarea>
              </div>
            </div>
          ))}
        </div>

        {/* Certifications & Awards */}
        <div className="form-section">
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Certifications & Awards</h3>
            <button className="btn btn-secondary" onClick={() => handleArrayAdd('certifications', { title: '', issuer: '', date: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
               <Plus size={16} /> Add
            </button>
          </div>
          
          {formData.certifications.map((cert) => (
            <div key={cert.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
              <button 
                onClick={() => handleArrayRemove('certifications', cert.id)}
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
              >
                <Trash2 size={16} />
              </button>
              
              <div className="form-group"><label>Certification or Award Title</label><input type="text" className="form-control" value={cert.title} onChange={(e) => handleArrayChange('certifications', cert.id, 'title', e.target.value)} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                 <div className="form-group"><label>Issuing Organization</label><input type="text" className="form-control" value={cert.issuer} onChange={(e) => handleArrayChange('certifications', cert.id, 'issuer', e.target.value)} /></div>
                 <div className="form-group"><label>Date Issued</label><input type="text" className="form-control" value={cert.date} onChange={(e) => handleArrayChange('certifications', cert.id, 'date', e.target.value)} /></div>
              </div>
            </div>
          ))}
        </div>

        {/* Skills */}
        <div className="form-section">
          <h3>Skills</h3>
          <div className="form-group">
            <label>Comma separated skills (e.g., Python, React, AWS)</label>
            <textarea className="form-control" value={formData.skills} onChange={handleSkillsChange}></textarea>
          </div>
        </div>
        
      </div>

      {/* Right side: Live Preview */}
      <div className="preview-panel">
        <div className="preview-header">
          <h3>Live Preview</h3>
          <button className="btn btn-primary" onClick={downloadPDF} style={{ padding: '0.5rem 1rem' }}>
            <Download size={18} style={{ marginRight: '0.5rem' }} /> Export to PDF
          </button>
        </div>
        <div className="preview-content">
          <ResumePreview data={formData} ref={resumeRef} />
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;

