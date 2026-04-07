import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ResumeBuilder from './pages/ResumeBuilder';
import CvGenerator from './pages/CvGenerator';
import ResumeVersioning from './pages/ResumeVersioning';
import AtsScoreCalculator from './pages/AtsScoreCalculator';
import ResumeJobAnalyzer from './pages/ResumeJobAnalyzer';
import LatestJobFinder from './pages/LatestJobFinder';

// Load client ID from .env
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <Router>
          <div className="app-container">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/resume-builder" element={<ResumeBuilder />} />
                <Route path="/cv-generator" element={<CvGenerator />} />
                <Route path="/resume-versioning" element={<ResumeVersioning />} />
                <Route path="/ats-score-calculator" element={<AtsScoreCalculator />} />
                <Route path="/resume-job-analyzer" element={<ResumeJobAnalyzer />} />
                <Route path="/latest-job-finder" element={<LatestJobFinder />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
