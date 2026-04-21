import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Code, Megaphone, PenTool, LayoutTemplate, LineChart, Shield, Target, TrendingUp, Search, Filter, Cpu, Database, Palette, PieChart, Users, DollarSign, Stethoscope, Scale } from 'lucide-react';

const categoryIcons = {
  'Engineering': <Code size={24} color="var(--primary-brand)" />,
  'Data & AI': <Database size={24} color="var(--primary-brand)" />,
  'Design': <Palette size={24} color="var(--primary-brand)" />,
  'Product & Agile': <Target size={24} color="var(--primary-brand)" />,
  'Marketing': <Megaphone size={24} color="var(--primary-brand)" />,
  'Finance': <LineChart size={24} color="var(--primary-brand)" />,
  'Sales': <TrendingUp size={24} color="var(--primary-brand)" />,
  'Operations & HR': <Users size={24} color="var(--primary-brand)" />,
  'Other': <Briefcase size={24} color="var(--primary-brand)" />
};

const masterTemplates = [
  // Engineering
  { title: 'Software Engineer', category: 'Engineering' },
  { title: 'Frontend Developer', category: 'Engineering' },
  { title: 'Backend Developer', category: 'Engineering' },
  { title: 'Full Stack Engineer', category: 'Engineering' },
  { title: 'DevOps Engineer', category: 'Engineering' },
  { title: 'iOS Developer', category: 'Engineering' },
  { title: 'Android Developer', category: 'Engineering' },
  { title: 'Cloud Architect', category: 'Engineering' },
  { title: 'QA Automation Engineer', category: 'Engineering' },
  { title: 'Blockchain Developer', category: 'Engineering' },
  { title: 'Cybersecurity Analyst', category: 'Engineering' },
  
  // Data & AI
  { title: 'Data Scientist', category: 'Data & AI' },
  { title: 'Data Engineer', category: 'Data & AI' },
  { title: 'Data Analyst', category: 'Data & AI' },
  { title: 'Machine Learning Engineer', category: 'Data & AI' },
  { title: 'AI Research Scientist', category: 'Data & AI' },
  { title: 'Business Intelligence Analyst', category: 'Data & AI' },

  // Design
  { title: 'Product Designer (UI/UX)', category: 'Design' },
  { title: 'UX Researcher', category: 'Design' },
  { title: 'Graphic Designer', category: 'Design' },
  { title: 'Motion Designer', category: 'Design' },
  { title: 'Art Director', category: 'Design' },

  // Product & Agile
  { title: 'Product Manager', category: 'Product & Agile' },
  { title: 'Project Manager', category: 'Product & Agile' },
  { title: 'Scrum Master', category: 'Product & Agile' },
  { title: 'Business Analyst', category: 'Product & Agile' },

  // Marketing
  { title: 'Marketing Manager', category: 'Marketing' },
  { title: 'SEO Specialist', category: 'Marketing' },
  { title: 'Content Strategist', category: 'Marketing' },
  { title: 'Social Media Manager', category: 'Marketing' },
  { title: 'Growth Hacker', category: 'Marketing' },
  { title: 'Copywriter', category: 'Marketing' },

  // Finance
  { title: 'Financial Analyst', category: 'Finance' },
  { title: 'Investment Banker', category: 'Finance' },
  { title: 'Accountant', category: 'Finance' },
  { title: 'Chief Financial Officer (CFO)', category: 'Finance' },

  // Sales
  { title: 'Account Executive', category: 'Sales' },
  { title: 'Sales Manager', category: 'Sales' },
  { title: 'Business Development Rep', category: 'Sales' },
  { title: 'VP of Sales', category: 'Sales' },

  // Ops & HR
  { title: 'HR Manager', category: 'Operations & HR' },
  { title: 'Technical Recruiter', category: 'Operations & HR' },
  { title: 'Operations Manager', category: 'Operations & HR' },
  { title: 'Customer Success Manager', category: 'Operations & HR' },
  { title: 'Supply Chain Manager', category: 'Operations & HR' }
].map((tmpl, index) => ({ id: `tmpl-${index}`, ...tmpl }));

