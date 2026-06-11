import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://127.0.0.1:8000/auth/register', form);
      setMessage(res.data.message);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">Create Account</h2>
        <input className="w-full border p-3 rounded mb-4" type="text" name="name" placeholder="Full Name" onChange={handleChange} />
        <input className="w-full border p-3 rounded mb-4" type="email" name="email" placeholder="Email" onChange={handleChange} />
        <input className="w-full border p-3 rounded mb-4" type="password" name="password" placeholder="Password" onChange={handleChange} />
        <button onClick={handleSubmit} className="w-full bg-blue-600 text-white p-3 rounded font-semibold hover:bg-blue-700">
          Register
        </button>
        {message && <p className="mt-4 text-center text-sm text-green-600">{message}</p>}
        <p className="mt-4 text-center text-sm">Already have an account? <Link to="/login" className="text-blue-600">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;