import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom';
import { ResumeData } from './types';
import ResumeForm from './components/ResumeForm';
import JobAnalyzer from './components/JobAnalyzer';
import CoverLetterGenerator from './components/CoverLetterGenerator';
import { FileText, BarChart2, Mail, Layout, Menu, X } from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (val: boolean) => void }) => {
  const location = useLocation();
  
  const navItems = [
    { id: 'resume', label: 'Resume Builder', icon: FileText, path: '/' },
    { id: 'analyze', label: 'Job Analyzer', icon: BarChart2, path: '/analyze' },
    { id: 'cover-letter', label: 'Cover Letter', icon: Mail, path: '/cover-letter' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-slate-900 text-white z-30 transform transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
               <Layout className="text-white" size={18} />
             </div>
             <span className="font-bold text-lg tracking-tight">Smart Resume</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-slate-800">
          <div className="bg-slate-800 rounded-lg p-4">
             <p className="text-xs text-slate-400 mb-2">Powered by</p>
             <div className="flex items-center gap-2 text-sm font-semibold text-white">
               <span className="w-2 h-2 rounded-full bg-green-400"></span>
               Gemini 2.5 Flash
             </div>
          </div>
        </div>
      </aside>
    </>
  );
};

const App: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  // Centralized State for Resume Data
  const [resumeData, setResumeData] = useState<ResumeData>({
    fullName: '',
    email: '',
    phone: '',
    summary: '',
    experience: [],
    education: [],
    skills: []
  });

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
        
        <main className="flex-1 lg:ml-64 flex flex-col min-h-screen transition-all duration-200">
          {/* Header for Mobile */}
          <header className="lg:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Layout className="text-blue-600" size={20} /> Smart Resume
            </div>
            <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
              <Menu size={24} />
            </button>
          </header>

          <div className="p-4 md:p-8 max-w-7xl mx-auto w-full flex-1">
            <Routes>
              <Route path="/" element={<ResumeForm resumeData={resumeData} setResumeData={setResumeData} />} />
              <Route path="/analyze" element={<JobAnalyzer resumeData={resumeData} />} />
              <Route path="/cover-letter" element={<CoverLetterGenerator resumeData={resumeData} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

export default App;
