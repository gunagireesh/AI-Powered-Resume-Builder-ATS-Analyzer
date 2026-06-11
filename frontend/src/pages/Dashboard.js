import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [resumeId, setResumeId] = useState('');
  const [showPdfInput, setShowPdfInput] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleDownloadPDF = () => {
    if (!resumeId) {
      alert('Please enter a resume ID');
      return;
    }
    window.open(`http://127.0.0.1:8000/pdf/generate/${resumeId}`, '_blank');
    setShowPdfInput(false);
    setResumeId('');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Resume Builder</h1>
        <div className="flex items-center gap-4">
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout} className="bg-white text-blue-600 px-4 py-1 rounded font-semibold">Logout</button>
        </div>
      </nav>
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">Build Resume</h3>
            <p className="text-gray-500 text-sm mb-4">Create a new professional resume</p>
            <button onClick={() => navigate('/build-resume')} className="bg-blue-600 text-white px-4 py-2 rounded">Start Building</button>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">Upload Resume</h3>
            <p className="text-gray-500 text-sm mb-4">Upload and parse your existing resume</p>
            <button onClick={() => navigate('/upload-resume')} className="bg-green-600 text-white px-4 py-2 rounded">Upload</button>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">ATS Score</h3>
            <p className="text-gray-500 text-sm mb-4">Check your resume ATS compatibility</p>
            <button onClick={() => navigate('/ats-score')} className="bg-purple-600 text-white px-4 py-2 rounded">Check Score</button>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">JD Matcher</h3>
            <p className="text-gray-500 text-sm mb-4">Match your resume with a job description</p>
            <button onClick={() => navigate('/jd-match')} className="bg-yellow-500 text-white px-4 py-2 rounded">Match Now</button>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">AI Suggestions</h3>
            <p className="text-gray-500 text-sm mb-4">Get AI-powered resume improvements</p>
            <button onClick={() => navigate('/ai-suggestions')} className="bg-orange-500 text-white px-4 py-2 rounded">Get Suggestions</button>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">Download PDF</h3>
            <p className="text-gray-500 text-sm mb-4">Download your resume as a PDF</p>
            {!showPdfInput ? (
              <button onClick={() => setShowPdfInput(true)} className="bg-red-500 text-white px-4 py-2 rounded">Download PDF</button>
            ) : (
              <div className="mt-2">
                <input
                  className="w-full border p-2 rounded mb-2 text-center"
                  placeholder="Enter Resume ID"
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
                />
                <div className="flex gap-2 justify-center">
                  <button onClick={handleDownloadPDF} className="bg-red-500 text-white px-4 py-2 rounded text-sm">Download</button>
                  <button onClick={() => setShowPdfInput(false)} className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm">Cancel</button>
                </div>
              </div>
            )}
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h3 className="text-lg font-semibold mb-2">Analytics</h3>
            <p className="text-gray-500 text-sm mb-4">View your resume stats and charts</p>
            <button onClick={() => navigate('/analytics')} className="bg-indigo-600 text-white px-4 py-2 rounded">View Analytics</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;