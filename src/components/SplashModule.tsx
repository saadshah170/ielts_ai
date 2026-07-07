import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { GraduationCap, Sparkles } from "lucide-react";

interface SplashProps {
  onComplete: () => void;
}

export default function SplashModule({ onComplete }: SplashProps) {
  const [status, setStatus] = useState("Initializing database...");

  useEffect(() => {
    const timers = [
      { delay: 800, text: "Connecting to Firebase Auth..." },
      { delay: 1600, text: "Verifying secure Firestore security rules..." },
      { delay: 2400, text: "Connecting to Gemini AI Core..." },
      { delay: 3000, text: "Ready to start!" }
    ];

    const timeouts = timers.map(t => 
      setTimeout(() => setStatus(t.text), t.delay)
    );

    const finishTimeout = setTimeout(() => {
      onComplete();
    }, 3600);

    return () => {
      timeouts.forEach(clearTimeout);
      clearTimeout(finishTimeout);
    };
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[550px] h-full w-full bg-slate-900 text-white relative overflow-hidden select-none">
      {/* Background ambient glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/15 rounded-full blur-[100px]" />

      <div className="z-10 flex flex-col items-center">
        {/* Animated Outer Ring */}
        <motion.div 
          className="relative flex items-center justify-center w-28 h-28 rounded-3xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-xl shadow-indigo-500/20"
          initial={{ scale: 0.3, rotate: -45, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
        >
          <GraduationCap className="w-14 h-14" />
          
          <motion.div 
            className="absolute -top-1 -right-1 bg-amber-400 p-1.5 rounded-xl shadow-md text-slate-900"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          >
            <Sparkles className="w-4 h-4" />
          </motion.div>
        </motion.div>

        {/* Title */}
        <motion.h1 
          className="mt-6 text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300 font-sans"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          IELTS AI
        </motion.h1>
        
        <motion.p 
          className="text-indigo-400 font-medium text-xs tracking-widest uppercase mt-1 font-sans"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          Study Assistant
        </motion.p>

        {/* Loading Indicator */}
        <div className="mt-16 w-48">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 3.2, ease: "easeInOut" }}
            />
          </div>
          <motion.p 
            key={status}
            className="text-slate-400 text-[11px] mt-2.5 text-center font-mono"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
          >
            {status}
          </motion.p>
        </div>
      </div>

      {/* Brand footer */}
      <motion.div 
        className="absolute bottom-6 text-[10px] text-slate-500 font-sans"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1 }}
      >
        IELTS Prep System • Powered by Gemini AI
      </motion.div>
    </div>
  );
}
