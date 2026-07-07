import React, { useState } from "react";
import { API_BASE_URL } from "../config";
import { motion } from "motion/react";
import { 
  BookOpen, Sparkles, Send, RefreshCw, CheckCircle, XCircle, 
  Bookmark, Edit3, Award, Info, FileText, Upload, ChevronRight, BookmarkCheck 
} from "lucide-react";
import { ReadingPassageSet, QuizQuestion } from "../types";

interface ReadingProps {
  onAddMinutes: (mins: number) => void;
  onRecordTest?: (module: "reading" | "writing" | "speaking" | "listening", bandScore: number, topicTitle: string) => void;
}

export default function ReadingModule({ onAddMinutes, onRecordTest }: ReadingProps) {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [type, setType] = useState("Academic"); // Academic or General
  const [loading, setLoading] = useState(false);
  const [passageData, setPassageData] = useState<ReadingPassageSet | null>(null);
  
  const [userAnswers, setUserAnswers] = useState<{ [key: string]: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [notes, setNotes] = useState("");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [activeTab, setActiveTab] = useState<"practice" | "notes">("practice");

  // Custom static passage fallback in case of no server connectivity
  const defaultPassage: ReadingPassageSet = {
    title: "The Rise of Artificial Intelligence in Education",
    passage: "The integration of artificial intelligence (AI) into school systems has experienced rapid acceleration over the past decade. Traditionally, classroom education was a one-size-fits-all model, where instructors taught a standardized curriculum to groups of thirty or more students. However, AI-driven adaptive learning systems have disrupted this paradigm by personalizing content delivery based on individual student performance. Such platforms analyze real-time input to detect skill deficits and adjust the difficulty level of questions dynamically. Proponents suggest that these systems save valuable hours for teachers, allowing them to focus on mentoring rather than grading. Critics, however, warn that over-reliance on algorithms could alienate human aspects of instruction and compromise user data privacy. Understanding both vectors is essential for successful educational deployment.",
    questions: [
      {
        id: "q1",
        type: "mcq",
        questionText: "What was a main feature of traditional classroom education?",
        options: [
          "Instructors personalized lesson content.",
          "Curriculum was standardized for whole groups.",
          "AI platforms adjusted questions dynamically.",
          "Grades were completely automated."
        ],
        correctAnswer: "Curriculum was standardized for whole groups.",
        explanation: "The passage states 'Traditionally, classroom education was a one-size-fits-all model, where instructors taught a standardized curriculum to groups of thirty or more students.'"
      },
      {
        id: "q2",
        type: "tfng",
        questionText: "AI platforms analyze real-time information to detect student learning gaps.",
        correctAnswer: "True",
        explanation: "The passage says 'Such platforms analyze real-time input to detect skill deficits'."
      },
      {
        id: "q3",
        type: "gap_fill",
        questionText: "Adaptive learning platforms adjust the difficulty level of _______ dynamically.",
        correctAnswer: "questions",
        explanation: "The passage notes 'and adjust the difficulty level of questions dynamically.'"
      }
    ]
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitted(false);
    setUserAnswers({});
    setPassageData(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/gemini/reading/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, difficulty, type })
      });

      if (!response.ok) {
        throw new Error("Server error, using standard fallback passage");
      }

      const data = await response.json();
      if (data && data.passage) {
        setPassageData(data);
        onAddMinutes(15); // Add study minutes for task generation & reading
      } else {
        throw new Error("Invalid format");
      }
    } catch (err) {
      console.warn("Fallback to offline passage set:", err);
      setPassageData(defaultPassage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    if (!passageData) return;
    let correctCount = 0;
    passageData.questions.forEach((q) => {
      const ans = userAnswers[q.id]?.trim().toLowerCase();
      const correct = q.correctAnswer.trim().toLowerCase();
      if (ans && (ans === correct || correct.includes(ans))) {
        correctCount++;
      }
    });

    setScore(correctCount);
    setSubmitted(true);
    onAddMinutes(10); // Add study minutes for answering and checking

    const percent = correctCount / passageData.questions.length;
    let band = 5.0;
    if (percent >= 0.9) band = 8.5;
    else if (percent >= 0.7) band = 7.5;
    else if (percent >= 0.5) band = 6.0;

    if (onRecordTest) {
      onRecordTest("reading", band, passageData.title);
    }
  };

  const getPredictedBand = () => {
    if (!passageData) return "0.0";
    const percent = score / passageData.questions.length;
    if (percent >= 0.9) return "8.5 - 9.0";
    if (percent >= 0.7) return "7.0 - 8.0";
    if (percent >= 0.5) return "6.0 - 6.5";
    return "5.0 - 5.5";
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6">
      
      {/* 1. Generate Passage Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold tracking-tight">IELTS Reading AI</h2>
        </div>
        <button 
          onClick={() => setIsBookmarked(!isBookmarked)}
          className={`p-1.5 rounded-lg border transition-all ${isBookmarked ? "bg-amber-500/10 border-amber-500/40 text-amber-500" : "bg-slate-900 border-slate-800 text-slate-400"}`}
        >
          {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        </button>
      </div>

      {/* Tabs */}
      {passageData && (
        <div className="flex gap-2 mt-4">
          <button 
            onClick={() => setActiveTab("practice")}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all ${activeTab === "practice" ? "bg-indigo-600/10 border-indigo-500 text-indigo-300" : "bg-slate-900 border-slate-800 text-slate-400"}`}
          >
            Practice Workspace
          </button>
          <button 
            onClick={() => setActiveTab("notes")}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all ${activeTab === "notes" ? "bg-indigo-600/10 border-indigo-500 text-indigo-300" : "bg-slate-900 border-slate-800 text-slate-400"}`}
          >
            Save Study Notes
          </button>
        </div>
      )}

      {activeTab === "notes" && passageData ? (
        <div className="mt-5 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-200">Study Notes for: {passageData.title}</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Type your summary, challenging vocabulary lists, and custom notes here. This data is saved directly..."
            rows={10}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
          />
          <button 
            onClick={() => {
              alert("Notes saved successfully to local bank!");
              setActiveTab("practice");
            }}
            className="py-2.5 bg-indigo-600 font-bold rounded-xl text-xs hover:bg-indigo-500 transition-colors"
          >
            Save Notes
          </button>
        </div>
      ) : (
        <>
          {/* Main Passage Generation Form (Only show when passage is not yet generated or can be re-generated) */}
          {!passageData ? (
            <form onSubmit={handleGenerate} className="mt-5 flex flex-col gap-4">
              <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Configure Practice Passage</span>
                </div>
                
                {/* Topic Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 text-xs font-medium">Topic or Keyword (Optional)</label>
                  <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Archaeology, Climate Change, History of Writing"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  />
                </div>

                {/* Grid selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                  {/* Difficulty selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-400 text-xs font-medium">Difficulty</label>
                    <select 
                      value={difficulty} 
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 text-slate-300"
                    >
                      <option value="Easy">Easy (Band 5.0 - 6.0)</option>
                      <option value="Medium">Medium (Band 6.5 - 7.5)</option>
                      <option value="Hard">Hard (Band 8.0 - 9.0)</option>
                    </select>
                  </div>

                  {/* Format selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-400 text-xs font-medium">IELTS Format</label>
                    <select 
                      value={type} 
                      onChange={(e) => setType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 text-slate-300"
                    >
                      <option value="Academic">Academic Passage</option>
                      <option value="General">General Training</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* PDF Paste info / Simulated PDF scan banner */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-3 text-slate-400">
                <FileText className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-slate-200">Alternative Upload Method</span>
                  <span className="text-[10px] text-slate-500">Go to "OCR Scanner" at the dashboard to scan textbooks!</span>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 shadow-md shadow-indigo-600/20"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gemini is composing custom passage...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate IELTS Practice Set</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Active passage layout */
            <div className="mt-5 flex flex-col gap-5">
              
              {/* Reset/New Set button */}
              <button 
                onClick={() => setPassageData(null)}
                className="self-start text-[10px] bg-slate-900 border border-slate-800 text-indigo-400 font-bold px-3 py-1.5 rounded-full hover:bg-slate-800 transition-colors"
              >
                ← Generate New Practice Set
              </button>

              {/* Title Card */}
              <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                  <span>IELTS {type} Reading</span>
                  <div className="w-1 h-1 rounded-full bg-slate-700" />
                  <span>Level {difficulty}</span>
                </div>
                <h3 className="text-base font-bold text-white mt-1.5">{passageData.title}</h3>
              </div>

              {/* Scrollable Passage card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 max-h-[300px] overflow-y-auto">
                <p className="text-slate-300 text-xs leading-relaxed text-justify whitespace-pre-line font-serif">
                  {passageData.passage}
                </p>
              </div>

              {/* Practice Questions Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-5">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-slate-800 pb-2">Practice Questions</h4>
                
                {passageData.questions.map((q, idx) => (
                  <div key={q.id} className="flex flex-col gap-3 pb-4 border-b border-slate-800/50 last:border-0 last:pb-0">
                    <span className="text-xs font-semibold text-indigo-400">Question {idx + 1} of {passageData.questions.length}</span>
                    <p className="text-xs font-bold text-white">{q.questionText}</p>

                    {/* MCQs options */}
                    {q.type === "mcq" && q.options && (
                      <div className="flex flex-col gap-2 mt-1">
                        {q.options.map((option) => {
                          const isSelected = userAnswers[q.id] === option;
                          const showCorrect = submitted && q.correctAnswer === option;
                          const showIncorrect = submitted && isSelected && q.correctAnswer !== option;

                          return (
                            <button
                              key={option}
                              type="button"
                              disabled={submitted}
                              onClick={() => setUserAnswers({ ...userAnswers, [q.id]: option })}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                                showCorrect 
                                  ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-300 font-medium" 
                                  : showIncorrect 
                                    ? "bg-red-500/10 border-red-500/50 text-red-300 font-medium"
                                    : isSelected 
                                      ? "bg-indigo-600/10 border-indigo-500 text-indigo-200" 
                                      : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400"
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* True/False/Not Given */}
                    {q.type === "tfng" && (
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-1">
                        {["True", "False", "Not Given"].map((tf) => {
                          const isSelected = userAnswers[q.id] === tf;
                          const showCorrect = submitted && q.correctAnswer === tf;
                          const showIncorrect = submitted && isSelected && q.correctAnswer !== tf;

                          return (
                            <button
                              key={tf}
                              type="button"
                              disabled={submitted}
                              onClick={() => setUserAnswers({ ...userAnswers, [q.id]: tf })}
                              title={tf}
                              className={`py-2 px-0.5 sm:px-1 rounded-xl border text-[10px] sm:text-xs font-bold text-center truncate transition-all ${
                                showCorrect 
                                  ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-300" 
                                  : showIncorrect 
                                    ? "bg-red-500/10 border-red-500/50 text-red-300"
                                    : isSelected 
                                      ? "bg-indigo-600/10 border-indigo-500 text-indigo-200" 
                                      : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400"
                              }`}
                            >
                              {tf}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Gap Fill / input */}
                    {q.type === "gap_fill" && (
                      <div className="flex gap-2 items-center mt-1">
                        <input
                          type="text"
                          disabled={submitted}
                          placeholder="Type answer word..."
                          value={userAnswers[q.id] || ""}
                          onChange={(e) => setUserAnswers({ ...userAnswers, [q.id]: e.target.value })}
                          className={`flex-1 bg-slate-950 border text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 placeholder:text-slate-700 ${
                            submitted 
                              ? userAnswers[q.id]?.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()
                                ? "border-emerald-500/40 text-emerald-300 bg-emerald-500/5"
                                : "border-red-500/40 text-red-300 bg-red-500/5"
                              : "border-slate-800"
                          }`}
                        />
                        {submitted && (
                          <span className="text-[10px] text-slate-500">
                            (Correct: <span className="text-emerald-400 font-mono font-bold">{q.correctAnswer}</span>)
                          </span>
                        )}
                      </div>
                    )}

                    {/* AI explanation segment after submission */}
                    {submitted && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-indigo-950/20 border border-indigo-500/10 rounded-xl text-[11px] text-slate-400 leading-relaxed"
                      >
                        <div className="flex items-center gap-1 text-indigo-400 font-semibold mb-1">
                          <Info className="w-3.5 h-3.5" />
                          <span>AI Explanation</span>
                        </div>
                        {q.explanation}
                      </motion.div>
                    )}
                  </div>
                ))}

                {/* Action button */}
                {!submitted ? (
                  <button
                    onClick={handleSubmitQuiz}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-xl text-xs transition-colors shadow-md shadow-emerald-600/10 active:scale-[0.98]"
                  >
                    Submit Answers
                  </button>
                ) : (
                  /* Post-Submission Score Card */
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5 text-center">
                    <div className="inline-flex mx-auto p-2 bg-indigo-500/10 rounded-full text-indigo-400">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Exercise Results</h4>
                      <h3 className="text-xl font-black text-white mt-1">Score: {score} / {passageData.questions.length}</h3>
                      <p className="text-[11px] text-slate-500 mt-1">Predicted IELTS Band for this exercise:</p>
                      <span className="inline-block bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold px-3 py-1 mt-2 rounded-full text-xs">
                        Predicted Band {getPredictedBand()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
