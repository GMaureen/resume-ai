import React, { useState } from 'react';
import { ResumeData, JobAnalysisResult, AppStatus } from '../types';
import { analyzeJobFit } from '../services/geminiService';
import RadialScore from './RadialScore';
import { Briefcase, AlertCircle, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';

interface JobAnalyzerProps {
  resumeData: ResumeData;
}

const JobAnalyzer: React.FC<JobAnalyzerProps> = ({ resumeData }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<JobAnalysisResult | null>(null);

  const getResumeText = (data: ResumeData): string => {
    // Convert structured data to simple text for the LLM
    return `
      Name: ${data.fullName}
      Summary: ${data.summary}
      Skills: ${data.skills.join(', ')}
      Experience:
      ${data.experience.map(e => `${e.role} at ${e.company}: ${e.description}`).join('\n')}
    `;
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) return;
    
    setStatus(AppStatus.LOADING);
    try {
      const resumeText = getResumeText(resumeData);
      const analysis = await analyzeJobFit(resumeText, jobDescription);
      setResult(analysis);
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* Left Input Column */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1">
          <div className="flex items-center gap-2 mb-4 text-slate-800">
            <Briefcase className="text-blue-600" />
            <h2 className="text-xl font-bold">Job Description</h2>
          </div>
          <textarea
            className="w-full h-[calc(100vh-300px)] min-h-[300px] p-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          ></textarea>
          <button
            onClick={handleAnalyze}
            disabled={status === AppStatus.LOADING || !jobDescription.trim()}
            className="w-full mt-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
          >
            {status === AppStatus.LOADING ? (
              <>
                <Loader2 className="animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                Analyze Match <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Result Column */}
      <div className="lg:col-span-7 space-y-6">
        {status === AppStatus.IDLE && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <Briefcase size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">Paste a job description to see how you match.</p>
          </div>
        )}

        {status === AppStatus.ERROR && (
           <div className="p-6 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-center gap-3">
             <AlertCircle />
             <p>Something went wrong. Please check your API key and try again.</p>
           </div>
        )}

        {status === AppStatus.SUCCESS && result && (
          <>
            {/* Score Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Match Analysis</h3>
                <p className="text-slate-600 text-sm mb-4">{result.roleSummary}</p>
                <div className="flex flex-wrap gap-2">
                   {result.matchScore >= 80 ? (
                     <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Excellent Match</span>
                   ) : result.matchScore >= 50 ? (
                     <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">Potential Match</span>
                   ) : (
                     <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">Low Match</span>
                   )}
                </div>
              </div>
              <div className="-mt-8 md:mt-0">
                <RadialScore score={result.matchScore} />
              </div>
            </div>

            {/* Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <AlertCircle size={18} className="text-orange-500" /> Missing Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missingKeywords.length > 0 ? (
                    result.missingKeywords.map((kw, i) => (
                      <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium border border-slate-200">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No major keywords missing!</p>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <CheckCircle size={18} className="text-blue-500" /> Recommendations
                </h3>
                <ul className="space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm text-slate-600 flex gap-2 items-start">
                      <span className="block w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-400 flex-shrink-0"></span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default JobAnalyzer;
