import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function ATSScore() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [resumeId, setResumeId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheck = async () => {
    if (!resumeId) { setError('Please enter a resume ID'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`http://127.0.0.1:8000/resume/ats-score/${resumeId}`);
      setResult(res.data);
    } catch (err) {
      setError('Resume not found. Check the ID.');
    }
    setLoading(false);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Resume Builder</h1>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-600 px-4 py-1 rounded font-semibold">Dashboard</button>
      </nav>

      <div className="max-w-2xl mx-auto mt-8 bg-white p-8 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-2 text-blue-600">ATS Score Checker</h2>
        <p className="text-gray-500 mb-6">Enter your resume ID to check your ATS compatibility score.</p>

        <div className="flex gap-4 mb-6">
          <input
            className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Enter Resume ID (e.g. 1)"
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
          />
          <button
            onClick={handleCheck}
            className="bg-purple-600 text-white px-6 py-3 rounded font-semibold hover:bg-purple-700"
          >
            {loading ? 'Checking...' : 'Check Score'}
          </button>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {result && (
          <div>
            {/* Score Circle */}
            <div className={`${getScoreBg(result.ats_score)} rounded-xl p-6 text-center mb-6`}>
              <p className="text-gray-600 mb-2 font-semibold">Your ATS Score</p>
              <p className={`text-6xl font-bold ${getScoreColor(result.ats_score)}`}>
                {result.ats_score}
              </p>
              <p className="text-gray-500 mt-1">out of 100</p>
              <p className={`mt-2 font-semibold ${getScoreColor(result.ats_score)}`}>
                {result.ats_score >= 80 ? '🎉 Excellent!' : result.ats_score >= 60 ? '👍 Good' : '⚠️ Needs Improvement'}
              </p>
            </div>

            {/* Strengths */}
            <div className="mb-4">
              <h3 className="font-bold text-green-600 mb-2">✅ Strengths</h3>
              {result.strengths.length > 0 ? (
                result.strengths.map((s, i) => (
                  <p key={i} className="text-sm text-gray-700 bg-green-50 px-4 py-2 rounded mb-2">• {s}</p>
                ))
              ) : <p className="text-sm text-gray-400">None identified</p>}
            </div>

            {/* Weaknesses */}
            <div className="mb-4">
              <h3 className="font-bold text-red-500 mb-2">❌ Weaknesses</h3>
              {result.weaknesses.length > 0 ? (
                result.weaknesses.map((w, i) => (
                  <p key={i} className="text-sm text-gray-700 bg-red-50 px-4 py-2 rounded mb-2">• {w}</p>
                ))
              ) : <p className="text-sm text-gray-400">None identified</p>}
            </div>

            {/* Suggestions */}
            <div className="mb-4">
              <h3 className="font-bold text-blue-500 mb-2">💡 Suggestions</h3>
              {result.suggestions.length > 0 ? (
                result.suggestions.map((s, i) => (
                  <p key={i} className="text-sm text-gray-700 bg-blue-50 px-4 py-2 rounded mb-2">• {s}</p>
                ))
              ) : <p className="text-sm text-gray-400">No suggestions</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ATSScore;