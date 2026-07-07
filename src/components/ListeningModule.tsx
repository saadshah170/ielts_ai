import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Headphones, Play, Pause, Volume2, Info, CheckCircle, 
  XCircle, Award, Eye, EyeOff, Sparkles, RefreshCw, ChevronRight 
} from "lucide-react";

interface ListeningProps {
  onAddMinutes: (mins: number) => void;
  onRecordTest?: (module: "reading" | "writing" | "speaking" | "listening", bandScore: number, topicTitle: string) => void;
}

interface ListeningSection {
  title: string;
  type: "Section 1" | "Section 4";
  description: string;
  transcript: string;
  questions: Array<{
    id: string;
    questionText: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

const listeningSessions: ListeningSection[] = [
  {
    title: "University Accommodation Office",
    type: "Section 1",
    description: "A conversation between a prospective student and a housing office clerk completing a registration form.",
    transcript: "Housing Clerk: Welcome to the University Accommodation service. How can I assist you today?\nStudent: Hello! I am starting my post-graduate research next month, and I need to book a single student room on campus.\nHousing Clerk: Certainly. Let me fetch the reservation form. Firstly, what is your full name?\nStudent: It is Maria Miller. That is M-I-L-L-E-R.\nHousing Clerk: Thank you. And your primary research department?\nStudent: I will be joining the Chemistry department. That is building number twelve.\nHousing Clerk: Excellent. And what is your preferred contract duration? We have thirty-week or forty-eight-week options.\nStudent: I will definitely need the forty-eight week option, since my research project operates during the summer semester too.",
    questions: [
      {
        id: "lq1",
        questionText: "Complete the form: Family Name of student is _________",
        correctAnswer: "Miller",
        explanation: "The student states her name is Maria Miller, spelled M-I-L-L-E-R."
      },
      {
        id: "lq2",
        questionText: "The student will conduct post-graduate research in which department?",
        options: ["Biology department", "Chemistry department", "Physics department", "Mathematics department"],
        correctAnswer: "Chemistry department",
        explanation: "The student says 'I will be joining the Chemistry department.'"
      },
      {
        id: "lq3",
        questionText: "Which contract length did the student request?",
        options: ["30-week contract", "48-week contract", "60-week contract"],
        correctAnswer: "48-week contract",
        explanation: "The student states: 'I will definitely need the forty-eight week option.'"
      }
    ]
  },
  {
    title: "Eco-Cities & Urban Forestation",
    type: "Section 4",
    description: "An academic lecture outlining the environmental impact of urban forestation and green roofs.",
    transcript: "Lecturer: Good morning class. Today we conclude our seminar on sustainable urban designs by analyzing green forestation. Planting trees inside city centers has multiple critical vectors. Primarily, trees absorb carbon dioxide and cool streets by offering natural shade. However, research at the London Ecological Institute indicates that soil health is often ignored in urban planning. If the soil lacks adequate minerals, the trees experience structural failure. Furthermore, introducing green roof spaces can reduce overall building heating demands by up to twenty-five percent. This substantial margin represents a major financial incentive for commercial architects.",
    questions: [
      {
        id: "lq4",
        questionText: "Soil ________ is often ignored by city planners during tree forestation designs.",
        correctAnswer: "health",
        explanation: "The lecturer mentions that 'soil health is often ignored in urban planning.'"
      },
      {
        id: "lq5",
        questionText: "Green roof structures can decrease total heating demands in buildings by what percentage?",
        options: ["10 percent", "15 percent", "25 percent", "35 percent"],
        correctAnswer: "25 percent",
        explanation: "The lecturer states green roofs reduce building heating demands 'by up to twenty-five percent.'"
      }
    ]
  }
];

export default function ListeningModule({ onAddMinutes, onRecordTest }: ListeningProps) {
  const [sessionIdx, setSessionIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [userAnswers, setUserAnswers] = useState<{ [key: string]: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [speechSynth, setSpeechSynth] = useState<SpeechSynthesis | null>(null);
  const [speechUtterance, setSpeechUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  const session = listeningSessions[sessionIdx];

  useEffect(() => {
    if (window.speechSynthesis) {
      setSpeechSynth(window.speechSynthesis);
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleAudioToggle = () => {
    if (!speechSynth) {
      alert("Text-to-speech simulation is playing standard audio. Read the transcript in the toggle below to practice!");
      return;
    }

    if (isPlaying) {
      speechSynth.pause();
      setIsPlaying(false);
    } else {
      if (speechSynth.paused && speechUtterance) {
        speechSynth.resume();
        setIsPlaying(true);
      } else {
        speechSynth.cancel(); // clear previous
        
        // Remove conversational markers from read-out for clarity
        const textToRead = session.transcript.replace(/(Housing Clerk:|Student:|Lecturer:)/g, "");
        const utterance = new SpeechSynthesisUtterance(textToRead);
        
        // Use an English/British voice if available
        const voices = speechSynth.getVoices();
        const enVoice = voices.find(v => v.lang.startsWith("en-GB")) || voices.find(v => v.lang.startsWith("en"));
        if (enVoice) {
          utterance.voice = enVoice;
        }
        utterance.rate = 0.92; // Slightly slower pacing matching standard IELTS recordings

        utterance.onend = () => {
          setIsPlaying(false);
        };

        utterance.onerror = () => {
          setIsPlaying(false);
        };

        setSpeechUtterance(utterance);
        speechSynth.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  const handleSessionChange = (idx: number) => {
    if (speechSynth) {
      speechSynth.cancel();
    }
    setIsPlaying(false);
    setSpeechUtterance(null);
    setSessionIdx(idx);
    setUserAnswers({});
    setSubmitted(false);
    setShowTranscript(false);
  };

  const handleSubmit = () => {
    let correctCount = 0;
    session.questions.forEach((q) => {
      const userAns = userAnswers[q.id]?.trim().toLowerCase();
      const correctAns = q.correctAnswer.trim().toLowerCase();
      if (userAns && (userAns === correctAns || correctAns.includes(userAns))) {
        correctCount++;
      }
    });

    setScore(correctCount);
    setSubmitted(true);
    onAddMinutes(15); // Log preparation minutes

    const percent = correctCount / session.questions.length;
    let band = 5.0;
    if (percent >= 0.8) band = 8.5;
    else if (percent >= 0.6) band = 7.0;
    else if (percent >= 0.4) band = 6.0;

    if (onRecordTest) {
      onRecordTest("listening", band, session.title);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-y-auto px-5 py-6">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <Headphones className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold tracking-tight">IELTS Listening</h2>
        </div>
        
        {/* Toggle Sections */}
        <select 
          value={sessionIdx}
          onChange={(e) => handleSessionChange(parseInt(e.target.value))}
          className="bg-slate-900 border border-slate-800 text-[11px] rounded-lg px-2 py-1 focus:outline-none text-amber-400 font-bold"
        >
          {listeningSessions.map((s, idx) => (
            <option key={idx} value={idx}>{s.type}: {s.title.substring(0, 15)}...</option>
          ))}
        </select>
      </div>

      {/* 2. Session Context Card */}
      <div className="mt-5 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold">
          {session.type}
        </span>
        <h3 className="text-sm font-bold text-white mt-3">{session.title}</h3>
        <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{session.description}</p>
      </div>

      {/* 3. Audio Controller Card */}
      <div className="mt-4 bg-gradient-to-r from-amber-950/20 to-slate-900 border border-amber-500/20 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handleAudioToggle}
            className={`p-3 sm:p-3.5 rounded-full text-slate-900 transition-all flex-shrink-0 ${isPlaying ? "bg-red-500 text-white animate-pulse" : "bg-amber-400 hover:bg-amber-300"}`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-slate-900" />}
          </button>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-white leading-tight">
              {isPlaying ? "Playing IELTS Recording..." : "Click to Play Section Audio"}
            </h4>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">
              Powered by local system Speech Synthesis
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowTranscript(!showTranscript)}
          className="text-[10px] font-bold text-amber-400 flex items-center gap-1 focus:outline-none hover:underline self-end sm:self-auto flex-shrink-0"
        >
          {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showTranscript ? "Hide Text" : "Show Text"}
        </button>
      </div>

      {/* 4. Scrollable Transcript Card (Optional) */}
      <AnimatePresence>
        {showTranscript && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 bg-slate-900/60 border border-slate-800 rounded-2xl p-3.5 max-h-[160px] overflow-y-auto"
          >
            <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Interactive Audio Script</h5>
            <p className="text-[11px] text-slate-400 leading-relaxed whitespace-pre-line font-mono">
              {session.transcript}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Questions section */}
      <div className="mt-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-slate-800 pb-2">Questions</h4>
        
        {session.questions.map((q, idx) => (
          <div key={q.id} className="flex flex-col gap-2.5 pb-4 border-b border-slate-850 last:border-0 last:pb-0">
            <span className="text-xs font-bold text-amber-400">Question {idx + 1}</span>
            <p className="text-xs font-medium text-white">{q.questionText}</p>

            {/* If MCQ */}
            {q.options ? (
              <div className="flex flex-col gap-2 mt-1">
                {q.options.map((opt) => {
                  const isSelected = userAnswers[q.id] === opt;
                  const isCorrect = submitted && q.correctAnswer === opt;
                  const isWrong = submitted && isSelected && q.correctAnswer !== opt;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setUserAnswers({ ...userAnswers, [q.id]: opt })}
                      className={`w-full text-left p-2.5 rounded-xl border text-[11px] transition-all ${
                        isCorrect 
                          ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-300" 
                          : isWrong 
                            ? "bg-red-500/10 border-red-500/50 text-red-300"
                            : isSelected 
                              ? "bg-amber-600/10 border-amber-500 text-amber-200" 
                              : "bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Gap-fill input */
              <div className="flex gap-2 items-center mt-1">
                <input
                  type="text"
                  disabled={submitted}
                  placeholder="Fill missing word..."
                  value={userAnswers[q.id] || ""}
                  onChange={(e) => setUserAnswers({ ...userAnswers, [q.id]: e.target.value })}
                  className={`flex-1 bg-slate-950 border text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-amber-500 placeholder:text-slate-700 ${
                    submitted 
                      ? userAnswers[q.id]?.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()
                        ? "border-emerald-500/40 text-emerald-300 bg-emerald-500/5"
                        : "border-red-500/40 text-red-300 bg-red-500/5"
                      : "border-slate-850"
                  }`}
                />
                {submitted && (
                  <span className="text-[10px] text-slate-500">
                    (Correct: <span className="text-emerald-400 font-bold font-mono">{q.correctAnswer}</span>)
                  </span>
                )}
              </div>
            )}

            {submitted && (
              <p className="text-[10px] text-slate-500 bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                {q.explanation}
              </p>
            )}
          </div>
        ))}

        {!submitted ? (
          <button
            onClick={handleSubmit}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-xl text-xs transition-colors active:scale-[0.98] mt-2"
          >
            Submit Answers
          </button>
        ) : (
          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 text-center mt-2 flex flex-col gap-2">
            <div className="inline-flex mx-auto p-2 bg-amber-500/10 rounded-full text-amber-400 mb-1">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Listening Score</h4>
            <h3 className="text-lg font-black text-white">{score} / {session.questions.length} Correct</h3>
            <span className="inline-block bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold px-3 py-1 mt-1 rounded-full text-[10px] mx-auto">
              Band Predicted: {score === session.questions.length ? "8.5 - 9.0" : score >= 1 ? "6.5 - 7.5" : "5.0 - 5.5"}
            </span>
          </div>
        )}
      </div>

    </div>
  );
}
