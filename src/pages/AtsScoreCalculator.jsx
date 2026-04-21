import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, Loader2, File, HardDrive, X, ArrowRight, Activity, Percent, Plus, Trash2, Save, Download, Undo2, Redo2 } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ResumePreview from '../components/ResumePreview';

// Configure PDF.js worker correctly for Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

const AtsScoreCalculator = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  
  // Persist Editor state & Score state across tab switching
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('atsFormData');
    return saved ? JSON.parse(saved) : null;
  });
  const [scoreData, setScoreData] = useState(() => {
    const saved = localStorage.getItem('atsScoreData');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [focusedSection, setFocusedSection] = useState(null);

  // History State for Undo/Redo
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Debounced history push
  useEffect(() => {
    if (!formData) {
      if (history.length > 0) { setHistory([]); setHistoryIndex(-1); }
      return;
    }
    const timeout = setTimeout(() => {
      const currentFormStr = JSON.stringify(formData);
      const lastHistoryStr = historyIndex >= 0 ? JSON.stringify(history[historyIndex]) : null;
      
      if (currentFormStr !== lastHistoryStr) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(formData);
        if (newHistory.length > 50) newHistory.shift(); 
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }, 800);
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

  // Sync state to localStorage
  useEffect(() => {
    if (formData) localStorage.setItem('atsFormData', JSON.stringify(formData));
    else localStorage.removeItem('atsFormData');
  }, [formData]);

  useEffect(() => {
    if (scoreData) localStorage.setItem('atsScoreData', JSON.stringify(scoreData));
    else localStorage.removeItem('atsScoreData');
  }, [scoreData]);

  // Drive Modal state
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [driveFiles, setDriveFiles] = useState([]);
  const [driveToken, setDriveToken] = useState(null);
  const [loadingDrive, setLoadingDrive] = useState(false);

  const fileInputRef = useRef();
  const resumeRef = useRef();

  const extractText = async (arrayBuffer) => {
    try {
      setParsing(true);
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      let text = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map(s => s.str).join(' ') + '\n';
      }
      setParsing(false);
      return text;
    } catch (error) {
      console.error("PDF Parsing Error", error);
      setParsing(false);
      alert('Failed to read PDF file. Make sure it is a valid PDF document.');
      return null;
    }
  };

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile({ name: selectedFile.name, type: 'local' });
      const arrayBuffer = await selectedFile.arrayBuffer();
      const text = await extractText(arrayBuffer);
      if (text) evaluateResume(text);
    } else {
      alert('Please upload a valid PDF file.');
    }
  };

  const loginAndFetchDrive = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setDriveToken(tokenResponse.access_token);
      setShowDriveModal(true);
      fetchDriveFiles(tokenResponse.access_token);
    },
    scope: 'https://www.googleapis.com/auth/drive.readonly',
  });

  const fetchDriveFiles = async (token) => {
    setLoadingDrive(true);
    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=mimeType='application/pdf'&fields=files(id, name)`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDriveFiles(data.files || []);
    } catch (error) {
      console.error('Drive API error', error);
      alert('Failed to fetch files from Google Drive.');
    }
    setLoadingDrive(false);
  };

  const handleDriveFileSelect = async (driveFile) => {
    setShowDriveModal(false);
    setFile({ name: driveFile.name, type: 'drive' });
    setParsing(true);
    
    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${driveFile.id}?alt=media`, {
        headers: { Authorization: `Bearer ${driveToken}` }
      });
      const arrayBuffer = await res.arrayBuffer();
      const text = await extractText(arrayBuffer);
      if (text) evaluateResume(text);
    } catch (error) {
      console.error('Error fetching file from Drive', error);
      alert('Failed to download file from Google Drive.');
      setParsing(false);
    }
  };

  const evaluateResume = async (text) => {
    setLoading(true);
    setScoreData(null);
    setFormData(null);
    setFocusedSection(null);
    
    try {
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      if (!apiKey) {
         alert("Please configure VITE_OPENROUTER_API_KEY in your .env file!");
         setLoading(false);
         return;
      }
      
      const prompt = `You are an elite Applicant Tracking System (ATS) algorithm and a Senior Technical Recruiter.
I will provide you with the extracted text from a candidate's resume.

Task 1: Extract all the resume information into a structured JSON format. Map the unstructured text to fields as best as you can. Generate unique numeric IDs for array items.
Task 2: Evaluate the resume strictly based on ATS compatibility, action verbs, and structure.

Provide your response exactly following this JSON schema:
{
  "resumeData": {
    "personalInfo": {
      "name": "", "email": "", "phone": "", "linkedin": "", "github": ""
    },
    "summary": "...",
    "education": [ { "id": 1, "institution": "", "location": "", "degree": "", "year": "" } ],
    "experience": [ { "id": 1, "role": "", "company": "", "location": "", "duration": "", "description": "" } ],
    "projects": [ { "id": 1, "name": "", "tech": "", "duration": "", "description": "" } ],
    "certifications": [ { "id": 1, "title": "", "issuer": "", "date": "" } ],
    "skills": "..."
  },
  "score": <number between 0 and 100>,
  "summary": "<a 2 sentence summary of the resume's overall ATS readiness>",
  "improvements": [
    {
       "issue": "<short, punchy title of issue>",
       "advice": "<practical, specific advice on what changes to make in the editor>",
       "targetSection": "<must be exactly one of: personalInfo, summary, education, experience, projects, certifications, skills>"
    }
  ]
}

Resume Text:
"""
${text}
"""

RETURN EXACTLY ONLY VALID JSON WITH NO MARKDOWN BACKTICKS.`;

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          response_format: { type: "json_object" },
          max_tokens: 4000,
          messages: [
             { role: "user", content: prompt }
          ]
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error?.message || "Failed to fetch from OpenRouter");
      }
      
      const responseText = result.choices[0].message.content;
      
      const cleanedText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      
      const ensureIds = (arr) => Array.isArray(arr) ? arr.map((item, idx) => ({...item, id: item.id || Date.now() + idx})) : [];
      if (parsed.resumeData) {
         parsed.resumeData.education = ensureIds(parsed.resumeData.education);
         parsed.resumeData.experience = ensureIds(parsed.resumeData.experience);
         parsed.resumeData.projects = ensureIds(parsed.resumeData.projects);
         parsed.resumeData.certifications = ensureIds(parsed.resumeData.certifications);
         setFormData(parsed.resumeData);
      }
      
      setScoreData({
         score: parsed.score,
         summary: parsed.summary,
         improvements: parsed.improvements || []
      });
      
    } catch (error) {
      console.error("OpenRouter Error", error);
      alert("Failed to analyze resume. Ensure the text isn't empty, your OpenRouter API key is valid, and you have enough credits.");
    }
    setLoading(false);
  };

  const handleClose = () => {
    if(window.confirm("Are you sure you want to close this session? Any unsaved edits will be lost.")) {
      setFile(null);
      setFormData(null);
      setScoreData(null);
      setFocusedSection(null);
    }
  };

  // Form Handlers
  const handlePersonalInfoChange = (e) => {
    setFormData({ ...formData, personalInfo: { ...formData.personalInfo, [e.target.name]: e.target.value } });
  };
  const handleSkillsChange = (e) => {
    setFormData({ ...formData, skills: e.target.value });
  };
  const handleArrayAdd = (key, defaultObj) => {
    setFormData({ ...formData, [key]: [...(formData[key] || []), { id: Date.now(), ...defaultObj }] });
  };
  const handleArrayRemove = (key, id) => {
    setFormData({ ...formData, [key]: formData[key].filter(item => item.id !== id) });
  };
  const handleArrayChange = (key, id, field, value) => {
    setFormData({ ...formData, [key]: formData[key].map(item => item.id === id ? { ...item, [field]: value } : item) });
  };

  const focusInsight = (section) => {
    setFocusedSection(section);
    setTimeout(() => {
       const el = document.getElementById(`section-${section}`);
       if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
       }
    }, 100);
  };

  const saveVersion = () => {
    const defaultName = formData.personalInfo?.name || 'Untitled';
    const filename = window.prompt("Enter a name for this resume version to save in your history:", `Optimized - ${defaultName}`);
    
    if (!filename) return; // User cancelled

    const savedVersions = JSON.parse(localStorage.getItem('resumeVersions') || '[]');
    const newVer = { 
      id: Date.now().toString(), 
      name: filename, 
      updatedAt: new Date().toLocaleDateString(), 
      formData 
    };
    localStorage.setItem('resumeVersions', JSON.stringify([newVer, ...savedVersions]));
    alert('Optimized version saved successfully securely in your browser!');
  };

  const downloadPDF = async () => {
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
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.max(contentHeight, pdfHeight));
      
      const fileName = formData.personalInfo?.name ? `${formData.personalInfo.name.replace(/\s+/g, '_')}_Optimized_Resume.pdf` : 'Optimized_Resume.pdf';
      pdf.save(fileName);
      
      input.style.background = originalBackground;
    });
  };

  return (
    <div className="container" style={{ padding: '2rem 2%', minHeight: 'calc(100vh - 85px)', position: 'relative', overflowX: 'hidden' }}>
      
      {/* Top Banner for Uploading */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1.5rem 2rem', background: 'var(--surface-color)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: '0 0 0.25rem 0', color: 'var(--text-main)' }}>
            Live ATS Scoring & Editor
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            Upload your resume, see point-wise insights, and edit it live to boost your score.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {!formData ? (
            <>
              <input type="file" accept=".pdf" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
              <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} style={{ display: 'flex', gap: '0.5rem', padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
                <File size={16} /> Local User
              </button>
              <button className="btn btn-secondary" onClick={() => loginAndFetchDrive()} style={{ display: 'flex', gap: '0.5rem', padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
                <HardDrive size={16} /> Google Drive
              </button>
            </>
          ) : (
            <button className="btn btn-secondary" onClick={handleClose} style={{ display: 'flex', gap: '0.5rem', padding: '0.6rem 1rem', fontSize: '0.9rem', background: 'var(--surface-hover)', color: '#ff5555', border: '1px solid rgba(255, 50, 50, 0.3)' }}>
              <X size={16} /> Close Resume
            </button>
          )}
        </div>
      </div>

      {(parsing || loading) && (
        <div style={{ margin: '4rem auto', maxWidth: '400px', padding: '2rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--primary-brand)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}>
          <Loader2 className="animate-spin" size={40} color="var(--primary-brand)" style={{ animation: 'spin 2s linear infinite' }} />
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{parsing ? 'Parsing PDF Text...' : 'AI is structuring & scoring...'}</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Parsing sections and generating actionable insights.</p>
          </div>
        </div>
      )}

      {!loading && !parsing && !formData && (
        <div style={{ height: '50vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: 0.5 }}>
           <File size={80} style={{ marginBottom: '1.5rem' }} />
           <h2>No Resume Uploaded</h2>
           <p style={{ maxWidth: '400px', textAlign: 'center' }}>Use the buttons in the top right to upload a local PDF or import from Google Drive to begin.</p>
        </div>
      )}

      {/* Editor & Insights Split View - 3 Column Layout */}
      {!loading && !parsing && formData && scoreData && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1.2fr) minmax(400px, 1.4fr) minmax(300px, 1fr)', gap: '1.5rem', alignItems: 'flex-start' }}>
          
          {/* Column 1: Editable Resume Builder */}
          <div className="builder-controls glass" style={{ height: 'calc(100vh - 180px)', overflowY: 'auto', padding: '1.5rem', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>1. Edit Record</h2>
            
            <div id="section-personalInfo" className="form-section" style={{ border: focusedSection === 'personalInfo' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <h3 style={{ color: focusedSection === 'personalInfo' ? '#00f0ff' : 'inherit' }}>Personal Information</h3>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" name="name" className="form-control" value={formData.personalInfo?.name || ''} onChange={handlePersonalInfoChange} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group"><label>Email</label><input type="email" name="email" className="form-control" value={formData.personalInfo?.email || ''} onChange={handlePersonalInfoChange} /></div>
                <div className="form-group"><label>Phone</label><input type="text" name="phone" className="form-control" value={formData.personalInfo?.phone || ''} onChange={handlePersonalInfoChange} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group"><label>LinkedIn</label><input type="text" name="linkedin" className="form-control" value={formData.personalInfo?.linkedin || ''} onChange={handlePersonalInfoChange} /></div>
                <div className="form-group"><label>GitHub</label><input type="text" name="github" className="form-control" value={formData.personalInfo?.github || ''} onChange={handlePersonalInfoChange} /></div>
              </div>
            </div>

            <div id="section-summary" className="form-section" style={{ border: focusedSection === 'summary' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <h3 style={{ color: focusedSection === 'summary' ? '#00f0ff' : 'inherit' }}>Professional Summary</h3>
              <div className="form-group">
                <textarea className="form-control" name="summary" value={formData.summary || ''} onChange={(e) => setFormData({...formData, summary: e.target.value})} style={{ minHeight: '80px'}}></textarea>
              </div>
            </div>

            <div id="section-experience" className="form-section" style={{ border: focusedSection === 'experience' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: focusedSection === 'experience' ? '#00f0ff' : 'inherit' }}>Experience</h3>
                <button className="btn btn-secondary" onClick={() => handleArrayAdd('experience', { role: '', company: '', location: '', duration: '', description: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
                   <Plus size={16} /> Add
                </button>
              </div>
              {(formData.experience || []).map((exp) => (
                <div key={exp.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
                  <button onClick={() => handleArrayRemove('experience', exp.id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                     <div className="form-group"><label>Role / Title</label><input type="text" className="form-control" value={exp.role || ''} onChange={(e) => handleArrayChange('experience', exp.id, 'role', e.target.value)} /></div>
                     <div className="form-group"><label>Company</label><input type="text" className="form-control" value={exp.company || ''} onChange={(e) => handleArrayChange('experience', exp.id, 'company', e.target.value)} /></div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group"><label>Location</label><input type="text" className="form-control" value={exp.location || ''} onChange={(e) => handleArrayChange('experience', exp.id, 'location', e.target.value)} /></div>
                    <div className="form-group"><label>Duration</label><input type="text" className="form-control" value={exp.duration || ''} onChange={(e) => handleArrayChange('experience', exp.id, 'duration', e.target.value)} /></div>
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea className="form-control" value={exp.description || ''} onChange={(e) => handleArrayChange('experience', exp.id, 'description', e.target.value)} style={{ minHeight: '80px'}}></textarea>
                  </div>
                </div>
              ))}
            </div>

            <div id="section-skills" className="form-section" style={{ border: focusedSection === 'skills' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <h3 style={{ color: focusedSection === 'skills' ? '#00f0ff' : 'inherit' }}>Skills</h3>
              <div className="form-group">
                <textarea className="form-control" value={formData.skills || ''} onChange={handleSkillsChange}></textarea>
              </div>
            </div>

            <div id="section-education" className="form-section" style={{ border: focusedSection === 'education' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: focusedSection === 'education' ? '#00f0ff' : 'inherit' }}>Education</h3>
                <button className="btn btn-secondary" onClick={() => handleArrayAdd('education', { institution: '', location: '', degree: '', year: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
                   <Plus size={16} /> Add
                </button>
              </div>
              {(formData.education || []).map((edu) => (
                <div key={edu.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
                  <button onClick={() => handleArrayRemove('education', edu.id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  <div className="form-group"><label>Institution</label><input type="text" className="form-control" value={edu.institution || ''} onChange={(e) => handleArrayChange('education', edu.id, 'institution', e.target.value)} /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group"><label>Degree</label><input type="text" className="form-control" value={edu.degree || ''} onChange={(e) => handleArrayChange('education', edu.id, 'degree', e.target.value)} /></div>
                    <div className="form-group"><label>Location</label><input type="text" className="form-control" value={edu.location || ''} onChange={(e) => handleArrayChange('education', edu.id, 'location', e.target.value)} /></div>
                  </div>
                  <div className="form-group"><label>Dates</label><input type="text" className="form-control" value={edu.year || ''} onChange={(e) => handleArrayChange('education', edu.id, 'year', e.target.value)} /></div>
                </div>
              ))}
            </div>

            <div id="section-projects" className="form-section" style={{ border: focusedSection === 'projects' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: focusedSection === 'projects' ? '#00f0ff' : 'inherit' }}>Projects</h3>
                <button className="btn btn-secondary" onClick={() => handleArrayAdd('projects', { name: '', tech: '', duration: '', description: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
                   <Plus size={16} /> Add
                </button>
              </div>
              {(formData.projects || []).map((proj) => (
                <div key={proj.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
                  <button onClick={() => handleArrayRemove('projects', proj.id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                     <div className="form-group"><label>Project Name</label><input type="text" className="form-control" value={proj.name || ''} onChange={(e) => handleArrayChange('projects', proj.id, 'name', e.target.value)} /></div>
                     <div className="form-group"><label>Dates</label><input type="text" className="form-control" value={proj.duration || ''} onChange={(e) => handleArrayChange('projects', proj.id, 'duration', e.target.value)} /></div>
                  </div>
                  <div className="form-group"><label>Technologies Used</label><input type="text" className="form-control" value={proj.tech || ''} onChange={(e) => handleArrayChange('projects', proj.id, 'tech', e.target.value)} /></div>
                  <div className="form-group"><label>Description</label><textarea className="form-control" value={proj.description || ''} onChange={(e) => handleArrayChange('projects', proj.id, 'description', e.target.value)} style={{ minHeight: '80px'}}></textarea></div>
                </div>
              ))}
            </div>

            <div id="section-certifications" className="form-section" style={{ border: focusedSection === 'certifications' ? '2px solid #00f0ff' : '1px solid transparent', padding: '1rem', borderRadius: 'var(--radius-md)', transition: 'all 0.3s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: focusedSection === 'certifications' ? '#00f0ff' : 'inherit' }}>Certifications</h3>
                <button className="btn btn-secondary" onClick={() => handleArrayAdd('certifications', { title: '', issuer: '', date: '' })} style={{ padding: '0.3rem 0.6rem', border: 'none', background: 'var(--surface-hover)'}}>
                   <Plus size={16} /> Add
                </button>
              </div>
              {(formData.certifications || []).map((cert) => (
                <div key={cert.id} style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', position: 'relative', border: '1px solid var(--border-color)' }}>
                  <button onClick={() => handleArrayRemove('certifications', cert.id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  <div className="form-group"><label>Title</label><input type="text" className="form-control" value={cert.title || ''} onChange={(e) => handleArrayChange('certifications', cert.id, 'title', e.target.value)} /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                     <div className="form-group"><label>Issuer</label><input type="text" className="form-control" value={cert.issuer || ''} onChange={(e) => handleArrayChange('certifications', cert.id, 'issuer', e.target.value)} /></div>
                     <div className="form-group"><label>Date Issued</label><input type="text" className="form-control" value={cert.date || ''} onChange={(e) => handleArrayChange('certifications', cert.id, 'date', e.target.value)} /></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Live Resume PDF Preview Wrapper */}
          <div className="glass" style={{ height: 'calc(100vh - 180px)', overflowY: 'auto', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
               <h2 style={{ fontSize: '1.3rem', margin: 0 }}>2. Preview PDF</h2>
               <div style={{ display: 'flex', gap: '0.5rem' }}>
                 <button className="btn btn-secondary" onClick={handleUndo} disabled={historyIndex <= 0} title="Undo" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                   <Undo2 size={14} />
                 </button>
                 <button className="btn btn-secondary" onClick={handleRedo} disabled={historyIndex === history.length - 1} title="Redo" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                   <Redo2 size={14} />
                 </button>
                 <button className="btn btn-secondary" onClick={saveVersion} style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                   <Save size={14} /> Save
                 </button>
                 <button className="btn btn-primary" onClick={downloadPDF} style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                   <Download size={14} /> PDF
                 </button>
               </div>
            </div>
            
            {/* The actual preview logic wraps and scales to fit within the column */}
            <div style={{ 
               transform: 'scale(0.65)', 
               transformOrigin: 'top left', 
               width: '150%', // Compensate for scale drop
               height: 'max-content',
               pointerEvents: 'none'
            }}>
               <ResumePreview data={formData} ref={resumeRef} />
            </div>
          </div>

          {/* Column 3: ATS Score & Actionable Insights */}
          <div className="glass" style={{ height: 'calc(100vh - 180px)', overflowY: 'auto', padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: 'var(--surface-hover)' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
               3. Actionable Insights
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '2rem', padding: '1rem', background: 'var(--surface-color)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ 
                width: '80px', height: '80px', borderRadius: '50%', background: `conic-gradient(${scoreData.score > 70 ? 'var(--border-color)' : 'var(--primary-brand)'} ${scoreData.score}%, var(--border-color) 0)`,
                display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative'
              }}>
                <div style={{ width: '65px', height: '65px', borderRadius: '50%', background: 'var(--bg-color)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
                   <span style={{ fontSize: '1.5rem', fontWeight: '900', lineHeight: 1 }}>{scoreData.score}</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.4, margin: 0, textAlign: 'center' }}>{scoreData.summary}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {scoreData.improvements && scoreData.improvements.map((imp, idx) => (
                <div 
                  key={idx} 
                  onClick={() => focusInsight(imp.targetSection)}
                  style={{ 
                    padding: '1rem', 
                    background: focusedSection === imp.targetSection ? 'rgba(0, 240, 255, 0.1)' : 'var(--surface-hover)', 
                    borderRadius: 'var(--radius-sm)', 
                    borderLeft: `3px solid ${focusedSection === imp.targetSection ? '#00f0ff' : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0px)'}
                >
                  <h4 style={{ color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <AlertCircle size={14} color={focusedSection === imp.targetSection ? '#00f0ff' : 'var(--border-color)'} /> {imp.issue}
                  </h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0, lineHeight: 1.4 }}>{imp.advice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Google Drive Modal */}
      {showDriveModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--surface-color)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass" style={{ width: '90%', maxWidth: '600px', borderRadius: 'var(--radius-lg)', padding: '2rem', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><HardDrive color="var(--primary-brand)" /> Your Google Drive PDFs</h2>
              <button onClick={() => setShowDriveModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}><X /></button>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {loadingDrive ? (
                <div style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" size={32} style={{ margin: '0 auto' }} /></div>
              ) : driveFiles.length > 0 ? (
                driveFiles.map(df => (
                  <div key={df.id} onClick={() => handleDriveFileSelect(df)} style={{ padding: '1rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'var(--border-color)'} onMouseOut={(e) => e.currentTarget.style.background = 'var(--border-color)'}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <File size={20} color="#ff0000" />
                      <span style={{ fontSize: '0.95rem' }}>{df.name}</span>
                    </div>
                    <ArrowRight size={16} color="var(--text-muted)" />
                  </div>
                ))
              ) : (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No PDF files found in your Google Drive.</div>
              )}
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .builder-controls::-webkit-scrollbar { width: 8px; }
        .builder-controls::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); border-radius: 4px; }
        .builder-controls::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 4px; }
        .builder-controls::-webkit-scrollbar-thumb:hover { background: var(--border-color); }
        
        .glass::-webkit-scrollbar { width: 8px; }
        .glass::-webkit-scrollbar-track { background: transparent; }
        .glass::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 4px; }
        .glass::-webkit-scrollbar-thumb:hover { background: var(--border-color); }
      `}</style>
    </div>
  );
};

export default AtsScoreCalculator;