// Dynamic Payload Generator to ensure 100% full-page data for all 45 templates
const generateTemplatePayload = (title, category) => {
  const genericTechBody = {
      summary: `Highly motivated and results-driven ${title} with over 5 years of proven experience executing complex initiatives and driving measurable impact. Expert in leveraging modern tools and strategic methodologies to optimize workflows. Recognized for consistently exceeding KPIs and successfully leading cross-functional teams to deliver enterprise-grade solutions ahead of schedule.`,
      experience: [ 
        { id: 1, role: `Senior ${title}`, company: 'Global Innovations Inc.', location: 'San Francisco, CA', duration: 'June 2021 – Present', description: `Spearheaded core initiatives that drove a 40% increase in departmental efficiency. Mentored a dynamic team of 5 direct reports, orchestrating the rollout of a massive structural overhaul. Collaborated with executive leadership to refine OKRs and ensure rigorous compliance metrics were met continuously throughout the quarter.` },
        { id: 2, role: `${title}`, company: 'TechNova Solutions', location: 'Seattle, WA', duration: 'July 2018 – May 2021', description: `Executed highly advanced strategies resulting in $1.2M in sustained revenue growth. Conducted weekly A/B testing, data analysis, and QA validation to ensure absolute structural integrity. Authored comprehensive internal documentation adopted by 200+ employees globally.` },
        { id: 3, role: `Associate ${title}`, company: 'Apex Systems', location: 'Austin, TX', duration: 'June 2016 – June 2018', description: `Assisted senior management in day-to-day agile operations. Automated repetitive reporting tasks utilizing custom scripting, saving the team over 15 hours of manual entry weekly.` }
      ],
      projects: [ 
        { id: 1, name: 'Enterprise Workflow Optimization', tech: 'Agile, SaaS, Jira', duration: '2023', description: `Led the end-to-end integration of a new B2B SaaS platform. Delivered robust procedural changes yielding a 40% reduction in customer support tickets over 6 months.` },
        { id: 2, name: 'Legacy System Migration', tech: 'Cloud, Migration', duration: '2022', description: `Served as the subject matter expert during a pivotal 10-month architectural migration. Ensured 100% correct data mapping of historical records with zero downtime.` }
      ],
      education: [ 
        { id: 1, institution: 'University of California, Berkeley', location: 'Berkeley, CA', degree: 'M.S. in Applied Sciences', year: '2014 – 2016' },
        { id: 2, institution: 'University of Washington', location: 'Seattle, WA', degree: 'B.S. in Related Field', year: '2010 – 2014' }
      ],
      certifications: [ 
        { id: 1, title: 'Advanced Professional Certification', issuer: 'Global Institute', date: 'Oct 2022' }
      ],
      skills: 'Strategic Planning, Cross-Functional Leadership, Project Management, Advanced Analytics, Technical Writing, Process Optimization, Agile Methodologies, Jira, Confluence, Quality Assurance.'
  };

  const domainSkills = {
      'Engineering': 'JavaScript, TypeScript, Python, Java, React.js, Node.js, Express, AWS, Docker, Kubernetes, SQL, MongoDB, CI/CD, Git, System Architecture.',
      'Data & AI': 'Python, R, SQL, TensorFlow, PyTorch, Scikit-Learn, Pandas, NumPy, Tableau, PowerBI, Machine Learning, Deep Learning, Statistical Analysis.',
      'Design': 'Figma, Sketch, Adobe Creative Suite, UI/UX Design, Interaction Design, Wireframing, Rapid Prototyping, Usability Testing, Information Architecture.',
      'Marketing': 'SEO/SEM, Content Marketing, Google Ads, Meta Ads Management, HubSpot, Google Analytics 4 (GA4), Copywriting, A/B Testing.',
      'Finance': 'Financial Modeling (3-Statement, DCF, LBO), Variance Analysis, Budgeting, Excel (VBA, PowerQuery), SQL, SAP ERP, Bloomberg Terminal.',
      'Sales': 'Enterprise Sales, B2B Sales, Contract Negotiation, Objection Handling, Salesforce CRM, Outreach, MEDDPICC Methodology, Forecasting.'
  };

  if (domainSkills[category]) {
      genericTechBody.skills = domainSkills[category];
  }

  return {
     personalInfo: { name: 'Taylor Doe', email: 'taylor.expert@email.com', phone: '(555) 123-4567', linkedin: 'linkedin.com/in/taylor', github: '' },
     ...genericTechBody
  };
};

