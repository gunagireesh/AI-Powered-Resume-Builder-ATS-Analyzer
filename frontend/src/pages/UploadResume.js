import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function UploadResume() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file) { setError('Please select a file'); return; }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post(
        `http://127.0.0.1:8000/upload/resume/${user.user_id}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setResult(res.data);
    } catch (err) {
      setError('Error uploading file. Try again.');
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
        <h2 className="text-2xl font-bold mb-2 text-blue-600">Upload Resume</h2>
        <p className="text-gray-500 mb-6">Upload your PDF or DOCX resume and we'll extract the information automatically.</p>

        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6">
          <p className="text-gray-400 mb-4">📄 Drag and drop or click to select</p>
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full"
          />
          {file && <p className="text-green-600 mt-2 text-sm">Selected: {file.name}</p>}
        </div>

        <button
          onClick={handleUpload}
          className="w-full bg-green-600 text-white p-3 rounded font-semibold hover:bg-green-700"
        >
          {loading ? 'Uploading...' : 'Upload & Parse Resume'}
        </button>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        {result && (
          <div className="mt-6 bg-gray-50 rounded-xl p-6">
            <h3 className="font-bold text-green-600 mb-4">✅ Resume Parsed Successfully!</h3>
            <p className="text-sm text-gray-500 mb-4">Resume ID: <span className="font-bold text-blue-600">{result.resume_id}</span></p>

            <div className="mb-3">
              <p className="font-semibold text-gray-700">Name</p>
              <p className="text-gray-600">{result.extracted.name || 'Not detected'}</p>
            </div>
            <div className="mb-3">
              <p className="font-semibold text-gray-700">Email</p>
              <p className="text-gray-600">{result.extracted.email || 'Not detected'}</p>
            </div>
            <div className="mb-3">
              <p className="font-semibold text-gray-700">Phone</p>
              <p className="text-gray-600">{result.extracted.phone || 'Not detected'}</p>
            </div>
            <div className="mb-3">
              <p className="font-semibold text-gray-700">Skills Detected</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {result.extracted.skills.length > 0 ? (
                  result.extracted.skills.map((s, i) => (
                    <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">{s}</span>
                  ))
                ) : <p className="text-gray-400 text-sm">No skills detected</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadResume;