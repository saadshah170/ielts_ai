import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GraduationCap, ArrowRight, Check, Target, BookOpen, Volume2, Mic, Camera } from "lucide-react";
import { UserProfile } from "../types";

interface OnboardingProps {
  user: UserProfile;
  onComplete: (updatedUser: UserProfile) => void;
}

const steps = [
  {
    title: "All-in-One IELTS AI Tutor",
    description: "Master all four IELTS modules: Reading, Writing, Speaking, and Listening. Get personalized tutoring driven by Gemini AI.",
    icon: <GraduationCap className="w-12 h-12 text-indigo-400" />,
    bg: "from-indigo-950/40 to-slate-900"
  },
  {
    title: "Speaking & Audio Engine",
    description: "Simulate speaking tasks, record speech directly, and receive deep pronunciation reviews, grammar feedback, and Band score evaluations.",
    icon: <Volume2 className="w-12 h-12 text-emerald-400" />,
    bg: "from-emerald-950/40 to-slate-900"
  },
  {
    title: "Writing Evaluation",
    description: "Draft Task 1 reports and Task 2 essays. Receive exact band criteria reports, spelling and grammar diffs, and superior vocabulary suggestions.",
    icon: <BookOpen className="w-12 h-12 text-amber-400" />,
    bg: "from-amber-950/40 to-slate-900"
  }
];

export default function OnboardingModule({ user, onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetBand, setTargetBand] = useState(7.5);
  const [studyHours, setStudyHours] = useState(2);
  const [micPermission, setMicPermission] = useState<boolean | null>(null);
  const [camPermission, setCamPermission] = useState<boolean | null>(null);

  const requestMic = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermission(true);
    } catch {
      setMicPermission(false);
    }
  };

  const requestCam = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setCamPermission(true);
    } catch {
      setCamPermission(false);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Transition to final onboarding preferences setup
      setCurrentStep(steps.length);
    }
  };

  const handleFinish = () => {
    const updated: UserProfile = {
      ...user,
      targetBand: targetBand,
      studyGoalHours: studyHours,
      unlockedAchievements: [...user.unlockedAchievements, "onboarded"]
    };
    onComplete(updated);
  };

  if (currentStep < steps.length) {
    const step = steps[currentStep];
    return (
      <div className={`flex flex-col min-h-[550px] h-full w-full bg-slate-900 bg-gradient-to-b ${step.bg} text-white font-sans px-6 py-8 justify-between relative overflow-y-auto`}>
        {/* Progress dots at top */}
        <div className="flex gap-1.5 justify-center mt-2">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-350 ${i === currentStep ? "w-6 bg-indigo-500" : "w-1.5 bg-slate-700"}`}
            />
          ))}
          <div className="h-1 w-1.5 rounded-full bg-slate-700" /> {/* Dot representing preferences stage */}
        </div>

        {/* Dynamic Slide Content */}
        <div className="flex flex-col items-center text-center my-auto z-10">
          <motion.div 
            key={currentStep}
            className="p-6 bg-slate-800/80 border border-slate-700/50 rounded-3xl shadow-xl shadow-slate-950/20 mb-8"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 15 }}
          >
            {step.icon}
          </motion.div>

          <motion.h3 
            key={`title-${currentStep}`}
            className="text-2xl font-bold tracking-tight px-4"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            {step.title}
          </motion.h3>

          <motion.p 
            key={`desc-${currentStep}`}
            className="text-slate-400 text-xs px-5 mt-3.5 leading-relaxed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            {step.description}
          </motion.p>
        </div>

        {/* Navigation Button */}
        <div className="z-10 pb-4">
          <button 
            onClick={handleNext}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-2xl text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 active:scale-[0.98]"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Preferences, target bands, permissions slide
  return (
    <div className="flex flex-col min-h-[550px] h-full w-full bg-slate-900 text-white font-sans px-6 py-8 justify-between overflow-y-auto">
      <div className="flex flex-col gap-5 my-auto z-10 w-full max-w-sm mx-auto">
        <div className="text-center">
          <div className="inline-flex p-3 bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-2xl mb-3.5 shadow-md shadow-indigo-500/10">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">Personalize Your Study</h3>
          <p className="text-slate-400 text-xs mt-1">Configure your target IELTS Band and daily goal</p>
        </div>

        {/* Target Band Picker */}
        <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-2.5">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-xs font-semibold">Target IELTS Band</span>
            <span className="text-indigo-400 text-lg font-bold">{targetBand.toFixed(1)}</span>
          </div>
          <input 
            type="range" 
            min="4.5" 
            max="9.0" 
            step="0.5" 
            value={targetBand} 
            onChange={(e) => setTargetBand(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-0.5">
            <span>Band 4.5</span>
            <span>Band 7.0</span>
            <span>Band 9.0 (Expert)</span>
          </div>
        </div>

        {/* Daily Goal hours */}
        <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-2.5">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-xs font-semibold">Daily Goal Hours</span>
            <span className="text-indigo-400 text-sm font-bold">{studyHours} {studyHours === 1 ? "Hour" : "Hours"}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setStudyHours(h)}
                className={`py-2 px-1.5 rounded-xl border text-xs font-semibold transition-colors ${studyHours === h ? "bg-indigo-600/20 border-indigo-500 text-indigo-300" : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"}`}
              >
                {h} Hr{h > 1 ? "s" : ""}
              </button>
            ))}
          </div>
        </div>

        {/* Permissions setup */}
        <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4 flex flex-col gap-3">
          <span className="text-slate-400 text-xs font-semibold">App Permissions (Highly Recommended)</span>
          
          {/* Mic */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
                <Mic className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-200">Microphone</span>
                <span className="text-[10px] text-slate-500">Required for Speaking Module</span>
              </div>
            </div>
            <button
              type="button"
              onClick={requestMic}
              disabled={micPermission === true}
              className={`py-1.5 px-3 rounded-lg text-[10px] font-bold border transition-colors flex items-center gap-1 ${micPermission === true ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : "bg-slate-700 border-slate-600 hover:bg-slate-600 text-white"}`}
            >
              {micPermission === true ? <Check className="w-3 h-3" /> : null}
              {micPermission === true ? "Allowed" : "Grant"}
            </button>
          </div>

          {/* Camera */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
                <Camera className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-200">Camera Access</span>
                <span className="text-[10px] text-slate-500">Required for OCR Scanner</span>
              </div>
            </div>
            <button
              type="button"
              onClick={requestCam}
              disabled={camPermission === true}
              className={`py-1.5 px-3 rounded-lg text-[10px] font-bold border transition-colors flex items-center gap-1 ${camPermission === true ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : "bg-slate-700 border-slate-600 hover:bg-slate-600 text-white"}`}
            >
              {camPermission === true ? <Check className="w-3 h-3" /> : null}
              {camPermission === true ? "Allowed" : "Grant"}
            </button>
          </div>
        </div>
      </div>

      <div className="pt-6 pb-2">
        <button 
          onClick={handleFinish}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-2xl text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 active:scale-[0.98]"
        >
          Enter Dashboard
          <Check className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
