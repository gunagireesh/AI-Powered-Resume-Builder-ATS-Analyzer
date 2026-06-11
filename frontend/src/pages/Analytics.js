import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

function Analytics() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await axios.get(`http://127.0.0.1:8000/resume/user/${user.user_id}`);
        setResumes(res.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchResumes();
  }, []);

  const atsData = resumes.map((r, i) => ({
    name: `Resume ${r.id}`,
    score: r.ats_score || 0
  }));

  const avgATS = resumes.length > 0
    ? Math.round(resumes.reduce((sum, r) => sum + (r.ats_score || 0), 0) / resumes.length)
    : 0;

  const scoreDistribution = [
    { name: 'Excellent (80-100)', value: resumes.filter(r => r.ats_score >= 80).length },
    { name: 'Good (60-79)', value: resumes.filter(r => r.ats_score >= 60 && r.ats_score < 80).length },
    { name: 'Average (40-59)', value: resumes.filter(r => r.ats_score >= 40 && r.ats_score < 60).length },
    { name: 'Poor (0-39)', value: resumes.filter(r => r.ats_score < 40).length },
  ].filter(d => d.value > 0);

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Resume Builder</h1>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-600 px-4 py-1 rounded font-semibold">Dashboard</button>
      </nav>

      <div className="p-8">
        <h2 className="text-2xl font-bold mb-6">Analytics Dashboard</h2>

        {loading ? (
          <p className="text-gray-500">Loading analytics...</p>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow text-center">
                <p className="text-gray-500 text-sm mb-1">Total Resumes</p>
                <p className="text-4xl font-bold text-blue-600">{resumes.length}</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow text-center">
                <p className="text-gray-500 text-sm mb-1">Average ATS Score</p>
                <p className="text-4xl font-bold text-green-600">{avgATS}</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow text-center">
                <p className="text-gray-500 text-sm mb-1">Best Score</p>
                <p className="text-4xl font-bold text-purple-600">
                  {resumes.length > 0 ? Math.max(...resumes.map(r => r.ats_score || 0)) : 0}
                </p>
              </div>
            </div>

            {/* ATS Score Bar Chart */}
            <div className="bg-white p-6 rounded-xl shadow mb-8">
              <h3 className="text-lg font-bold mb-4 text-gray-700">ATS Scores by Resume</h3>
              {atsData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={atsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-400 text-center py-8">No resume data yet</p>}
            </div>

            {/* Score Distribution Pie Chart */}
            <div className="bg-white p-6 rounded-xl shadow mb-8">
              <h3 className="text-lg font-bold mb-4 text-gray-700">Score Distribution</h3>
              {scoreDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={scoreDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {scoreDistribution.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-400 text-center py-8">No data yet</p>}
            </div>

            {/* Resume Table */}
            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="text-lg font-bold mb-4 text-gray-700">All Resumes</h3>
              {resumes.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 font-semibold">ID</th>
                      <th className="text-left p-3 font-semibold">Name</th>
                      <th className="text-left p-3 font-semibold">Email</th>
                      <th className="text-left p-3 font-semibold">Degree</th>
                      <th className="text-left p-3 font-semibold">ATS Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resumes.map((r, i) => (
                      <tr key={i} className="border-t">
                        <td className="p-3">{r.id}</td>
                        <td className="p-3">{r.name || '-'}</td>
                        <td className="p-3">{r.email || '-'}</td>
                        <td className="p-3">{r.degree || '-'}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            r.ats_score >= 80 ? 'bg-green-100 text-green-700' :
                            r.ats_score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {r.ats_score || 0}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="text-gray-400 text-center py-8">No resumes found</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Analytics;