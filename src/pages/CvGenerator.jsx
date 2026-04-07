import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Send, Bot, User, Download, RefreshCcw, KeyRound } from 'lucide-react';
import ResumePreview from '../components/ResumePreview';

const systemInstruction = `
You are an expert AI Resume Writer and Career Coach. Your goal is to interview the user to build a highly targeted, ATS-friendly CV.
You must guide the conversation naturally and validate their inputs intelligently. If they give poor/unrealistic answers, playfully call them out and ask for real information.

CRITICAL FIRST STEP: The very first thing you MUST do is determine their INTENT and PURPOSE. 
Ask them: What specific job title or role are they targeting? Do they have a Job Description they can paste? What is their overall career intent?
You MUST use this "Intent and Purpose" context to heavily tailor their Summary, Experience bullets, and Skills.

Collect these details conversationally, one or two questions at a time:
1. Target Role & Intent (Job title/description they are aiming for)
2. Contact Details (Full Name, Email, Phone, Links)
3. Professional Summary (Write a compelling summary specifically tailored to their intent and the target job description)
4. Education (Institution, Degree, Dates)
5. Experience (Company, Role, Duration. Help them expand their achievements to specifically highlight skills relevant to their Target Role)
6. Key Skills (Focus on skills relevant to their intent)

CRITICAL INSTRUCTION: 
With EVERY single response you send, you MUST append a hidden JSON block at the very end of your response containing the updated resume data based on everything you've collected so far. 
Format it EXACTLY like this example at the end of your message:

\`\`\`json
{
  "personalInfo": { "name": "...", "email": "...", "phone": "...", "linkedin": "...", "github": "..." },
  "summary": "...",
  "education": [ { "id": 1, "institution": "...", "degree": "...", "location": "...", "year": "..." } ],
  "experience": [ { "id": 1, "company": "...", "role": "...", "duration": "...", "location": "...", "description": "..." } ],
  "projects": [],
  "certifications": [],
  "skills": "..."
}
\`\`\`
Never fail to include this json block. If data is missing or not asked yet, leave strings empty \`""\` or arrays empty \`[]\` but keep the structure identical.
`;

const CvGenerator = () => {
  const [formData, setFormData] = useState({
    personalInfo: { name: '', email: '', phone: '', linkedin: '', github: '' },
    summary: '',
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    skills: ''
  });

  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am your AI Career Coach. To build a highly effective CV, what specific job title or role are you targeting? If you have a Job Description, feel free to paste it here!', type: 'text' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const resumeRef = useRef();
  
  // API State
  const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (API_KEY && messages.length === 0) {
      initChat();
    }
  }, [API_KEY]);

  const callOpenRouter = async (historyArr) => {
    const apiMessages = [{ role: "system", content: systemInstruction }];
    historyArr.forEach(msg => {
      apiMessages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      });
    });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen/qwen-2.5-coder-32b-instruct:free", // Updated to a verified active free Qwen endpoint
        messages: apiMessages
      })
    });

    if (!response.ok) {
      const errData = await response.text();
      throw new Error(errData);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  };

  const initChat = async () => {
    try {
      setIsLoading(true);
      const initialUserPrompt = "Hello! Let's start the interview.";
      const initialHistory = [{ sender: 'user', text: initialUserPrompt, type: 'text' }];
      
      const responseText = await callOpenRouter(initialHistory);
      handleBotResponse(responseText);
      setIsLoading(false);
      
    } catch (error) {
       console.error("Failed to initialize chat", error);
       setMessages([{ sender: 'bot', text: `OpenRouter Error: ${error.message || error}`, type: 'text' }]);
       setIsLoading(false);
    }
  };

  const handleBotResponse = (rawText) => {
    // 1. Extract JSON block
    const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      try {
        const parsedData = JSON.parse(jsonMatch[1]);
        // Update resume preview
        setFormData(parsedData);
      } catch (e) {
        console.error("Failed to parse JSON hidden payload", e);
      }
    }

    // 2. Extract dialogue text to show
    const replyText = rawText.replace(/```json\n[\s\S]*?\n```/, '').trim();
    if (replyText) {
      setMessages(prev => [...prev, { sender: 'bot', text: replyText, type: 'text' }]);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const newMessages = [...messages, { sender: 'user', text: userText, type: 'text' }];
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send the entire conversation history (including initial invisible bootstrap if we wanted, but we'll sequence it from what is visible plus our hidden start)
      // Since our UI hides the very first "Hello" prompt, we should inject it here so OpenRouter has the full context.
      const conversationToSync = [{ sender: 'user', text: "Hello! Let's start the interview.", type: 'text' }, ...newMessages];
      
      const responseText = await callOpenRouter(conversationToSync);
      handleBotResponse(responseText);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, { sender: 'bot', text: `Sorry, I encountered an error: ${error.message || error}. Please ensure your API key is valid and you have internet connection.`, type: 'text' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const resetChat = () => {
    setFormData({
      personalInfo: { name: '', email: '', phone: '', linkedin: '', github: '' },
      summary: '',
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      skills: ''
    });
    setMessages([]);
    initChat();
  };

  const downloadPDF = () => {
    const input = resumeRef.current;
    
    // Temporarily apply white background to resume item container to ensure clean PDF export
    const originalBackground = input.style.background;
    input.style.background = 'white';
    
    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('ai-generated-resume.pdf');
      
      input.style.background = originalBackground;
    });
  };

  if (!API_KEY) {
    return (
      <div className="container" style={{ paddingTop: '100px', display: 'flex', justifyContent: 'center' }}>
        <div className="glass p-8" style={{ borderRadius: '16px', maxWidth: '600px', textAlign: 'center' }}>
          <KeyRound size={48} color="#00f0ff" style={{ margin: '0 auto 1.5rem auto' }} />
          <h2>API Key Required</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', marginTop: '1rem' }}>
            To power the true AI conversational interface, you need to add your OpenRouter API Key to your environment variables.
          </p>
          <div style={{ background: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: '8px', textAlign: 'left', fontFamily: 'monospace' }}>
            VITE_OPENROUTER_API_KEY="sk-or-v1-..."
          </div>
          <p style={{ fontSize: '0.9rem', marginTop: '1.5rem', color: '#a0a5b1' }}>
            Get one for free at <a href="https://openrouter.ai/" target="_blank" rel="noreferrer">OpenRouter</a>. Add it to your <code>.env</code> file.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="builder-container">
      {/* Left side: Chat UI */}
      <div className="builder-controls" style={{ paddingRight: 0, display: 'flex', flexDirection: 'column', height: '100%', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Bot color="#00f0ff" /> Interactive AI Resume</h2>
            <button className="btn btn-secondary" onClick={resetChat} style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}>
              <RefreshCcw size={16} style={{ marginRight: '0.5rem' }}/> Restart
            </button>
        </div>
        
        {/* Chat Window */}
        <div className="form-section" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1.5rem', overflow: 'hidden' }}>
          
          {/* Messages Area */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingRight: '0.5rem', marginBottom: '1.5rem' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{ 
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                display: 'flex',
                gap: '0.75rem',
                flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row'
              }}>
                <div style={{ 
                  width: '36px', height: '36px', borderRadius: '50%', background: msg.sender === 'user' ? 'var(--primary-color)' : 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                }}>
                  {msg.sender === 'user' ? <User size={18} /> : <Bot size={18} color="#00f0ff" />}
                </div>
                <div style={{
                  background: msg.sender === 'user' ? 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))' : 'rgba(30,30,45,0.8)',
                  padding: '0.8rem 1.25rem',
                  borderRadius: '1.25rem',
                  borderTopLeftRadius: msg.sender === 'bot' ? 0 : '1.25rem',
                  borderTopRightRadius: msg.sender === 'user' ? 0 : '1.25rem',
                  border: msg.sender === 'bot' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                  fontSize: '0.95rem',
                  lineHeight: '1.5'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            
            {isLoading && (
               <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '0.75rem', maxWidth: '85%' }}>
                 <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                   <Bot size={18} color="#00f0ff" />
                 </div>
                 <div style={{ background: 'rgba(30,30,45,0.8)', padding: '0.8rem 1.25rem', borderRadius: '1.25rem', borderTopLeftRadius: 0, fontStyle: 'italic', color: '#a0a5b1' }}>
                    Thinking...
                 </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder={isLoading ? "Please wait..." : "Type your answer here..."}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              style={{ flex: 1, borderRadius: '2rem', padding: '1rem 1.5rem', background: 'rgba(0,0,0,0.5)' }}
            />
            <button 
              className="btn btn-primary" 
              onClick={handleSend} 
              disabled={isLoading || !inputValue.trim()}
              style={{ borderRadius: '50%', width: '56px', height: '56px', padding: 0, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={22} style={{ marginLeft: '3px' }} />
            </button>
          </div>
        </div>
      </div>

      {/* Right side: Live Preview */}
      <div className="preview-panel">
        <div className="preview-header">
          <h3>Live CV Preview</h3>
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

export default CvGenerator;
