import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import ATSScore from './pages/ATSScore';
import JDMatch from './pages/JDMatch';
import AISuggestions from './pages/AISuggestions';
import UploadResume from './pages/UploadResume';
import Analytics from './pages/Analytics';

function PrivateRoute({ children }) {
  const user = localStorage.getItem('user');
  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/register" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <PrivateRoute><Dashboard /></PrivateRoute>
        } />
        <Route path="/build-resume" element={
          <PrivateRoute><ResumeBuilder /></PrivateRoute>
        } />
        <Route path="/ats-score" element={
          <PrivateRoute><ATSScore /></PrivateRoute>
        } />
        <Route path="/jd-match" element={
          <PrivateRoute><JDMatch /></PrivateRoute>
        } />
        <Route path="/ai-suggestions" element={
          <PrivateRoute><AISuggestions /></PrivateRoute>
        } />
        <Route path="/upload-resume" element={
          <PrivateRoute><UploadResume /></PrivateRoute>
        } />
        <Route path="/analytics" element={
          <PrivateRoute><Analytics /></PrivateRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;