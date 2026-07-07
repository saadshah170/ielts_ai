import React, { useState } from "react";
import { API_BASE_URL } from "../config";
import { motion, AnimatePresence } from "motion/react";
import { Library, Sparkles, RefreshCw, CheckCircle2, XCircle, Award, BookOpen, ChevronRight, HelpCircle } from "lucide-react";
import { VocabularyQuiz, VocabWord } from "../types";

interface VocabularyProps {
  onAddMinutes: (mins: number) => void;
}

const wordOfTheDayList: VocabWord[] = [
  { word: "Ameliorate", definition: "To make something bad or unsatisfactory better.", synonym: "improve, rectify, upgrade", example: "Dynamic housing strategies are designed to ameliorate living standards." },
  { word: "Pragmatic", definition: "Dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations.", synonym: "practical, matter-of-fact, logical", example: "We need a pragmatic approach to solve global traffic congestion." },
  { word: "Mitigate", definition: "Make less severe, serious, or painful.", synonym: "alleviate, ease, reduce", example: "Various steps have been executed to mitigate environmental carbon outputs." }
];

export default function VocabularyBuilderModule({ onAddMinutes }: VocabularyProps) {
  const [activeTab, setActiveTab] = useState<"word_day" | "quiz">("word_day");
  const [wordIdx, setWordIdx] = useState(0);
  const [quizDifficulty, setQuizDifficulty] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState<VocabularyQuiz | null>(null);

  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const word = wordOfTheDayList[wordIdx];

  const handleNextWord = () => {
    setWordIdx((prev) => (prev + 1) % wordOfTheDayList.length);
  };

  const handleStartQuiz = async () => {
    setLoading(true);
    setQuizData(null);
    setQuizCompleted(false);
    setCurrentQuestionIdx(0);
    setCorrectCount(0);
    setSelectedAnswer(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/gemini/vocabulary/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty: quizDifficulty })
      });

      if (!response.ok) {
        throw new Error("Quiz compilation failed");
      }

      const data = await response.json();
      setQuizData(data);
      onAddMinutes(5); // Add preparation minutes
    } catch (err) {
      console.warn("Using offline vocabulary quiz fallback:", err);
      // Offline fallback quiz
      const fallbackQuiz: VocabularyQuiz = {
        title: `${quizDifficulty} Level IELTS Vocabulary Challenge`,
        questions: [
          {
            questionText: "Which word represents the synonym of 'Ameliorate'?",
            options: ["Worsen", "Alleviate", "Improve", "Deteriorate"],
            correctAnswer: "Improve",
            explanation: "'Ameliorate' means to make something unsatisfactory better, synonymous with 'Improve'."
          },
          {
            questionText: "Choose the correct synonym for 'Mitigate':",
            options: ["Intensify", "Aggravate", "Reduce", "Expand"],
            correctAnswer: "Reduce",
            explanation: "'Mitigate' means to make something less severe or serious, matching 'Reduce'."
          }
        ]
      };
      setQuizData(fallbackQuiz);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = (option: string) => {
    if (selectedAnswer !== null || !quizData) return;
    setSelectedAnswer(option);

    const isCorrect = option === quizData.questions[currentQuestionIdx].correctAnswer;
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!quizData) return;
    setSelectedAnswer(null);
    if (currentQuestionIdx < quizData.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      setQuizCompleted(true);
      onAddMinutes(10); // Log completion minutes
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <Library className="w-5 h-5 text-sky-400" />
          <h2 className="text-base font-bold tracking-tight">IELTS Vocabulary Builder</h2>
        </div>
      </div>

      {/* 2. Top Tabs */}
      <div className="grid grid-cols-2 gap-2 mt-4 bg-slate-900 p-1 rounded-xl border border-slate-800/40">
        <button 
          onClick={() => setActiveTab("word_day")}
          className={`py-2 text-xs font-semibold rounded-lg border transition-all ${activeTab === "word_day" ? "bg-sky-500/10 border-sky-500/30 text-sky-400" : "border-transparent text-slate-500"}`}
        >
          Word of the Day
        </button>
        <button 
          onClick={() => setActiveTab("quiz")}
          className={`py-2 text-xs font-semibold rounded-lg border transition-all ${activeTab === "quiz" ? "bg-sky-500/10 border-sky-500/30 text-sky-400" : "border-transparent text-slate-500"}`}
        >
          Vocab AI Quiz
        </button>
      </div>

      {/* 3. Word of the Day content */}
      {activeTab === "word_day" && (
        <div className="mt-5 flex flex-col gap-4">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col gap-4">
            <div className="absolute top-[-20%] right-[-10%] w-[35%] h-[60%] bg-sky-500/5 rounded-full blur-[40px]" />
            
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-full font-bold">
                Advanced Band 8.0 Word
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Word {wordIdx + 1} of {wordOfTheDayList.length}</span>
            </div>

            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">{word.word}</h2>
              <span className="text-xs text-slate-500 italic mt-0.5 block">Synonyms: {word.synonym}</span>
            </div>

            <div className="border-t border-slate-800/60 pt-3 flex flex-col gap-1 text-xs">
              <span className="text-slate-400 font-semibold text-[10px]">LITERARY DEFINITION:</span>
              <p className="text-slate-300 leading-relaxed font-sans">{word.definition}</p>
            </div>

            <div className="border-t border-slate-800/60 pt-3 flex flex-col gap-1 text-xs">
              <span className="text-sky-400 font-bold text-[10px]">IELTS CONTEXT MODEL:</span>
              <p className="text-sky-300 leading-relaxed font-serif italic">"{word.example}"</p>
            </div>
          </div>

          <button 
            onClick={handleNextWord}
            className="w-full py-3 bg-sky-600 hover:bg-sky-500 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Discover Next Word
          </button>
        </div>
      )}

      {/* 4. Quiz content */}
      {activeTab === "quiz" && (
        <div className="mt-5 flex flex-col gap-4">
          
          {!quizData ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400 uppercase tracking-widest font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Configure Vocab Quiz</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-slate-400 text-xs font-medium">Challenge Level</label>
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500"
                >
                  <option value="Easy">Easy Vocabulary (Band 5.0 - 6.0)</option>
                  <option value="Medium">Medium Vocabulary (Band 6.5 - 7.5)</option>
                  <option value="Hard">Academic Vocabulary (Band 8.0 - 9.0)</option>
                </select>
              </div>

              <button
                onClick={handleStartQuiz}
                disabled={loading}
                className="w-full mt-2 py-3 bg-sky-600 hover:bg-sky-500 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Compiling quiz via Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate custom quiz set</span>
                  </>
                )}
              </button>
            </div>
          ) : !quizCompleted ? (
            /* Active Quiz */
            <div className="flex flex-col gap-4">
              
              {/* Question Header Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase">
                  <span>Question {currentQuestionIdx + 1} of {quizData.questions.length}</span>
                  <span className="text-sky-400">Score: {correctCount} correct</span>
                </div>
                <h3 className="text-xs font-bold text-white mt-3 leading-snug">
                  {quizData.questions[currentQuestionIdx].questionText}
                </h3>
              </div>

              {/* Options selection */}
              <div className="flex flex-col gap-2.5">
                {quizData.questions[currentQuestionIdx].options.map((opt) => {
                  const isSelected = selectedAnswer === opt;
                  const isCorrect = opt === quizData.questions[currentQuestionIdx].correctAnswer;
                  
                  let optStyle = "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700";
                  if (selectedAnswer !== null) {
                    if (isCorrect) {
                      optStyle = "bg-emerald-500/10 border-emerald-500/50 text-emerald-300 font-medium";
                    } else if (isSelected) {
                      optStyle = "bg-red-500/10 border-red-500/50 text-red-300 font-medium";
                    } else {
                      optStyle = "bg-slate-900 border-slate-850 text-slate-600 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedAnswer !== null}
                      onClick={() => handleAnswerSubmit(opt)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all ${optStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Explanatory segment post selection */}
              {selectedAnswer !== null && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex flex-col gap-1 text-[11px]"
                >
                  <div className="flex items-center gap-1 font-bold text-sky-400">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Linguistic Context</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed mt-0.5">
                    {quizData.questions[currentQuestionIdx].explanation}
                  </p>
                  
                  <button
                    onClick={handleNextQuestion}
                    className="mt-3.5 w-full py-2 bg-sky-600 hover:bg-sky-500 font-bold rounded-lg text-[11px] transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}

            </div>
          ) : (
            /* Quiz Score Card */
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center flex flex-col gap-4">
              <div className="inline-flex mx-auto p-3 bg-sky-500/10 rounded-full text-sky-400 shadow-md">
                <Award className="w-7 h-7" />
              </div>
              
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vocabulary Quiz Results</h4>
                <h2 className="text-2xl font-black text-white mt-1.5">{correctCount} / {quizData.questions.length} Correct</h2>
                <p className="text-[11px] text-slate-500 mt-1">Excellent training! Let's keep working to secure your high Band scores.</p>
              </div>

              <button
                onClick={handleStartQuiz}
                className="w-full py-3 bg-sky-600 hover:bg-sky-500 font-bold rounded-xl text-xs transition-all active:scale-[0.98] shadow-md shadow-sky-600/15"
              >
                Restart Vocabulary Quiz
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
