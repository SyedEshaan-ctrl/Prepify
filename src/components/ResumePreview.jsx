import React, { forwardRef } from 'react';

const ResumePreview = forwardRef(({ data }, ref) => {
  const { personalInfo, summary, education, experience, projects, certifications, skills } = data;

  return (
    <div className="resume-paper" ref={ref}>
      {/* Header */}
      <div className="resume-header">
        <div className="resume-name">{personalInfo.name || 'Your Name'}</div>
        <div className="resume-contact">
          {personalInfo.email && <span>{personalInfo.email} </span>}
          {personalInfo.phone && <span>| {personalInfo.phone} </span>}
          {personalInfo.linkedin && <span>| {personalInfo.linkedin} </span>}
          {personalInfo.github && <span>| {personalInfo.github}</span>}
        </div>
      </div>

      {/* Professional Summary */}
      {summary && (
        <div className="resume-section">
          <div className="resume-section-title">Professional Summary</div>
          <div style={{ fontSize: '10.5pt', marginBottom: '4px' }}>
            {summary}
          </div>
        </div>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <div className="resume-section">
          <div className="resume-section-title">Education</div>
          {education.map(edu => (
            <div className="resume-item" key={edu.id}>
              <div className="resume-item-header">
                <span className="left">{edu.institution}</span>
                <span className="right">{edu.location}</span>
              </div>
              <div className="resume-item-sub">
                <span>{edu.degree}</span>
                <span>{edu.year}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <div className="resume-section">
          <div className="resume-section-title">Experience</div>
          {experience.map(exp => (
            <div className="resume-item" key={exp.id}>
              <div className="resume-item-header">
                <span className="left">{exp.role}</span>
                <span className="right">{exp.duration}</span>
              </div>
              <div className="resume-item-sub">
                <span>{exp.company}</span>
                <span>{exp.location}</span>
              </div>
              <ul className="resume-bullets">
                {exp.description.split('. ').map((point, idx) => (
                  point.trim() && <li key={idx}>{point.trim() + (point.endsWith('.') ? '' : '.')}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <div className="resume-section">
          <div className="resume-section-title">Projects</div>
          {projects.map(proj => (
            <div className="resume-item" key={proj.id}>
              <div className="resume-item-header">
                <span className="left">{proj.name} | <span style={{fontStyle: 'normal', fontWeight: 'normal'}}>{proj.tech}</span></span>
                <span className="right">{proj.duration}</span>
              </div>
              <ul className="resume-bullets" style={{marginTop: '3px'}}>
                {proj.description.split('. ').map((point, idx) => (
                  point.trim() && <li key={idx}>{point.trim() + (point.endsWith('.') ? '' : '.')}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <div className="resume-section">
          <div className="resume-section-title">Certifications & Awards</div>
          {certifications.map(cert => (
            <div className="resume-item" key={cert.id} style={{ marginBottom: '4px' }}>
              <div className="resume-item-header">
                <span className="left">{cert.title}</span>
                <span className="right">{cert.date}</span>
              </div>
              <div className="resume-item-sub" style={{ marginBottom: '0' }}>
                <span>{cert.issuer}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills && (
        <div className="resume-section">
          <div className="resume-section-title">Technical Skills</div>
          <div className="skills-list">
             <span className="skill-category">Languages/Tools:</span> {skills}
          </div>
        </div>
      )}
      
    </div>
  );
});

export default ResumePreview;