const CvGenerator = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(masterTemplates.map(t => t.category)))];

  const loadTemplate = (tmpl) => {
    const payload = generateTemplatePayload(tmpl.title, tmpl.category);
    localStorage.setItem('currentResume', JSON.stringify(payload));
    navigate('/resume-builder');
  };

  // Filter templates
  const filteredTemplates = useMemo(() => {
     return masterTemplates.filter(tmpl => {
        const matchSearch = tmpl.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategory = activeCategory === 'All' ? true : tmpl.category === activeCategory;
        return matchSearch && matchCategory;
     });
  }, [searchTerm, activeCategory]);

  return (
    <div className="container" style={{ padding: '4rem 5%', minHeight: 'calc(100vh - 70px)' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
           <LayoutTemplate size={56} color="var(--primary-brand)" style={{ marginBottom: '1.5rem' }} />
           <h1 style={{ fontSize: '3.5rem', margin: '0 0 1rem 0', color: 'var(--text-main)', letterSpacing: '-1px' }}>Global Template Library</h1>
           <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
             Browse through 45+ robust, ATS-optimized layout blueprints spanning every major industry. Each template launches directly into the editor fully populated with a professional, full-page mock resume.
           </p>
        </div>

        {/* Global Toolbar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-color)', padding: '1.5rem 2.5rem', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '3rem', boxShadow: 'var(--shadow-sm)' }}>
           
           <div style={{ flex: 1, position: 'relative', minWidth: '300px' }}>
              <Search size={22} color="var(--text-muted)" style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                 type="text"
                 placeholder="Search for a role (e.g., Software Engineer, Product Manager)..."
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
                 className="form-control"
                 style={{ paddingLeft: '3.5rem', paddingRight: '1rem', paddingTop: '0.9rem', paddingBottom: '0.9rem', width: '100%', borderRadius: '12px', fontSize: '1.1rem', background: 'var(--bg-color)' }}
              />
           </div>

           <div style={{ display: 'flex', gap: '0.8rem', overflowX: 'auto', paddingBottom: '4px', maxWidth: '100%' }} className="no-scrollbar">
              {categories.map(cat => (
                 <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className="btn"
                    style={{ 
                       whiteSpace: 'nowrap',
                       background: activeCategory === cat ? 'var(--primary-brand)' : 'var(--bg-color)',
                       color: activeCategory === cat ? '#fff' : 'var(--text-main)',
                       border: `1px solid ${activeCategory === cat ? 'var(--primary-brand)' : 'var(--border-color)'}`,
                       padding: '0.6rem 1.2rem',
                       borderRadius: '99px',
                       fontWeight: activeCategory === cat ? 600 : 500,
                       transition: 'all 0.2s'
                    }}
                 >
                    {cat}
                 </button>
              ))}
           </div>
        </div>

        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <h3 style={{ margin: 0, color: 'var(--text-muted)' }}>Showing {filteredTemplates.length} templates</h3>
        </div>

        {/* Templates Grid */}
        {filteredTemplates.length === 0 ? (
           <div style={{ textAlign: 'center', padding: '6rem 0', background: 'var(--surface-color)', borderRadius: '16px', border: '1px dashed var(--border-color)' }}>
               <Briefcase size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
               <h3 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0' }}>No templates match that query.</h3>
               <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search terms or selecting 'All' categories.</p>
           </div>
        ) : (
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
             {filteredTemplates.map(tmpl => (
               <div 
                 key={tmpl.id} 
                 className="glass"
                 style={{ 
                   padding: '2.5rem 2rem', 
                   borderRadius: '16px', 
                   display: 'flex', 
                   flexDirection: 'column', 
                   alignItems: 'center', 
                   gap: '1.2rem',
                   cursor: 'pointer',
                   transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                   border: '2px solid transparent',
                   background: 'var(--surface-color)',
                   position: 'relative'
                 }}
                 onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.borderColor = 'var(--primary-brand)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                 }}
                 onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.borderColor = 'transparent';
                    e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                 }}
                 onClick={() => loadTemplate(tmpl)}
               >
                 <div style={{ background: 'var(--surface-hover)', padding: '1.2rem', borderRadius: '50%', boxShadow: 'none' }}>
                   {categoryIcons[tmpl.category] || <Briefcase size={28} color="var(--primary-brand)" />}
                 </div>
                 <div style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0 0 0.4rem 0', fontWeight: 600 }}>{tmpl.title}</h3>
                    <span style={{ color: 'var(--primary-brand)', fontSize: '0.8rem', fontWeight: 600, background: 'var(--surface-hover)', padding: '0.2rem 0.8rem', borderRadius: '99px' }}>
                       {tmpl.category}
                    </span>
                 </div>
                 <button className="btn btn-secondary" style={{ marginTop: 'auto', width: '100%', borderRadius: '8px', padding: '0.7rem' }}>Launch Template</button>
               </div>
             ))}
           </div>
        )}

      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default CvGenerator;
