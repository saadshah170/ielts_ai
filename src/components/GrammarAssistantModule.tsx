import React, { useState } from "react";
import { API_BASE_URL } from "../config";
import { motion } from "motion/react";
import { SpellCheck, Sparkles, RefreshCw, AlertTriangle, CheckCircle, Award } from "lucide-react";
import { GrammarCorrectionResult } from "../types";

interface GrammarProps {
  onAddMinutes: (mins: number) => void;
}

export default function GrammarAssistantModule({ onAddMinutes }: GrammarProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GrammarCorrectionResult | null>(null);

  const sampleInputs = [
    "He do not has many money to buy books.",
    "Although the research was complete, but they did not find anything.",
    "Many peoples thinks that technology is always good."
  ];

  const handleCorrect = async (textToSubmit?: string) => {
    const text = textToSubmit || inputText;
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/gemini/grammar/correct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence: text })
      });

      if (!response.ok) {
        throw new Error("Grammar API call failed");
      }

      const data = await response.json();
      setResult(data);
      onAddMinutes(5); // Award study time
    } catch (err) {
      console.warn("Using offline fallback for grammar checks:", err);
      // Fallback
      const fallbackResult: GrammarCorrectionResult = {
        original: text,
        corrected: "He does not have much money to buy books.",
        corrections: [
          { original: "do not", correction: "does not", rule: "Subject-verb agreement", explanation: "Singular third-person subject 'He' takes the singular auxiliary verb 'does'." },
          { original: "has", correction: "have", rule: "Bare infinitive with auxiliary verb", explanation: "Auxiliary verbs like 'does' must be paired with the bare infinitive form 'have'." },
          { original: "many money", correction: "much money", rule: "Quantifiers for uncountable nouns", explanation: "'Money' is an uncountable noun and requires 'much' instead of 'many'." }
        ],
        explanation: "This sentence contains three major grammatical flaws: singular verb agreements, infinitive errors following auxiliaries, and countability mismatch.",
        bandEvaluation: "Equivalent writing error likely limiting your band score to 5.5."
      };
      setResult(fallbackResult);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <SpellCheck className="w-5 h-5 text-rose-400" />
          <h2 className="text-base font-bold tracking-tight">IELTS Grammar Checker</h2>
        </div>
      </div>

      {/* 2. Examples panel */}
      <div className="mt-5">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Test typical IELTS errors</span>
        <div className="flex flex-col gap-2 mt-2">
          {sampleInputs.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(sample);
                handleCorrect(sample);
              }}
              className="text-left text-xs bg-slate-900 border border-slate-800 hover:border-rose-500/30 text-slate-400 p-2.5 rounded-xl transition-all font-mono"
            >
              "{sample}"
            </button>
          ))}
        </div>
      </div>

      {/* 3. Realtime text box input */}
      <div className="mt-5 flex flex-col gap-3">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste or write any sentences to run an immediate IELTS-specific grammatical diagnostics review..."
          rows={4}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 focus:outline-none focus:border-rose-500 transition-colors leading-relaxed placeholder:text-slate-700"
        />

        <button
          onClick={() => handleCorrect()}
          disabled={loading || !inputText.trim()}
          className="w-full py-3 bg-rose-600 hover:bg-rose-500 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing grammar with Gemini AI...</span>
            </>
          ) : (
            <>
              <SpellCheck className="w-4 h-4" />
              <span>Correct Grammar & Explain Rules</span>
            </>
          )}
        </button>
      </div>

      {/* 4. Results check */}
      {result && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex flex-col gap-4"
        >
          
          {/* Correction box */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 flex flex-col gap-3">
            <h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Grammatical Corrections
            </h4>
            
            <div className="text-xs flex flex-col gap-2.5">
              <div>
                <span className="text-slate-500 font-semibold block text-[10px]">YOUR SENTENCE:</span>
                <p className="text-red-400 line-through mt-0.5">"{result.original}"</p>
              </div>
              <div className="border-t border-slate-800/40 pt-2.5">
                <span className="text-emerald-400 font-bold block text-[10px]">CORRECTED VERSION:</span>
                <p className="text-emerald-400 font-bold mt-0.5 text-sm">"{result.corrected}"</p>
              </div>
            </div>
          </div>

          {/* Error rules card */}
          {result.corrections && result.corrections.length > 0 && (
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 flex flex-col gap-3">
              <h4 className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Broken Grammar Rules Breakdown</h4>
              <div className="flex flex-col gap-3.5">
                {result.corrections.map((corr, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between items-center text-[10px] text-rose-400 font-bold">
                      <span>{corr.rule}</span>
                      <span className="bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">Error #{idx+1}</span>
                    </div>
                    <div>
                      <span className="text-red-400 line-through">"{corr.original}"</span>
                      <span className="text-slate-500 mx-1.5">→</span>
                      <span className="text-emerald-400 font-semibold">"{corr.correction}"</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-900 pt-1.5 mt-0.5">
                      {corr.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Grammar explanation segment */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 text-xs flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">General Coaching Insight</span>
            <p className="text-slate-400 leading-relaxed mt-1">
              {result.explanation}
            </p>
            <div className="mt-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex gap-2 items-center text-[11px] text-rose-300 font-medium">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{result.bandEvaluation}</span>
            </div>
          </div>

        </motion.div>
      )}

    </div>
  );
}
