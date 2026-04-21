import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Copy, Trash2, Edit2, Plus, FileText } from 'lucide-react';

const ResumeVersioning = () => {
  const navigate = useNavigate();
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    const savedVersions = localStorage.getItem('resumeVersions');
    if (savedVersions) {
      setVersions(JSON.parse(savedVersions));
    }
  }, []);

  const saveVersions = (newVersions) => {
    setVersions(newVersions);
    localStorage.setItem('resumeVersions', JSON.stringify(newVersions));
  };

  const handleCreateNew = () => {
    const activeResume = localStorage.getItem('currentResume');
    const baseData = activeResume ? JSON.parse(activeResume) : null;
    
    // Provide a simple default if none exists
    const newVersion = {
      id: Date.now().toString(),
      name: `Resume Version ${versions.length + 1}`,
      updatedAt: new Date().toLocaleDateString(),
      formData: baseData || {}
    };
    
    const updatedVersions = [newVersion, ...versions];
    saveVersions(updatedVersions);
  };

  const handleEdit = (version) => {
    localStorage.setItem('currentResume', JSON.stringify(version.formData));
    navigate('/resume-builder');
  };

  const handleDuplicate = (version) => {
    const duplicated = {
      ...version,
      id: Date.now().toString(),
      name: `${version.name} (Copy)`,
      updatedAt: new Date().toLocaleDateString()
    };
    saveVersions([duplicated, ...versions]);
  };

  const handleDelete = (id) => {
    const updatedVersions = versions.filter(v => v.id !== id);
    saveVersions(updatedVersions);
  };

  return (
    <div className="container" style={{ padding: '3rem 5%', minHeight: 'calc(100vh - 85px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '3rem', margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>Resume Versions</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage, duplicate, and track different iterations of your resumes.</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateNew}>
          <Plus size={20} style={{ marginRight: '0.5rem' }} /> New Version
        </button>
      </div>

      {versions.length === 0 ? (
        <div className="glass" style={{ borderRadius: 'var(--radius-lg)', textAlign: 'center', padding: '4rem', marginTop: '2rem' }}>
          <FileText size={64} style={{ color: 'var(--text-muted)', margin: '0 auto 1.5rem', opacity: 0.5 }} />
          <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>No Versions Found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>You haven't saved any resume versions yet. Create one to get started!</p>
          <button className="btn btn-secondary" onClick={handleCreateNew}>Create First Version</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {versions.map((v) => (
            <div key={v.id} className="feature-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={20} color="var(--primary-brand)" /> {v.name}
                </h3>
              </div>
              
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} /> Last updated: {v.updatedAt}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                <button 
                  onClick={() => handleEdit(v)}
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.8rem', display: 'flex', justifyContent: 'center', gap: '0.4rem', border: '1px solid var(--border-color)', color: 'var(--border-color)' }}
                >
                  <Edit2 size={16} /> Edit
                </button>
                <button 
                  onClick={() => handleDuplicate(v)}
                  className="btn btn-secondary" 
                  style={{ padding: '0.6rem', fontSize: '0.8rem', display: 'flex', justifyContent: 'center' }}
                  title="Duplicate"
                >
                  <Copy size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(v.id)}
                  className="btn btn-secondary" 
                  style={{ padding: '0.6rem', fontSize: '0.8rem', display: 'flex', justifyContent: 'center', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResumeVersioning;

