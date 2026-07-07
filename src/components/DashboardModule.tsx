import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  GraduationCap, BookOpen, PenTool, Mic, Headphones, 
  MessageSquare, Flame, Award, Clock, ArrowRight, X,
  TrendingUp, Compass, Sparkles, AlertCircle, ScanLine, SpellCheck, LibraryBig
} from "lucide-react";
import { UserProfile } from "../types";

interface DashboardProps {
  user: UserProfile;
  onNavigate: (moduleName: string) => void;
}

export default function DashboardModule({ user, onNavigate }: DashboardProps) {
  const [showGoalModal, setShowGoalModal] = React.useState(false);
  const [showRecommendationModal, setShowRecommendationModal] = React.useState(false);

  // Quick Actions List
  const modules = [
    { id: "reading", title: "Reading AI", desc: "Scan, summarize, practice MCQs", icon: <BookOpen className="w-5 h-5 text-indigo-400" />, bg: "from-indigo-500/10 to-indigo-500/5", border: "border-indigo-500/20 hover:border-indigo-500/50" },
    { id: "writing", title: "Writing AI", desc: "Task 1 & 2 detailed evaluations", icon: <PenTool className="w-5 h-5 text-purple-400" />, bg: "from-purple-500/10 to-purple-500/5", border: "border-purple-500/20 hover:border-purple-500/50" },
    { id: "speaking", title: "Speaking AI", desc: "Voice record pronunciation reviews", icon: <Mic className="w-5 h-5 text-emerald-400" />, bg: "from-emerald-500/10 to-emerald-500/5", border: "border-emerald-500/20 hover:border-emerald-500/50" },
    { id: "listening", title: "Listening", desc: "Audio transcript gap-fill tests", icon: <Headphones className="w-5 h-5 text-amber-400" />, bg: "from-amber-500/10 to-amber-500/5", border: "border-amber-500/20 hover:border-amber-500/50" },
    { id: "chat", title: "AI Tutor Chat", desc: "Interactive conversational practice", icon: <MessageSquare className="w-5 h-5 text-pink-400" />, bg: "from-pink-500/10 to-pink-500/5", border: "border-pink-500/20 hover:border-pink-500/50" },
    { id: "ocr", title: "OCR Scanner", desc: "Scan textbook content for translation", icon: <ScanLine className="w-5 h-5 text-teal-400" />, bg: "from-teal-500/10 to-teal-500/5", border: "border-teal-500/20 hover:border-teal-500/50" },
    { id: "grammar", title: "Grammar AI", desc: "Correction diffs & explanations", icon: <SpellCheck className="w-5 h-5 text-rose-400" />, bg: "from-rose-500/10 to-rose-500/5", border: "border-rose-500/20 hover:border-rose-500/50" },
    { id: "vocabulary", title: "Vocab Builder", desc: "Flashcards, Word of the Day, Quizzes", icon: <LibraryBig className="w-5 h-5 text-sky-400" />, bg: "from-sky-500/10 to-sky-500/5", border: "border-sky-500/20 hover:border-sky-500/50" },
  ];

  const calculatedProgressPercent = Math.min(100, Math.round((user.totalStudyMinutes / (user.studyGoalHours * 60)) * 100));

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-4 min-[360px]:px-5 py-5 sm:py-6 relative">
      
      {/* 1. Header with User Info, Streaks and Achievements */}
      <div className="flex flex-row items-center justify-between gap-2 pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <img 
            src={user.avatarUrl} 
            alt="Profile Avatar" 
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-indigo-500/40 object-cover flex-shrink-0"
          />
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs text-slate-400">Good day,</h3>
            <h2 className="text-sm sm:text-base font-bold tracking-tight text-white leading-tight truncate">{user.name}</h2>
          </div>
        </div>

        {/* Streaks & Target */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Flame streak */}
          <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-500 py-0.5 px-2 sm:py-1 sm:px-2.5 rounded-full text-[10px] sm:text-xs font-bold flex-shrink-0">
            <Flame className="w-3.5 h-3.5 fill-amber-500" />
            <span>{user.dailyStreak}d</span>
          </div>

          {/* Target Score indicator */}
          <div className="flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 py-0.5 px-2 sm:py-1 sm:px-2.5 rounded-full text-[10px] sm:text-xs font-bold flex-shrink-0">
            <Award className="w-3.5 h-3.5" />
            <span>Target: {user.targetBand.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* 2. Today's Learning Goal / Goal of the Day card */}
      <motion.button 
        onClick={() => setShowGoalModal(true)}
        whileHover={{ scale: 1.01, translateY: -1 }}
        whileTap={{ scale: 0.99 }}
        className="mt-4 sm:mt-5 bg-gradient-to-r from-indigo-900/40 to-slate-900 border border-indigo-500/20 rounded-2xl p-4 sm:p-5 relative overflow-hidden text-left w-full cursor-pointer focus:outline-none hover:border-indigo-500/40 transition-all shadow-md group shrink-0"
      >
        <div className="absolute top-[-20%] right-[-10%] w-[35%] h-[70%] bg-indigo-500/10 rounded-full blur-[40px]" />
        
        <div className="flex justify-between items-center gap-3 sm:gap-4">
          <div className="flex flex-col gap-1 z-10 flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-indigo-400 font-bold uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 flex-shrink-0" />
              <span>TODAY'S STUDY GOAL</span>
            </div>
            <h3 className="text-sm min-[340px]:text-base sm:text-lg font-bold text-white mt-1.5 flex items-center gap-2">
              <span className="truncate">{user.totalStudyMinutes} mins / {user.studyGoalHours * 60} mins</span>
              <ArrowRight className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 flex-shrink-0" />
            </h3>
            <p className="text-slate-400 text-[11px] sm:text-xs mt-1 leading-snug">
              {calculatedProgressPercent}% of daily goal. Tap to view details.
            </p>
          </div>

          {/* Circle indicator */}
          <div className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-900/60 border border-slate-800 z-10 font-mono text-[10px] sm:text-[11px] font-bold text-indigo-300 flex-shrink-0">
            {calculatedProgressPercent}%
            {/* SVG circle for progress border */}
            <svg viewBox="0 0 56 56" className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle 
                cx="28" cy="28" r="24" 
                stroke="rgba(99, 102, 241, 0.15)" strokeWidth="3" fill="transparent" 
              />
              <circle 
                cx="28" cy="28" r="24" 
                stroke="rgb(99, 102, 241)" strokeWidth="3.5" fill="transparent"
                strokeDasharray={2 * Math.PI * 24}
                strokeDashoffset={2 * Math.PI * 24 * (1 - calculatedProgressPercent / 100)} 
              />
            </svg>
          </div>
        </div>
      </motion.button>

      {/* 3. AI Recommendation module */}
      <motion.button 
        onClick={() => setShowRecommendationModal(true)}
        whileHover={{ scale: 1.01, translateY: -1 }}
        whileTap={{ scale: 0.99 }}
        className="mt-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 flex gap-3 sm:gap-4 items-start relative overflow-hidden text-left w-full cursor-pointer focus:outline-none hover:border-slate-700 transition-all shadow-md group shrink-0"
      >
        <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex-shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="flex flex-col gap-0.5 flex-grow min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[10px] sm:text-xs font-semibold text-emerald-400 uppercase tracking-widest font-mono">AI RECOMMENDED</h4>
            <span className="text-[9px] text-slate-500 bg-slate-800/45 px-1.5 py-0.5 rounded-full uppercase font-mono tracking-wide scale-90 origin-right flex-shrink-0">Personalized</span>
          </div>
          <h3 className="text-xs sm:text-sm font-bold text-white mt-1.5 flex items-center gap-1.5">
            <span className="truncate">Speaking & Grammar Warm-up</span>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-400 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 flex-shrink-0" />
          </h3>
          <p className="text-slate-400 text-[10px] sm:text-[11px] mt-1 leading-relaxed">
            Your grammar scores in Writing have improved, but speaking fluency can benefit from active practice. Tap to open recommendations!
          </p>
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-indigo-400 mt-3 transition-colors hover:text-indigo-300">
            Start Suggested Tasks <ArrowRight className="w-3 h-3 flex-shrink-0" />
          </div>
        </div>
      </motion.button>

      {/* 4. Active Modules Grid */}
      <div className="mt-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Master All Modules</h3>
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3 sm:gap-4">
          {modules.map((m) => (
            <motion.button
              key={m.id}
              onClick={() => onNavigate(m.id)}
              className={`flex flex-col items-start p-3 sm:p-3.5 rounded-2xl border text-left bg-gradient-to-b ${m.bg} ${m.border} transition-all cursor-pointer group active:scale-[0.98]`}
              whileHover={{ y: -3 }}
            >
              <div className="p-1.5 sm:p-2 bg-slate-900/60 rounded-xl border border-slate-800/80 mb-2 sm:mb-3 group-hover:scale-105 transition-transform flex-shrink-0">
                {m.icon}
              </div>
              <h4 className="text-xs font-bold text-white tracking-tight line-clamp-1">{m.title}</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal line-clamp-2 h-7 sm:h-8 overflow-hidden">{m.desc}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* 5. Recent Activity summary / Band Predictor */}
      <div className="mt-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
          <span className="text-xs font-bold text-slate-300">PREDICTED BAND STATS</span>
          <span className="flex items-center gap-1 text-[11px] text-indigo-400 font-bold">
            <TrendingUp className="w-3.5 h-3.5" /> Over time
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl py-2 px-1 min-w-0">
            <div className="text-[10px] sm:text-xs text-slate-500 truncate">Read</div>
            <div className="text-xs sm:text-sm font-bold text-indigo-400 mt-0.5">7.5</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl py-2 px-1 min-w-0">
            <div className="text-[10px] sm:text-xs text-slate-500 truncate">Write</div>
            <div className="text-xs sm:text-sm font-bold text-purple-400 mt-0.5">6.5</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl py-2 px-1 min-w-0">
            <div className="text-[10px] sm:text-xs text-slate-500 truncate">Speak</div>
            <div className="text-xs sm:text-sm font-bold text-emerald-400 mt-0.5">7.0</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl py-2 px-1 min-w-0">
            <div className="text-[10px] sm:text-xs text-slate-500 truncate">Listen</div>
            <div className="text-xs sm:text-sm font-bold text-amber-400 mt-0.5">8.0</div>
          </div>
        </div>
        <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 justify-center">
          <AlertCircle className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
          <span className="truncate">Complete more tasks to refresh prediction precision.</span>
        </div>
      </div>

      {/* Today's Study Goal Details Modal */}
      <AnimatePresence>
        {showGoalModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGoalModal(false)}
              className="absolute inset-0 bg-slate-950/80 cursor-pointer"
            />
            
            {/* Modal Body */}
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="bg-slate-900 border-t sm:border border-slate-800 rounded-t-[24px] sm:rounded-2xl w-full max-w-md p-5 sm:p-6 text-white relative z-10 flex flex-col gap-5 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-base text-white">Daily Study Goal Details</h3>
                </div>
                <button 
                  onClick={() => setShowGoalModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Summary Card */}
              <div className="bg-indigo-950/30 border border-indigo-500/20 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block">Progress Meter</span>
                  <h4 className="text-xl font-extrabold text-white mt-0.5">{calculatedProgressPercent}% Completed</h4>
                  <p className="text-slate-450 text-xs mt-1 leading-snug">
                    You have practiced {user.totalStudyMinutes} minutes of your {user.studyGoalHours * 60}-minute daily goal.
                  </p>
                </div>
                <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-slate-950 border border-slate-800 text-xs font-mono font-bold text-indigo-300 flex-shrink-0">
                  {calculatedProgressPercent}%
                  <svg viewBox="0 0 56 56" className="absolute inset-0 w-full h-full transform -rotate-90">
                    <circle cx="28" cy="28" r="24" stroke="rgba(99, 102, 241, 0.1)" strokeWidth="3.5" fill="transparent" />
                    <circle 
                      cx="28" cy="28" r="24" 
                      stroke="rgb(99, 102, 241)" strokeWidth="3.5" fill="transparent"
                      strokeDasharray={2 * Math.PI * 24}
                      strokeDashoffset={2 * Math.PI * 24 * (1 - calculatedProgressPercent / 100)} 
                    />
                  </svg>
                </div>
              </div>

              {/* Stat breakdown grid */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wide">Target</span>
                  <span className="text-xs sm:text-sm font-extrabold text-white block mt-1">{user.studyGoalHours * 60}m</span>
                </div>
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wide">Completed</span>
                  <span className="text-xs sm:text-sm font-extrabold text-indigo-400 block mt-1">{user.totalStudyMinutes}m</span>
                </div>
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wide">Remaining</span>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-400 block mt-1">{Math.max(0, (user.studyGoalHours * 60) - user.totalStudyMinutes)}m</span>
                </div>
              </div>

              {/* Smart feedback advice */}
              <div className="bg-slate-955 border border-slate-800/80 rounded-xl p-4 flex gap-3 items-start text-left">
                <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400 flex-shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-300">Target Band Prep Advice</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Study consistently by splitting your practice into 15-minute high-impact chunks. Completing active speaking tasks or writing exercises provides maximum benefit.
                  </p>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="flex flex-col gap-2 mt-2">
                <button 
                  onClick={() => {
                    setShowGoalModal(false);
                    onNavigate("speaking");
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Start Suggested Speaking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => {
                    setShowGoalModal(false);
                    onNavigate("reading");
                  }}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 active:scale-[0.99] text-slate-300 text-xs font-bold rounded-xl transition-all"
                >
                  Practice IELTS Reading MCQ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Recommendation Details Modal */}
      <AnimatePresence>
        {showRecommendationModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRecommendationModal(false)}
              className="absolute inset-0 bg-slate-950/80 cursor-pointer"
            />
            
            {/* Modal Body */}
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="bg-slate-900 border-t sm:border border-slate-800 rounded-t-[24px] sm:rounded-2xl w-full max-w-md p-5 sm:p-6 text-white relative z-10 flex flex-col gap-4 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-base text-white">AI Personal Prep Recommendations</h3>
                </div>
                <button 
                  onClick={() => setShowRecommendationModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs text-slate-400 leading-relaxed text-left">
                We analyzed your study progress. To hit your target band score of <strong className="text-indigo-400">{user.targetBand.toFixed(1)}</strong>, we recommend these warm-ups:
              </div>

              {/* Customized Recommendation board items */}
              <div className="flex flex-col gap-3">
                {/* Speaking Task */}
                <div className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl flex items-start gap-3">
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 flex-shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h4 className="text-xs font-bold text-white">Speaking Fluency Practice</h4>
                    <p className="text-[11px] text-slate-450 mt-0.5 leading-snug">
                      Active speaking is highly correlated with band score improvements. Try a simulated cue card voice test!
                    </p>
                    <button 
                      onClick={() => {
                        setShowRecommendationModal(false);
                        onNavigate("speaking");
                      }}
                      className="mt-2 text-[10px] font-bold text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      Open Speaking Module <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Grammar Checker Task */}
                <div className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl flex items-start gap-3">
                  <div className="p-2 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 flex-shrink-0">
                    <SpellCheck className="w-4 h-4" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h4 className="text-xs font-bold text-white">Grammar Corrections</h4>
                    <p className="text-[11px] text-slate-450 mt-0.5 leading-snug">
                      Run standard sentences or drafts through the Grammar AI to instantly see correction diffs & patterns.
                    </p>
                    <button 
                      onClick={() => {
                        setShowRecommendationModal(false);
                        onNavigate("grammar");
                      }}
                      className="mt-2 text-[10px] font-bold text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      Open Grammar AI <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Close Button footer */}
              <button 
                onClick={() => setShowRecommendationModal(false)}
                className="w-full mt-2 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all"
              >
                Close Recommendation Board
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
