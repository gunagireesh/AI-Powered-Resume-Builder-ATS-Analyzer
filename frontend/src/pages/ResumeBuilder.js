import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function ResumeBuilder() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    personal: { name: '', email: '', phone: '', linkedin: '', github: '', address: '' },
    education: { degree: '', college: '', cgpa: '', graduation_year: '' },
    skills: { technical: '', soft: '' },
    projects: [{ title: '', description: '', technologies: '' }],
    experience: [{ company: '', role: '', duration: '', description: '' }],
    certifications: [{ name: '', organization: '' }],
  });

  const handlePersonal = (e) => {
    setForm({ ...form, personal: { ...form.personal, [e.target.name]: e.target.value } });
  };

  const handleEducation = (e) => {
    setForm({ ...form, education: { ...form.education, [e.target.name]: e.target.value } });
  };

  const handleSkills = (e) => {
    setForm({ ...form, skills: { ...form.skills, [e.target.name]: e.target.value } });
  };

  const handleProject = (i, e) => {
    const updated = [...form.projects];
    updated[i][e.target.name] = e.target.value;
    setForm({ ...form, projects: updated });
  };

  const handleExperience = (i, e) => {
    const updated = [...form.experience];
    updated[i][e.target.name] = e.target.value;
    setForm({ ...form, experience: updated });
  };

  const handleCert = (i, e) => {
    const updated = [...form.certifications];
    updated[i][e.target.name] = e.target.value;
    setForm({ ...form, certifications: updated });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        user_id: user.user_id,
        ...form,
        skills: {
          technical: form.skills.technical.split(',').map(s => s.trim()),
          soft: form.skills.soft.split(',').map(s => s.trim()),
        }
      };
      await axios.post('http://127.0.0.1:8000/resume/create', payload);
      alert('Resume saved successfully!');
      navigate('/dashboard');
    } catch (err) {
      alert('Error saving resume');
    }
  };

  const inputClass = "w-full border p-3 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Resume Builder</h1>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-600 px-4 py-1 rounded font-semibold">Dashboard</button>
      </nav>

      <div className="max-w-2xl mx-auto mt-8 bg-white p-8 rounded-xl shadow">

        {/* Step indicators */}
        <div className="flex justify-between mb-8">
          {['Personal', 'Education', 'Skills', 'Projects', 'Experience', 'Certifications'].map((s, i) => (
            <div key={i} className={`text-xs font-semibold px-2 py-1 rounded-full ${step === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
              {s}
            </div>
          ))}
        </div>

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-blue-600">Personal Information</h2>
            <input className={inputClass} name="name" placeholder="Full Name" onChange={handlePersonal} />
            <input className={inputClass} name="email" placeholder="Email" onChange={handlePersonal} />
            <input className={inputClass} name="phone" placeholder="Phone Number" onChange={handlePersonal} />
            <input className={inputClass} name="linkedin" placeholder="LinkedIn URL" onChange={handlePersonal} />
            <input className={inputClass} name="github" placeholder="GitHub URL" onChange={handlePersonal} />
            <input className={inputClass} name="address" placeholder="Address" onChange={handlePersonal} />
          </div>
        )}

        {/* Step 2: Education */}
        {step === 2 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-blue-600">Education</h2>
            <input className={inputClass} name="degree" placeholder="Degree (e.g. B.Tech CSE)" onChange={handleEducation} />
            <input className={inputClass} name="college" placeholder="College Name" onChange={handleEducation} />
            <input className={inputClass} name="cgpa" placeholder="CGPA" onChange={handleEducation} />
            <input className={inputClass} name="graduation_year" placeholder="Graduation Year" onChange={handleEducation} />
          </div>
        )}

        {/* Step 3: Skills */}
        {step === 3 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-blue-600">Skills</h2>
            <label className="text-sm text-gray-500 mb-1 block">Technical Skills (comma separated)</label>
            <input className={inputClass} name="technical" placeholder="Python, React, SQL, Linux" onChange={handleSkills} />
            <label className="text-sm text-gray-500 mb-1 block">Soft Skills (comma separated)</label>
            <input className={inputClass} name="soft" placeholder="Communication, Teamwork, Leadership" onChange={handleSkills} />
          </div>
        )}

        {/* Step 4: Projects */}
        {step === 4 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-blue-600">Projects</h2>
            {form.projects.map((p, i) => (
              <div key={i} className="mb-6 border p-4 rounded-lg">
                <input className={inputClass} name="title" placeholder="Project Title" onChange={(e) => handleProject(i, e)} />
                <textarea className={inputClass} name="description" placeholder="Project Description" rows={3} onChange={(e) => handleProject(i, e)} />
                <input className={inputClass} name="technologies" placeholder="Technologies Used" onChange={(e) => handleProject(i, e)} />
              </div>
            ))}
            <button onClick={() => setForm({ ...form, projects: [...form.projects, { title: '', description: '', technologies: '' }] })}
              className="text-blue-600 font-semibold text-sm">+ Add Another Project</button>
          </div>
        )}

        {/* Step 5: Experience */}
        {step === 5 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-blue-600">Experience</h2>
            {form.experience.map((ex, i) => (
              <div key={i} className="mb-6 border p-4 rounded-lg">
                <input className={inputClass} name="company" placeholder="Company Name" onChange={(e) => handleExperience(i, e)} />
                <input className={inputClass} name="role" placeholder="Role / Position" onChange={(e) => handleExperience(i, e)} />
                <input className={inputClass} name="duration" placeholder="Duration (e.g. Jan 2024 - Mar 2024)" onChange={(e) => handleExperience(i, e)} />
                <textarea className={inputClass} name="description" placeholder="Job Description" rows={3} onChange={(e) => handleExperience(i, e)} />
              </div>
            ))}
            <button onClick={() => setForm({ ...form, experience: [...form.experience, { company: '', role: '', duration: '', description: '' }] })}
              className="text-blue-600 font-semibold text-sm">+ Add Another Experience</button>
          </div>
        )}

        {/* Step 6: Certifications */}
        {step === 6 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-blue-600">Certifications</h2>
            {form.certifications.map((c, i) => (
              <div key={i} className="mb-6 border p-4 rounded-lg">
                <input className={inputClass} name="name" placeholder="Certification Name" onChange={(e) => handleCert(i, e)} />
                <input className={inputClass} name="organization" placeholder="Issuing Organization" onChange={(e) => handleCert(i, e)} />
              </div>
            ))}
            <button onClick={() => setForm({ ...form, certifications: [...form.certifications, { name: '', organization: '' }] })}
              className="text-blue-600 font-semibold text-sm">+ Add Another Certification</button>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6">
          {step > 1 && (
            <button onClick={() => setStep(step - 1)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded font-semibold">Back</button>
          )}
          {step < 6 ? (
            <button onClick={() => setStep(step + 1)} className="bg-blue-600 text-white px-6 py-2 rounded font-semibold ml-auto">Next</button>
          ) : (
            <button onClick={handleSubmit} className="bg-green-600 text-white px-6 py-2 rounded font-semibold ml-auto">Save Resume</button>
          )}
        </div>

      </div>
    </div>
  );
}

export default ResumeBuilder;