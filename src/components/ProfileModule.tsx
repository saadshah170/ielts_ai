import React, { useState } from "react";
import { User, Award, Globe, Clock, CheckCircle, RefreshCw, UserCheck } from "lucide-react";
import { UserProfile } from "../types";

interface ProfileProps {
  user: UserProfile;
  onUpdate: (updated: UserProfile) => void;
}

export default function ProfileModule({ user, onUpdate }: ProfileProps) {
  const [name, setName] = useState(user.name);
  const [preferredLang, setPreferredLang] = useState(user.preferredLanguage || "Spanish");
  const [targetBand, setTargetBand] = useState(user.targetBand);
  const [studyHours, setStudyHours] = useState(user.studyGoalHours);
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...user,
      name,
      preferredLanguage: preferredLang,
      targetBand,
      studyGoalHours: studyHours
    };
    onUpdate(updated);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold tracking-tight">Edit Learner Profile</h2>
        </div>
      </div>

      {/* 2. Form */}
      <form onSubmit={handleSave} className="mt-5 flex flex-col gap-4 max-w-sm mx-auto w-full">
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs py-2 px-3 rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>Profile settings saved successfully!</span>
          </div>
        )}

        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-slate-400 text-xs font-semibold">Display Name</label>
          <div className="relative flex items-center">
            <User className="absolute left-3.5 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-300"
            />
          </div>
        </div>

        {/* Preferred Native Language translation */}
        <div className="flex flex-col gap-1.5">
          <label className="text-slate-400 text-xs font-semibold">Native Translation Language</label>
          <div className="relative flex items-center">
            <Globe className="absolute left-3.5 w-4 h-4 text-slate-500" />
            <select 
              value={preferredLang} 
              onChange={(e) => setPreferredLang(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-300"
            >
              <option value="Spanish">Spanish / Español</option>
              <option value="French">French / Français</option>
              <option value="Chinese">Chinese / 中文</option>
              <option value="Arabic">Arabic / العربية</option>
              <option value="Hindi">Hindi / हिन्दी</option>
              <option value="Vietnamese">Vietnamese / Tiếng Việt</option>
              <option value="Urdu">Urdu (اردو)</option>
            </select>
          </div>
        </div>

        {/* Target score */}
        <div className="flex flex-col gap-1.5 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex justify-between items-center">
            <label className="text-slate-400 text-xs font-semibold">Target IELTS Band</label>
            <span className="text-indigo-400 font-bold font-mono">{targetBand.toFixed(1)}</span>
          </div>
          <input 
            type="range" 
            min="4.5" 
            max="9.0" 
            step="0.5" 
            value={targetBand} 
            onChange={(e) => setTargetBand(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500 mt-2"
          />
        </div>

        {/* Daily Study target hours */}
        <div className="flex flex-col gap-1.5 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex justify-between items-center">
            <label className="text-slate-400 text-xs font-semibold">Daily Study Target</label>
            <span className="text-indigo-400 font-bold font-mono">{studyHours} hours</span>
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {[1, 2, 3, 4].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setStudyHours(h)}
                className={`py-2 px-1 rounded-lg border text-xs font-bold transition-all ${studyHours === h ? "bg-indigo-600/10 border-indigo-500 text-indigo-300" : "bg-slate-950 border-slate-850 text-slate-500 hover:border-slate-800"}`}
              >
                {h} Hrs
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/15"
        >
          <UserCheck className="w-4 h-4" /> Save Profile Details
        </button>
      </form>

    </div>
  );
}
