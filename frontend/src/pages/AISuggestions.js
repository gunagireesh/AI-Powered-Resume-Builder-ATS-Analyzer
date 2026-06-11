import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AISuggestions() {
  const navigate = useNavigate();
  const [resumeId, setResumeId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetSuggestions = async () => {
    if (!resumeId) { setError('Please enter a resume ID'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://127.0.0.1:8000/ai/suggestions', {
        resume_id: parseInt(resumeId)
      });
      setResult(res.data);
    } catch (err) {
      setError('Error getting suggestions. Check resume ID.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Resume Builder</h1>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-600 px-4 py-1 rounded font-semibold">Dashboard</button>
      </nav>

      <div className="max-w-2xl mx-auto mt-8 bg-white p-8 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-2 text-blue-600">AI Resume Suggestions</h2>
        <p className="text-gray-500 mb-6">Get AI-powered suggestions to improve your resume.</p>

        <div className="flex gap-4 mb-6">
          <input
            className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Enter Resume ID (e.g. 1)"
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
          />
          <button
            onClick={handleGetSuggestions}
            className="bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700"
          >
            {loading ? 'Analyzing...' : 'Get Suggestions'}
          </button>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {loading && (
          <div className="text-center py-8">
            <div className="text-blue-600 text-lg font-semibold">🤖 AI is analyzing your resume...</div>
            <p className="text-gray-400 text-sm mt-2">This may take a few seconds</p>
          </div>
        )}

        {result && !loading && (
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-bold text-blue-600 mb-4">🤖 AI Suggestions</h3>
            <div className="whitespace-pre-wrap text-gray-700 text-sm leading-relaxed">
              {result.suggestions}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AISuggestions;