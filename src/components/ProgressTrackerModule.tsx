import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, Award, Flame, Clock, CheckCircle2, Star, 
  HelpCircle, Compass, Sparkles, BookOpen, PenTool, Mic, Headphones, Calendar
} from "lucide-react";
import { UserProfile, HistoricalTest } from "../types";
import { auth } from "../lib/firebase";
import { getUserStudySessions } from "../lib/firebaseDb";

interface ProgressProps {
  user: UserProfile;
}

export default function ProgressTrackerModule({ user }: ProgressProps) {
  const [history, setHistory] = useState<HistoricalTest[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      if (user && user.id) {
        setLoadingHistory(true);
        try {
          const userIdToUse = auth.currentUser ? auth.currentUser.uid : user.id;
          const sessions = await getUserStudySessions(userIdToUse);
          setHistory(sessions);
        } catch (error) {
          console.error("Failed to load historical test sessions:", error);
        } finally {
          setLoadingHistory(false);
        }
      }
    }
    loadHistory();
  }, [user]);
  
  // List of standard achievements
  const achievements = [
    { id: "first_login", title: "Study Pioneer", desc: "Successfully completed your initial sign up", icon: <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> },
    { id: "onboarded", title: "Guided Path", desc: "Personalized your preparation settings", icon: <Compass className="w-4 h-4 text-indigo-400 fill-indigo-400" /> },
    { id: "streak_3", title: "Linguistic Fire", desc: "Sustained a consistent 3-day study streak", icon: <Flame className="w-4 h-4 text-orange-400 fill-orange-400" /> },
    { id: "9_essay", title: "Scholar Standard", desc: "Constructed or reviewed a Band 9.0 model essay", icon: <Sparkles className="w-4 h-4 text-purple-400 fill-purple-400" /> }
  ];

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold tracking-tight">Analytics & Achievements</h2>
        </div>
      </div>

      {/* 2. Mini Stats Board */}
      <div className="grid grid-cols-2 gap-3.5 mt-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-1 text-left">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-indigo-400" /> Study Minutes
          </span>
          <h3 className="text-xl font-black text-white mt-1">{user.totalStudyMinutes} mins</h3>
          <p className="text-[10px] text-slate-500">Cumulative logged hours</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-1 text-left">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-400" /> Daily Streak
          </span>
          <h3 className="text-xl font-black text-white mt-1">{user.dailyStreak} Days</h3>
          <p className="text-[10px] text-slate-500">Active preparation consistency</p>
        </div>
      </div>

      {/* 3. Skill Radar Progress Estimation */}
      <div className="mt-5 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1">
          <Award className="w-4 h-4 text-emerald-400" /> IELTS Skill Performance
        </h4>
        
        <div className="flex flex-col gap-3.5 mt-3">
          {/* Reading */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Reading</span>
              <span className="font-bold text-white">Band 7.5</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: "80%" }} />
            </div>
          </div>

          {/* Writing */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1"><PenTool className="w-3.5 h-3.5 text-purple-400" /> Writing</span>
              <span className="font-bold text-white">Band 6.5</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: "65%" }} />
            </div>
          </div>

          {/* Speaking */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1"><Mic className="w-3.5 h-3.5 text-emerald-400" /> Speaking</span>
              <span className="font-bold text-white">Band 7.0</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: "70%" }} />
            </div>
          </div>

          {/* Listening */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1"><Headphones className="w-3.5 h-3.5 text-amber-400" /> Listening</span>
              <span className="font-bold text-white">Band 8.0</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: "85%" }} />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Achievements section */}
      <div className="mt-5 flex flex-col gap-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Unlocked Badges</h4>
        <div className="flex flex-col gap-2.5">
          {achievements.map((ach) => {
            const isUnlocked = user.unlockedAchievements.includes(ach.id) || ach.id === "streak_3"; // unlocked logic
            return (
              <div 
                key={ach.id} 
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${isUnlocked ? "bg-slate-900 border-slate-800" : "bg-slate-950/40 border-slate-900/60 opacity-40"}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl border ${isUnlocked ? "bg-slate-950 border-slate-800" : "bg-slate-950 border-slate-950"}`}>
                    {ach.icon}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h5 className="text-xs font-bold text-white leading-none">{ach.title}</h5>
                    <p className="text-[10px] text-slate-500 leading-normal">{ach.desc}</p>
                  </div>
                </div>
                {isUnlocked && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Historical Practice Logs section */}
      <div className="mt-6 flex flex-col gap-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex justify-between items-center">
          <span>Practice Test History</span>
          <span className="text-[10px] text-slate-500 normal-case">Firestore DB Sync</span>
        </h4>

        {loadingHistory ? (
          <div className="py-6 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-900/60 text-center text-slate-500 text-xs">
            No completed practice test logs found. Take an AI practice session to populate this list!
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 max-h-[350px] overflow-y-auto pr-1">
            {history.map((sess) => {
              const iconMap = {
                reading: <BookOpen className="w-3.5 h-3.5 text-indigo-400" />,
                writing: <PenTool className="w-3.5 h-3.5 text-purple-400" />,
                speaking: <Mic className="w-3.5 h-3.5 text-emerald-400" />,
                listening: <Headphones className="w-3.5 h-3.5 text-amber-400" />,
                general: <Clock className="w-3.5 h-3.5 text-slate-400" />
              };

              return (
                <div 
                  key={sess.id}
                  className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex justify-between items-center gap-3 hover:border-slate-700/60 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-950 border border-slate-800 rounded-xl">
                      {iconMap[sess.module] || iconMap.general}
                    </div>
                    <div className="flex flex-col gap-0.5 text-left">
                      <h5 className="text-xs font-bold text-white tracking-tight line-clamp-1 capitalize">
                        {sess.module} AI: {sess.topicTitle}
                      </h5>
                      <span className="text-[9px] text-slate-500 flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        {new Date(sess.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end flex-shrink-0">
                    <span className="text-xs font-black text-indigo-400">Band {sess.bandScore.toFixed(1)}</span>
                    <span className="text-[8px] text-slate-500 uppercase font-mono font-bold">Graded</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
