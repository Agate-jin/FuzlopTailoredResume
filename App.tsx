
import React, { useState } from 'react';
import Header from './components/Header';
import ResumeUploader from './components/ResumeUploader';
import JobInput from './components/JobInput';
import TailoredResults from './components/TailoredResults';
import { JobProfile, TailoredResumeResult, ResumeScanResult } from './types';
import { tailorResume, scanOriginalResume } from './services/geminiService';

const App: React.FC = () => {
  const [resumeText, setResumeText] = useState('');
  const [job, setJob] = useState<JobProfile>({ title: '', description: '', company: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ResumeScanResult | null>(null);
  const [result, setResult] = useState<TailoredResumeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTabOverride, setActiveTabOverride] = useState<'resume' | 'cover' | 'strategy'>('resume');

  const handleScan = async () => {
    if (!resumeText.trim()) {
      setError("Please provide your resume first so we can scan it.");
      return;
    }
    setIsScanning(true);
    setError(null);
    try {
      const res = await scanOriginalResume(resumeText);
      setScanResult(res);
    } catch (err: any) {
      setError("Failed to scan resume. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleTailor = async (focusTab: 'resume' | 'cover' = 'resume') => {
    if (!resumeText.trim()) {
      setError("We need your current resume to start the optimization process.");
      return;
    }
    if (!job.title.trim()) {
      setError("Please enter the target job title so we can research the market.");
      return;
    }
    if (!job.description.trim()) {
      setError("Paste a job description so we can match your skills effectively.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setActiveTabOverride(focusTab);
    
    try {
      const result = await tailorResume(resumeText, job.description, job.title, job.company);
      setResult(result);
      setTimeout(() => {
        document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err: any) {
      console.error(err);
      setError("Our live connectors hit a snag. Please check your connection and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setScanResult(null);
    setJob({ title: '', description: '', company: '' });
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-blue-100 selection:text-blue-900">
      <Header />
      
      <main className="flex-grow max-w-5xl mx-auto w-full px-4 py-16 md:py-24">
        {/* Hero Section */}
        <div className="text-center mb-16 space-y-6 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-blue-600 text-xs font-bold uppercase tracking-widest mb-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            Live Market Research Enabled
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Unlock Your <span className="text-blue-600 relative inline-block">
              Dream Job
              <svg className="absolute -bottom-2 left-0 w-full" height="10" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-blue-200" />
              </svg>
            </span>
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
            Fuzlop uses advanced AI connectors to research your target company and rewrite your profile with a <span className="text-slate-900 font-bold underline decoration-blue-500/30">human touch</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12">
          {/* Main Input Card */}
          <section className="bg-white p-6 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 via-blue-600 to-indigo-500"></div>
            
            <div className="space-y-12">
              <div className="relative">
                <ResumeUploader value={resumeText} onValueChange={(val) => { setResumeText(val); if(scanResult) setScanResult(null); }} />
                
                {resumeText.length > 50 && !scanResult && !isScanning && (
                   <div className="absolute top-0 right-0 mt-[-10px]">
                      <button 
                        onClick={handleScan}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-xs font-black shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 animate-bounce hover:animate-none"
                      >
                        <i className="fas fa-microscope"></i>
                        Scan for Highlights
                      </button>
                   </div>
                )}
              </div>

              {isScanning && (
                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-4 animate-pulse">
                  <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <p className="text-sm font-bold text-slate-600">AI Resume Health Check in progress...</p>
                </div>
              )}

              {scanResult && (
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-[2rem] p-8 animate-in zoom-in-95 duration-500">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg">
                          <i className="fas fa-shield-halved"></i>
                       </div>
                       <div>
                          <h3 className="text-xl font-black text-slate-900 leading-tight">Resume Scan Highlights</h3>
                          <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{scanResult.suggestedTheme}</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <div className="text-3xl font-black text-indigo-600">{scanResult.score}%</div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Initial Score</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Core Improvements Needed</h4>
                      <ul className="space-y-3">
                        {scanResult.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm font-medium text-slate-700">
                            <i className="fas fa-circle-info mt-1 text-indigo-400"></i>
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Quick Wins</h4>
                      <div className="space-y-3">
                        {scanResult.quickWins.map((w, i) => (
                          <div key={i} className="bg-white border border-indigo-100 rounded-xl p-3 text-xs font-bold text-indigo-700 flex items-center gap-3">
                            <i className="fas fa-bolt"></i>
                            {w}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-indigo-100 flex items-center gap-4">
                    <i className="fas fa-check-double text-emerald-500"></i>
                    <p className="text-xs font-bold text-slate-500 uppercase">Ready to approve these enhancements? Proceed to job tailoring below.</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-center gap-4">
                <div className="h-px flex-grow bg-slate-100"></div>
                <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Job Discovery</div>
                <div className="h-px flex-grow bg-slate-100"></div>
              </div>
              
              <JobInput job={job} setJob={setJob} />

              {error && (
                <div className="p-5 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-4 text-red-600 text-sm font-semibold animate-in fade-in zoom-in-95">
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-triangle-exclamation text-red-500"></i>
                  </div>
                  {error}
                </div>
              )}

              <div className="pt-4 flex flex-col md:flex-row gap-5 items-stretch justify-center">
                <button
                  onClick={() => handleTailor('resume')}
                  disabled={isProcessing}
                  className={`relative overflow-hidden flex-grow md:flex-grow-0 md:w-80 px-8 py-5 rounded-2xl font-black text-white transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group ${
                    isProcessing ? 'bg-slate-400' : 'bg-slate-900 hover:bg-blue-600 shadow-blue-200'
                  }`}
                >
                  <div className="relative z-10 flex items-center justify-center gap-3">
                    {isProcessing ? (
                      <>
                        <i className="fas fa-circle-notch fa-spin"></i>
                        Crunching Data...
                      </>
                    ) : (
                      <>
                        <i className={`fas ${scanResult ? 'fa-check-circle' : 'fa-wand-magic-sparkles'}`}></i>
                        {scanResult ? 'Approve & Tailor Resume' : 'Generate Perfect Match'}
                      </>
                    )}
                  </div>
                </button>
                
                <button
                  onClick={() => handleTailor('cover')}
                  disabled={isProcessing}
                  className={`flex-grow md:flex-grow-0 md:w-72 px-8 py-5 rounded-2xl font-black text-slate-700 bg-white border-2 border-slate-100 transition-all transform hover:scale-[1.02] active:scale-95 hover:border-blue-400 hover:text-blue-600 shadow-sm ${
                    isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <i className="fas fa-pen-nib mr-2"></i>
                  Draft Cover Letter
                </button>

                {(result || scanResult) && (
                  <button 
                    onClick={reset}
                    className="px-6 py-5 rounded-2xl font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Result Section Anchor */}
          <div id="result-section" className="scroll-mt-32">
            {isProcessing && !result && (
              <div className="flex flex-col items-center justify-center py-32 space-y-8 animate-in fade-in duration-1000">
                <div className="relative">
                    <div className="w-24 h-24 border-[6px] border-blue-50 border-t-blue-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fas fa-robot text-blue-600 text-3xl animate-bounce"></i>
                    </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Tailoring your profile</h3>
                  <p className="text-slate-500 font-medium">Scanning live sources for company updates and role trends...</p>
                </div>
              </div>
            )}

            {result && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <TailoredResults result={result} jobTitle={job.title} initialTab={activeTabOverride} />
              </div>
            )}
          </div>
        </div>

        {/* Feature Grid */}
        {!result && !isProcessing && (
          <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-10">
             {[
               { icon: 'fa-globe', color: 'blue', title: 'Live Connectors', desc: 'Real-time search for company culture and recent news to make your cover letter pop.' },
               { icon: 'fa-user-pen', color: 'indigo', title: 'Human Voice', desc: 'Our AI is trained to remove robotic corporate-speak and use authentic, impactful language.' },
               { icon: 'fa-bolt', color: 'amber', title: '95+ Score Target', desc: 'Strategically optimized keywords and narrative structure to beat ATS filters every time.' }
             ].map((feat, i) => (
               <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
                  <div className={`w-14 h-14 bg-${feat.color}-50 text-${feat.color}-600 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform`}>
                      <i className={`fas ${feat.icon}`}></i>
                  </div>
                  <h4 className="font-extrabold text-slate-900 mb-3 text-lg">{feat.title}</h4>
                  <p className="text-slate-500 leading-relaxed font-medium text-sm">{feat.desc}</p>
               </div>
             ))}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-100 py-20 mt-32">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex flex-col items-center gap-4 mb-10">
            <div className="bg-slate-900 w-12 h-12 rounded-xl flex items-center justify-center shadow-xl">
              <i className="fas fa-feather-pointed text-white text-xl"></i>
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight">Fuzlop</span>
          </div>
          <p className="text-slate-500 max-w-sm mx-auto mb-10 font-medium">
            Helping ambitious professionals build profiles that get noticed by humans, not just algorithms.
          </p>
          <div className="flex justify-center gap-8 text-slate-400 mb-12">
            <a href="#" className="hover:text-blue-600 transition-colors"><i className="fab fa-twitter text-xl"></i></a>
            <a href="#" className="hover:text-blue-600 transition-colors"><i className="fab fa-linkedin text-xl"></i></a>
            <a href="#" className="hover:text-blue-600 transition-colors"><i className="fab fa-github text-xl"></i></a>
          </div>
          <p className="text-[10px] uppercase tracking-[0.3em] font-black text-slate-300">
            &copy; 2024 Fuzlop Tailored Resume • Designed for Excellence
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
