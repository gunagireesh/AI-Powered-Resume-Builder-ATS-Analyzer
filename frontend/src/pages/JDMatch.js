import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function JDMatch() {
  const navigate = useNavigate();
  const [resumeId, setResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleMatch = async () => {
    if (!resumeId || !jobDescription) { setError('Please fill both fields'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://127.0.0.1:8000/resume/jd-match', {
        resume_id: parseInt(resumeId),
        job_description: jobDescription
      });
      setResult(res.data);
    } catch (err) {
      setError('Error matching. Check resume ID.');
    }
    setLoading(false);
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score) => {
    if (score >= 70) return 'bg-green-100';
    if (score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Resume Builder</h1>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-600 px-4 py-1 rounded font-semibold">Dashboard</button>
      </nav>

      <div className="max-w-2xl mx-auto mt-8 bg-white p-8 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-2 text-blue-600">Job Description Matcher</h2>
        <p className="text-gray-500 mb-6">Paste a job description to see how well your resume matches.</p>

        <input
          className="w-full border p-3 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Enter Resume ID (e.g. 1)"
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
        />

        <textarea
          className="w-full border p-3 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Paste job description here..."
          rows={6}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />

        <button
          onClick={handleMatch}
          className="w-full bg-blue-600 text-white p-3 rounded font-semibold hover:bg-blue-700"
        >
          {loading ? 'Matching...' : 'Match Resume'}
        </button>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        {result && (
          <div className="mt-6">
            {/* Match Score */}
            <div className={`${getScoreBg(result.match_score)} rounded-xl p-6 text-center mb-6`}>
              <p className="text-gray-600 mb-2 font-semibold">Match Score</p>
              <p className={`text-6xl font-bold ${getScoreColor(result.match_score)}`}>
                {result.match_score}%
              </p>
              <p className={`mt-2 font-semibold ${getScoreColor(result.match_score)}`}>
                {result.match_score >= 70 ? '🎉 Great Match!' : result.match_score >= 40 ? '👍 Moderate Match' : '⚠️ Low Match'}
              </p>
            </div>

            {/* Matched Skills */}
            <div className="mb-4">
              <h3 className="font-bold text-green-600 mb-2">✅ Matched Skills</h3>
              {result.matched_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.matched_skills.map((s, i) => (
                    <span key={i} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">{s}</span>
                  ))}
                </div>
              ) : <p className="text-sm text-gray-400">No direct skill matches found</p>}
            </div>

            {/* Missing Skills */}
            <div className="mb-4">
              <h3 className="font-bold text-red-500 mb-2">❌ Missing Skills</h3>
              {result.missing_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.map((s, i) => (
                    <span key={i} className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">{s}</span>
                  ))}
                </div>
              ) : <p className="text-sm text-gray-400">No missing skills</p>}
            </div>

            {/* Recommendations */}
            <div className="mb-4">
              <h3 className="font-bold text-blue-500 mb-2">💡 Recommendations</h3>
              {result.recommendations.map((r, i) => (
                <p key={i} className="text-sm text-gray-700 bg-blue-50 px-4 py-2 rounded mb-2">• {r}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default JDMatch;