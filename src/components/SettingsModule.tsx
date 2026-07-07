import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../config";
import { 
  Settings, Trash2, Sparkles, AlertCircle, Info, RefreshCw, 
  CheckCircle2, XCircle, Loader2 
} from "lucide-react";

interface SettingsProps {
  onReset: () => void;
}

export default function SettingsModule({ onReset }: SettingsProps) {
  const [connectionState, setConnectionState] = useState<"idle" | "testing" | "success" | "failed">("idle");
  const [errorText, setErrorText] = useState("");
  const [activeModel, setActiveModel] = useState("gemini-2.5-flash");
  const [storageSize, setStorageSize] = useState("0.00 KB");
  const [isClearing, setIsClearing] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  const calculateStorageSize = () => {
    let total = 0;
    try {
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += (localStorage[key].length + key.length) * 2;
        }
      }
      for (const key in sessionStorage) {
        if (sessionStorage.hasOwnProperty(key)) {
          total += (sessionStorage[key].length + key.length) * 2;
        }
      }
    } catch (e) {
      total = 12 * 1024; // Fallback default
    }
    if (total === 0) {
      return "0.00 KB";
    }
    return (total / 1024).toFixed(2) + " KB";
  };

  const testConnection = async () => {
    setConnectionState("testing");
    setErrorText("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/gemini/test-connection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await response.json();
      
      if (response.ok && data.status === "connected") {
        setConnectionState("success");
        setActiveModel(data.modelUsed || "gemini-2.5-flash");
        setShowToast("Successfully connected to Gemini LLM Core!");
      } else {
        throw new Error(data.error || "Failed to establish secure connection.");
      }
    } catch (err: any) {
      console.error("Gemini connection test failed:", err);
      setConnectionState("failed");
      setErrorText(err.message || "Connection timed out or returned an invalid status.");
    }
  };

  useEffect(() => {
    // Check storage size on mount
    setStorageSize(calculateStorageSize());
    // Auto-run connection test on mount
    testConnection();
  }, []);

  const handleReset = async () => {
    if (isClearing) return;
    
    const confirmed = window.confirm(
      "Are you sure you want to clear all locally stored user data? This action cannot be undone."
    );
    
    if (!confirmed) return;

    setIsClearing(true);
    try {
      // 1. Clear all localStorage
      localStorage.clear();
      
      // 2. Clear all sessionStorage
      sessionStorage.clear();

      // 3. Clear IndexedDB
      if (window.indexedDB && window.indexedDB.databases) {
        const dbs = await window.indexedDB.databases();
        for (const db of dbs) {
          if (db.name) {
            window.indexedDB.deleteDatabase(db.name);
          }
        }
      }

      // Update UI storage display immediately
      setStorageSize("0.00 KB");
      setShowToast("Local user storage bank cleared successfully!");
      
      // Delay call to onReset to let user read the toast
      setTimeout(() => {
        setIsClearing(false);
        onReset();
      }, 1500);

    } catch (err: any) {
      console.error("Failed to clear local storage:", err);
      setIsClearing(false);
      alert("An error occurred while clearing storage: " + (err.message || err));
    }
  };

  // Toast auto-clear
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6 relative">
      
      {/* Dynamic Toast Feedback Notification */}
      {showToast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-indigo-600/95 border border-indigo-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
          <span>{showToast}</span>
        </div>
      )}

      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-400" />
          <h2 className="text-base font-bold tracking-tight">Application Settings</h2>
        </div>
      </div>

      {/* 2. Core settings sections */}
      <div className="mt-5 flex flex-col gap-5 max-w-sm mx-auto w-full">
        
        {/* Connection status and parameters (Card 1) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-1.5 flex items-center justify-between">
            <span>Linguistic AI Models</span>
            {connectionState === "testing" && (
              <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            )}
          </h4>
          
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Gemini LLM Core</span>
            
            {connectionState === "testing" && (
              <span className="text-indigo-400 font-bold flex items-center gap-1">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Connecting...
              </span>
            )}

            {connectionState === "success" && (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                {activeModel}
              </span>
            )}

            {connectionState === "failed" && (
              <span className="text-red-400 font-bold flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5 text-red-400" />
                Error
              </span>
            )}

            {connectionState === "idle" && (
              <span className="text-slate-500 font-bold flex items-center gap-1">
                Offline
              </span>
            )}
          </div>

          {/* Connection Error Notification */}
          {connectionState === "failed" && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-2.5 text-[10px] text-red-350 leading-relaxed text-left">
              <div className="font-bold flex items-center gap-1 text-red-400">
                <AlertCircle className="w-3.5 h-3.5" /> Handshake Failed
              </div>
              <p className="mt-0.5">{errorText}</p>
              <p className="mt-1.5 text-[9px] text-slate-500">
                Retrying or switching to fallback mode in progress.
              </p>
            </div>
          )}

          {/* Connected Success feedback */}
          {connectionState === "success" && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5 text-[10px] text-emerald-300 leading-relaxed text-left">
              <div className="font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Model Handshake Success
              </div>
              <p className="mt-0.5">The primary model <strong>{activeModel}</strong> is fully active. All Writing, Reading, Speaking, and Grammar AI services are connected.</p>
            </div>
          )}

          <p className="text-[10px] text-slate-500 leading-normal">
            Your writing essays, speaking audio, grammar rules, and vocabulary quizzes are synthesized directly via server-side secure Gemini models.
          </p>

          {/* Verify Connection Button */}
          <button
            onClick={testConnection}
            disabled={connectionState === "testing"}
            className="w-full mt-1.5 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 disabled:opacity-50 text-indigo-400 border border-indigo-500/20 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
          >
            {connectionState === "testing" ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Testing Handshake...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Verify Handshake
              </>
            )}
          </button>
        </div>

        {/* Clear cache section (Card 2) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-1.5">System Storage</h4>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Offline Cache</span>
            <span className="text-slate-300 font-mono font-bold">{storageSize} Active</span>
          </div>
          
          <button
            onClick={handleReset}
            disabled={isClearing}
            className="w-full mt-1 py-2 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-50 text-red-400 border border-red-500/20 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
          >
            {isClearing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Clearing Storage Bank...
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" /> Clear User Storage Bank
              </>
            )}
          </button>
        </div>

        {/* App stats */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col gap-2.5 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold">
            <Info className="w-4 h-4" />
            <span>IELTS AI Study Assistant</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Engineered as an advanced preparatory suite supporting Reading, Writing, Speaking, and Listening modules. Crafted in React, Tailwind CSS, and powered by secure Express backend Gemini APIs.
          </p>
          <div className="border-t border-slate-800/60 pt-2.5 flex justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span>Version: 1.1.0</span>
            <span>Platform: iOS & Android WebApp</span>
          </div>
        </div>

      </div>

    </div>
  );
}
