import React, { useState } from 'react';
import { ResumeData, AppStatus } from '../types';
import { generateCoverLetter } from '../services/geminiService';
import { PenTool, Copy, Check, Loader2, Sparkles } from 'lucide-react';

interface CoverLetterGeneratorProps {
  resumeData: ResumeData;
}

const CoverLetterGenerator: React.FC<CoverLetterGeneratorProps> = ({ resumeData }) => {
  const [jobDesc, setJobDesc] = useState('');
  const [letter, setLetter] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [copied, setCopied] = useState(false);

  const getResumeText = (data: ResumeData): string => {
    return `Name: ${data.fullName}\nSummary: ${data.summary}\nSkills: ${data.skills.join(', ')}\nExperience:\n${data.experience.map(e => `${e.role} at ${e.company}: ${e.description}`).join('\n')}`;
  };

  const handleGenerate = async () => {
    if (!jobDesc.trim()) return;
    setStatus(AppStatus.LOADING);
    setLetter('');
    try {
      const generatedText = await generateCoverLetter(getResumeText(resumeData), jobDesc);
      setLetter(generatedText);
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setStatus(AppStatus.ERROR);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
      {/* Input Side */}
      <div className="flex flex-col gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col">
          <div className="flex items-center gap-2 mb-4 text-slate-800">
            <PenTool className="text-purple-600" />
            <h2 className="text-xl font-bold">Job Description</h2>
          </div>
          <p className="text-sm text-slate-500 mb-4">
            Paste the job description below. We'll use your current resume profile to craft a tailored letter.
          </p>
          <textarea
            className="flex-1 w-full p-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none mb-4"
            placeholder="Paste job details..."
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
          ></textarea>
          <button
            onClick={handleGenerate}
            disabled={status === AppStatus.LOADING || !jobDesc.trim()}
            className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
          >
            {status === AppStatus.LOADING ? (
              <><Loader2 className="animate-spin" /> Writing...</>
            ) : (
              <><Sparkles size={18} /> Generate Cover Letter</>
            )}
          </button>
        </div>
      </div>

      {/* Output Side */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 overflow-y-auto relative">
        {!letter ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <Sparkles size={48} className="mb-4 opacity-50" />
            <p className="text-lg text-center">Your AI-generated cover letter will appear here.</p>
          </div>
        ) : (
          <div className="animate-fadeIn">
             <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <h3 className="font-bold text-slate-800">Generated Draft</h3>
                <button 
                  onClick={copyToClipboard}
                  className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md transition-colors"
                >
                  {copied ? <Check size={16} className="text-green-600"/> : <Copy size={16}/>}
                  {copied ? "Copied" : "Copy Text"}
                </button>
             </div>
             <div className="prose prose-slate max-w-none whitespace-pre-line text-slate-700 leading-relaxed">
               {letter}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoverLetterGenerator;
