import React, { useState } from 'react';
import { ResumeData, AppStatus } from '../types';
import { optimizeResumeSection } from '../services/geminiService';
import { Wand2, Plus, Trash2, Save, Loader2 } from 'lucide-react';

interface ResumeFormProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
}

const ResumeForm: React.FC<ResumeFormProps> = ({ resumeData, setResumeData }) => {
  const [loadingSection, setLoadingSection] = useState<string | null>(null);

  const handleInputChange = (field: keyof ResumeData, value: any) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  const handleExperienceChange = (id: string, field: string, value: string) => {
    const updatedExp = resumeData.experience.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    setResumeData(prev => ({ ...prev, experience: updatedExp }));
  };

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: Date.now().toString(), role: '', company: '', duration: '', description: '' }
      ]
    }));
  };

  const removeExperience = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter(item => item.id !== id)
    }));
  };

  const handleAIOptimize = async (text: string, section: string, updateCallback: (text: string) => void) => {
    if (!text.trim()) return;
    setLoadingSection(section);
    try {
      const optimized = await optimizeResumeSection(text, section);
      updateCallback(optimized);
    } catch (error) {
      alert("Failed to optimize. Please check your API key.");
    } finally {
      setLoadingSection(null);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-slate-200">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Resume Details</h2>
          <p className="text-slate-500">Keep your professional profile up to date.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Save size={18} />
          <span>Save Changes</span>
        </button>
      </div>

      {/* Personal Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Full Name</label>
          <input
            type="text"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={resumeData.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            placeholder="Jane Doe"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Email</label>
          <input
            type="email"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={resumeData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="jane@example.com"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Phone</label>
          <input
            type="tel"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={resumeData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            placeholder="(555) 123-4567"
          />
        </div>
      </div>

      {/* Summary */}
      <div className="space-y-2 relative">
        <div className="flex justify-between items-center">
          <label className="text-sm font-semibold text-slate-700">Professional Summary</label>
          <button 
            onClick={() => handleAIOptimize(resumeData.summary, "Professional Summary", (val) => handleInputChange('summary', val))}
            disabled={loadingSection === "Professional Summary" || !resumeData.summary}
            className="text-xs flex items-center gap-1 text-purple-600 font-medium hover:text-purple-700 disabled:opacity-50"
          >
            {loadingSection === "Professional Summary" ? <Loader2 className="animate-spin" size={14}/> : <Wand2 size={14} />}
            AI Enhance
          </button>
        </div>
        <textarea
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[120px]"
          value={resumeData.summary}
          onChange={(e) => handleInputChange('summary', e.target.value)}
          placeholder="Briefly describe your professional background..."
        />
      </div>

      {/* Experience */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Experience</h3>
          <button onClick={addExperience} className="flex items-center gap-1 text-sm text-blue-600 font-semibold hover:text-blue-700">
            <Plus size={16} /> Add Role
          </button>
        </div>
        
        {resumeData.experience.map((exp, index) => (
          <div key={exp.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-4 relative group">
            <button 
              onClick={() => removeExperience(exp.id)}
              className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={18} />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                className="w-full p-2 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:outline-none"
                value={exp.role}
                onChange={(e) => handleExperienceChange(exp.id, 'role', e.target.value)}
                placeholder="Job Title"
              />
              <input
                type="text"
                className="w-full p-2 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:outline-none"
                value={exp.company}
                onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                placeholder="Company Name"
              />
            </div>
            
            <div className="relative">
              <div className="flex justify-between mb-1">
                 <label className="text-xs font-semibold text-slate-500">Description / Bullets</label>
                 <button 
                    onClick={() => handleAIOptimize(exp.description, "Job Description", (val) => handleExperienceChange(exp.id, 'description', val))}
                    disabled={loadingSection === `exp-${exp.id}` || !exp.description}
                    className="text-xs flex items-center gap-1 text-purple-600 font-medium hover:text-purple-700 disabled:opacity-50"
                  >
                    {loadingSection === `Job Description` && exp.description === loadingSection ? <Loader2 className="animate-spin" size={14}/> : <Wand2 size={14} />}
                    AI Enhance
                  </button>
              </div>
              <textarea
                className="w-full p-2 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:outline-none min-h-[100px]"
                value={exp.description}
                onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                placeholder="- Achieved X by doing Y..."
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* Skills */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700">Skills (Comma separated)</label>
        <textarea
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          value={resumeData.skills.join(', ')}
          onChange={(e) => handleInputChange('skills', e.target.value.split(',').map(s => s.trim()))}
          placeholder="React, TypeScript, Project Management..."
        />
      </div>

    </div>
  );
};

export default ResumeForm;
