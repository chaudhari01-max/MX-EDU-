
import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, MessageCircle, Camera, Clock, Settings,
  Languages, Zap, CheckCircle2, ChevronRight, User, Plus,
  Trash2, Bell, Trophy, Star, Mic, Activity, Share2, 
  Play, Heart, AlertCircle, BarChart3, TrendingUp, HelpCircle, ShieldCheck,
  QrCode, FileText, ChevronDown, Sparkles, Key, ExternalLink,
  Table as TableIcon, BookMarked, Quote
} from 'lucide-react';
import { AppSection, Language, UserProfile, DoubtRecord, QuizItem, CommunityPost, Stock, InterviewState, TextbookMaterial } from './types';
import { 
  chatWithBuddy, generateQuizFromImage, getPodcastAudio, 
  getInterviewFeedback, getKnowledgeLink, getChapterMaterial, getBookMetadata 
} from './services/gemini';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppSection>('SCHOOL');
  const [lang, setLang] = useState<Language>('hinglish');
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Mahendra', standard: '8th Std', board: 'GSEB', targetExam: 'RBI Grade B',
    studyGoal: 'Future RBI Governor', weakSubjects: ['Maths', 'English'], strengths: ['History']
  });

  const [doubts, setDoubts] = useState<DoubtRecord[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([
    { id: '1', author: 'Aspirant_Jay', content: 'Today I linked GSEB History Chapter 4 with RBI Finance History. Super helpful!', likes: 24, tags: ['RBI', 'GSEB'], time: '2h ago' }
  ]);
  const [stocks, setStocks] = useState<Stock[]>([
    { symbol: 'RBI-B', name: 'RBI Mock Bond', price: 102.5, change: 1.2 },
    { symbol: 'GOLD', name: 'Digital Gold', price: 6240, change: -0.5 },
    { symbol: 'EDU-S', name: 'Education Sector Index', price: 450, change: 4.8 }
  ]);

  const [showBuddy, setShowBuddy] = useState(false);
  const [buddyMessages, setBuddyMessages] = useState<{ role: 'user' | 'bot', content: string }[]>([]);
  const [buddyInput, setBuddyInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [quiz, setQuiz] = useState<QuizItem[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [eyeStrainAlert, setEyeStrainAlert] = useState(false);
  const [interview, setInterview] = useState<InterviewState>({
    question: "What is the main role of the Reserve Bank of India in our economy?",
    answer: "", feedback: "", isSimulating: false
  });
  const [knowledgeLink, setKnowledgeLink] = useState('');

  // Textbook Feature States
  const [material, setMaterial] = useState<TextbookMaterial | null>(null);
  const [bookMeta, setBookMeta] = useState<{ semesters: string[], chapters: string[] } | null>(null);
  const [selectedSem, setSelectedSem] = useState('');
  const [lensMode, setLensMode] = useState<'QUIZ' | 'QR' | 'ANALYZE'>('ANALYZE');
  const [analysisView, setAnalysisView] = useState<'SUMMARY' | 'STORY' | 'TABLE'>('SUMMARY');

  // Key Status State
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    checkKeyStatus();
    const timer = setInterval(() => setEyeStrainAlert(true), 20 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const checkKeyStatus = async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const status = await window.aistudio.hasSelectedApiKey();
      setHasKey(status);
    } else {
      setHasKey(true);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => prev.map(s => ({
        ...s, price: Math.max(1, s.price + (Math.random() - 0.5) * 2), change: (Math.random() - 0.5) * 1.5
      })));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleBuddySend = async () => {
    if (!buddyInput.trim()) return;
    const msg = buddyInput;
    setBuddyInput('');
    setBuddyMessages(prev => [...prev, { role: 'user', content: msg }]);
    try {
      const reply = await chatWithBuddy(msg, lang, profile);
      setBuddyMessages(prev => [...prev, { role: 'bot', content: reply }]);
      setDoubts(prev => [{ id: Date.now().toString(), timestamp: new Date().toISOString(), question: msg, answer: reply, subject: profile.weakSubjects[0] }, ...prev]);
    } catch (e: any) {
      if (e.message?.includes('403')) setHasKey(false);
    }
  };

  const handleLensScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(',')[1];
        try {
          if (lensMode === 'QUIZ') {
            const res = await generateQuizFromImage(base64, lang);
            setQuiz(res);
            setShowQuiz(true);
          } else if (lensMode === 'QR') {
            const meta = await getBookMetadata(base64);
            setBookMeta(meta);
          } else {
            const mat = await getChapterMaterial(base64, lang);
            setMaterial(mat);
            setAnalysisView('SUMMARY');
          }
        } catch (err: any) {
          if (err.message?.includes('403')) handleSelectKey();
        }
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  if (hasKey === false) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center space-y-8">
        <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl">
          <Key size={48} />
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-black text-slate-900 leading-tight">Unlock Mahendra's Guru</h1>
          <p className="text-slate-500 font-medium">To access 3-Level Summaries and AI Analysis, select your study key.</p>
        </div>
        <button onClick={handleSelectKey} className="bg-blue-600 text-white px-10 py-5 rounded-[2rem] font-black shadow-xl">
          Select API Key
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pb-24 font-sans antialiased">
      {eyeStrainAlert && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 text-center animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-sm shadow-2xl space-y-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-600">
              <AlertCircle size={48} />
            </div>
            <h2 className="text-2xl font-black">20-20-20 Break!</h2>
            <p className="text-slate-500 font-medium">Mahendra, protect your eyes. Look at something far away for 20 seconds.</p>
            <button onClick={() => setEyeStrainAlert(false)} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black">Done!</button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1 className="font-black text-sm tracking-tight">{profile.name}'s World</h1>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{profile.standard} Aspirant</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSelectKey} className="p-2 bg-slate-100 rounded-xl text-slate-400 hover:text-blue-600">
            <Key size={18} />
          </button>
          <button onClick={() => setLang(l => l === 'hinglish' ? 'gu' : l === 'gu' ? 'en' : 'hinglish')} className="px-3 py-1.5 bg-slate-100 rounded-xl text-[10px] font-black uppercase flex items-center gap-2">
            <Languages size={14} /> {lang}
          </button>
        </div>
      </header>

      <main className="p-4 space-y-6 max-w-2xl mx-auto">
        {activeTab === 'SCHOOL' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="flex flex-col gap-4 mb-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-black flex items-center gap-2 text-blue-900"><Sparkles className="text-blue-600" /> Smart Lens v2</h2>
                  <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded-md uppercase tracking-widest">Advanced Analysis</span>
                </div>
                <div className="flex bg-slate-100 p-1.5 rounded-2xl overflow-x-auto gap-1">
                  {[
                    { id: 'ANALYZE', label: 'Full Analysis', icon: Sparkles },
                    { id: 'QR', label: 'Scan QR', icon: QrCode },
                    { id: 'QUIZ', label: 'Exam Quiz', icon: Trophy }
                  ].map(mode => (
                    <button 
                      key={mode.id}
                      onClick={() => setLensMode(mode.id as any)} 
                      className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${lensMode === mode.id ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
                    >
                      <mode.icon size={14} /> {mode.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="text-center py-8">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-[2.5rem] mx-auto flex items-center justify-center text-blue-600 mb-6 border-4 border-dashed border-blue-100">
                  {lensMode === 'ANALYZE' ? <Sparkles size={48} /> : lensMode === 'QR' ? <QrCode size={48} /> : <Camera size={48} />}
                </div>
                <p className="text-xs text-slate-500 mb-8 font-bold leading-relaxed px-6">
                  {lensMode === 'ANALYZE' ? 'Get a 3-Level Summary, Hinglish Story, and Auto-Table from any page.' : lensMode === 'QR' ? 'Scan Book QR to unlock chapters.' : 'Snap page to generate an exam-style revision quiz.'}
                </p>
                <label className="inline-flex items-center px-10 py-5 bg-blue-600 rounded-2xl text-white font-black cursor-pointer shadow-xl shadow-blue-100 active:scale-95 transition-all">
                  <Camera size={24} className="mr-2" />
                  <span>Start Capture</span>
                  <input type="file" accept="image/*" onChange={handleLensScan} className="hidden" />
                </label>
              </div>

              {isProcessing && <div className="absolute inset-0 bg-white/70 backdrop-blur-md flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-black text-blue-600 uppercase text-[10px] tracking-[0.2em]">Guru is analyzing page...</p>
              </div>}
            </div>

            {material && (
              <div className="space-y-6 animate-in slide-in-from-bottom-6 duration-500">
                <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-3xl font-black text-slate-900 leading-tight">{material.chapterTitle}</h2>
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-2">GSEB Grade 8 • Smart Path</p>
                    </div>
                    <button onClick={() => setMaterial(null)} className="p-3 bg-slate-50 rounded-2xl text-slate-400">✕</button>
                  </div>

                  {/* ANALYSIS MODE SELECTOR */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2 rounded-2xl">
                    <button onClick={() => setAnalysisView('SUMMARY')} className={`py-3 rounded-xl text-[10px] font-black uppercase flex flex-col items-center gap-1.5 transition-all ${analysisView === 'SUMMARY' ? 'bg-white shadow-md text-blue-600' : 'text-slate-400'}`}>
                      <FileText size={16} /> 3-Level AI
                    </button>
                    <button onClick={() => setAnalysisView('STORY')} className={`py-3 rounded-xl text-[10px] font-black uppercase flex flex-col items-center gap-1.5 transition-all ${analysisView === 'STORY' ? 'bg-white shadow-md text-blue-600' : 'text-slate-400'}`}>
                      <Quote size={16} /> Hinglish Story
                    </button>
                    <button onClick={() => setAnalysisView('TABLE')} className={`py-3 rounded-xl text-[10px] font-black uppercase flex flex-col items-center gap-1.5 transition-all ${analysisView === 'TABLE' ? 'bg-white shadow-md text-blue-600' : 'text-slate-400'}`}>
                      <TableIcon size={16} /> Auto-Table
                    </button>
                  </div>

                  {/* CONTENT VIEWER */}
                  <div className="space-y-8 animate-in fade-in duration-300">
                    {analysisView === 'SUMMARY' && (
                      <div className="space-y-8">
                        {/* 10 Points Summary */}
                        <div className="space-y-4">
                          <h4 className="font-black text-xs uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-blue-600" /> 10-Line Quick Prep
                          </h4>
                          <div className="grid grid-cols-1 gap-3">
                            {material.analysis.summary.points.map((p, i) => (
                              <div key={i} className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <span className="font-black text-blue-600 text-sm">{i+1}</span>
                                <p className="text-sm font-bold text-slate-700">{p}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Keywords & RBI Link */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-indigo-50 p-6 rounded-3xl space-y-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Exam Keywords</h4>
                            <div className="flex flex-wrap gap-2">
                              {material.analysis.summary.keywords.map(k => (
                                <span key={k} className="bg-white px-3 py-1.5 rounded-lg text-xs font-black text-indigo-700 shadow-sm">{k}</span>
                              ))}
                            </div>
                          </div>
                          <div className="bg-slate-900 p-6 rounded-3xl space-y-3 text-white overflow-hidden relative">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-400">RBI Aspirant Connection</h4>
                            <p className="text-xs font-bold leading-relaxed relative z-10">{material.analysis.summary.rbiConnection}</p>
                            <Sparkles className="absolute -bottom-2 -right-2 text-white/5" size={80} />
                          </div>
                        </div>
                      </div>
                    )}

                    {analysisView === 'STORY' && (
                      <div className="space-y-6">
                        <div className="bg-amber-50 rounded-[2.5rem] p-10 border border-amber-100 relative shadow-inner">
                          <Quote size={64} className="text-amber-200 absolute -top-4 -left-4" />
                          <h4 className="font-black text-lg text-amber-900 mb-6 flex items-center gap-2">
                            <BookMarked className="text-amber-600" /> Topic as a Hinglish Story
                          </h4>
                          <p className="text-base font-bold text-amber-800 leading-[1.8] italic font-serif">
                            {material.analysis.story}
                          </p>
                        </div>
                      </div>
                    )}

                    {analysisView === 'TABLE' && (
                      <div className="space-y-6">
                        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                          <div className="bg-slate-50 p-6 border-b border-slate-200">
                            <h4 className="font-black text-sm text-slate-800 uppercase tracking-widest">{material.analysis.table.title}</h4>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm font-bold">
                              <thead className="bg-slate-50 text-[10px] uppercase text-slate-400 tracking-widest">
                                <tr>
                                  {material.analysis.table.headers.map(h => (
                                    <th key={h} className="px-6 py-4">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {material.analysis.table.rows.map((row, i) => (
                                  <tr key={i} className="hover:bg-blue-50/30 transition-colors">
                                    {row.map((cell, j) => (
                                      <td key={j} className="px-6 py-4 text-slate-700">{cell}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-2xl text-blue-700">
                          <Zap size={18} className="fill-blue-700" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Auto-generated Revision Chart</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Q&A STAYS VISIBLE AT BOTTOM */}
                  <div className="pt-8 border-t border-slate-100 space-y-6">
                    <h3 className="font-black text-lg flex items-center gap-2"><Trophy className="text-yellow-500" /> Possible Exam Questions</h3>
                    {material.qaPairs.map((qa, i) => (
                      <div key={i} className="bg-white p-6 rounded-3xl border-2 border-slate-50 space-y-4 hover:border-blue-100 transition-colors">
                        <p className="font-black text-slate-800 text-sm leading-tight">Q: {qa.question}</p>
                        <div className="bg-blue-50/30 p-5 rounded-2xl border border-blue-50">
                          <p className="text-xs font-bold text-slate-600 leading-relaxed whitespace-pre-wrap">{qa.answer}</p>
                        </div>
                        <p className="text-[10px] font-black text-emerald-600 flex items-center gap-2 uppercase tracking-widest">
                          <Sparkles size={14} /> Tip: {qa.examTip}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* REST OF TABS STAYS UNCHANGED TO MAINTAIN PREVIOUS REQUESTS */}
        {activeTab === 'SIMULATOR' && (
          <div className="space-y-6">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-6">
                  <div className="bg-red-500 w-3 h-3 rounded-full animate-pulse"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Interview Simulator</span>
                </div>
                <h2 className="text-3xl font-black mb-6">RBI Prep Lab</h2>
                <div className="bg-white/10 rounded-2xl p-6 mb-8 border border-white/10">
                  <p className="text-blue-300 text-[10px] font-black uppercase mb-2">Question:</p>
                  <p className="text-base font-bold leading-relaxed italic">"{interview.question}"</p>
                </div>
                <textarea 
                  value={interview.answer}
                  onChange={e => setInterview(prev => ({ ...prev, answer: e.target.value }))}
                  placeholder="Draft your response..."
                  className="w-full bg-white/5 border border-white/20 rounded-2xl p-5 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none h-32 mb-4"
                />
                <button 
                  onClick={async () => {
                    setIsProcessing(true);
                    try {
                      const fb = await getInterviewFeedback(interview.question, interview.answer, lang);
                      setInterview(prev => ({ ...prev, feedback: fb }));
                    } catch (e) { setHasKey(false); }
                    setIsProcessing(false);
                  }}
                  className="w-full bg-blue-600 py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all"
                >
                  <Mic size={22} /> Analyze Answer
                </button>
                {interview.feedback && (
                  <div className="mt-8 p-6 bg-blue-600/20 rounded-2xl text-sm font-bold border border-blue-500/30 text-blue-100">
                    {interview.feedback}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'LAB' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black">Stock Lab</h2>
            <div className="grid grid-cols-1 gap-4">
              {stocks.map(s => (
                <div key={s.symbol} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black shadow-lg ${s.change >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}>{s.symbol[0]}</div>
                    <div>
                      <h4 className="font-black text-slate-800 text-sm">{s.name}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{s.symbol}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-lg">${s.price.toFixed(2)}</p>
                    <p className={`text-[10px] font-black ${s.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{s.change.toFixed(2)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Floating Buddy */}
      <div className="fixed bottom-24 right-4 z-50">
        <button onClick={() => setShowBuddy(!showBuddy)} className={`w-16 h-16 rounded-[2rem] shadow-2xl flex items-center justify-center text-white transition-all ${showBuddy ? 'bg-slate-900 rotate-90' : 'bg-blue-600 hover:scale-110'}`}>
          {showBuddy ? <ChevronRight size={32} /> : <MessageCircle size={32} />}
        </button>
        {showBuddy && (
          <div className="absolute bottom-20 right-0 w-[340px] max-h-[580px] bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
            <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Zap className="text-yellow-400 fill-yellow-400" size={20} />
                <h4 className="font-black text-sm">Study Guru AI</h4>
              </div>
              <button onClick={() => setShowBuddy(false)}>✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
              {buddyMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-5 rounded-[1.8rem] text-xs font-bold ${m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'}`}>{m.content}</div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-white border-t flex gap-3">
              <input value={buddyInput} onChange={e => setBuddyInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleBuddySend()} className="flex-1 bg-slate-100 border-0 rounded-2xl px-6 py-4 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ask in Hinglish..." />
              <button onClick={handleBuddySend} className="p-4 bg-blue-600 text-white rounded-2xl transition-transform active:scale-90"><ChevronRight size={24} /></button>
            </div>
          </div>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 px-4 py-4 flex justify-around items-center z-40 rounded-t-[2.5rem] shadow-2xl">
        {[
          { id: 'SCHOOL', icon: BookOpen, label: 'Learn' },
          { id: 'SIMULATOR', icon: Mic, label: 'Simulator' },
          { id: 'LAB', icon: BarChart3, label: 'Stock Lab' },
          { id: 'WALL', icon: Share2, label: 'Wall' },
          { id: 'DASH', icon: Activity, label: 'Parent' }
        ].map((item) => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id as AppSection)} 
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === item.id ? 'text-blue-600 scale-110' : 'text-slate-400 opacity-60'}`}
          >
            <item.icon size={22} strokeWidth={activeTab === item.id ? 3 : 2} />
            <span className="text-[8px] font-black uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
