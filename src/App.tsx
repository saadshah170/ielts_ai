import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home, TrendingUp, User, Settings, ArrowLeft, Menu, X, 
  Sparkles, Award, Flame, LogOut, ChevronLeft 
} from "lucide-react";
import { UserProfile } from "./types";
import { auth } from "./lib/firebase";
import { onAuthStateChanged, signOut, signInAnonymously } from "firebase/auth";
import { saveUserProfile, getUserProfile, saveStudySession } from "./lib/firebaseDb";

// Import Custom Modular Components
import SplashModule from "./components/SplashModule";
import AuthModule from "./components/AuthModule";
import OnboardingModule from "./components/OnboardingModule";
import DashboardModule from "./components/DashboardModule";
import ReadingModule from "./components/ReadingModule";
import WritingModule from "./components/WritingModule";
import SpeakingModule from "./components/SpeakingModule";
import ListeningModule from "./components/ListeningModule";
import ChatAssistantModule from "./components/ChatAssistantModule";
import OcrScannerModule from "./components/OcrScannerModule";
import GrammarAssistantModule from "./components/GrammarAssistantModule";
import VocabularyBuilderModule from "./components/VocabularyBuilderModule";
import ProgressTrackerModule from "./components/ProgressTrackerModule";
import ProfileModule from "./components/ProfileModule";
import SettingsModule from "./components/SettingsModule";

export default function App() {
  const [currentStage, setCurrentStage] = useState<"splash" | "auth" | "onboarding" | "main">("splash");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeModule, setActiveModule] = useState<string>("dashboard"); // default active sub-view
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile) {
            setCurrentUser(profile);
            if (profile.unlockedAchievements?.includes("onboarded")) {
              setCurrentStage("main");
            } else {
              setCurrentStage("onboarding");
            }
          }
        } catch (error) {
          console.error("Error fetching user profile in auth observer:", error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSplashComplete = () => {
    if (auth.currentUser) {
      return;
    }
    const stored = localStorage.getItem("ielts_remembered_user");
    if (stored) {
      try {
        const profile = JSON.parse(stored) as UserProfile;
        setCurrentUser(profile);
        
        if (profile.unlockedAchievements?.includes("onboarded")) {
          setCurrentStage("main");
        } else {
          setCurrentStage("onboarding");
        }
      } catch {
        setCurrentStage("auth");
      }
    } else {
      setCurrentStage("auth");
    }
  };

  const handleLoginSuccess = (profile: UserProfile) => {
    setCurrentUser(profile);
    if (profile.unlockedAchievements?.includes("onboarded")) {
      setCurrentStage("main");
    } else {
      setCurrentStage("onboarding");
    }
  };

  const handleSkipAuth = async () => {
    try {
      const credentials = await signInAnonymously(auth);
      const uid = credentials.user.uid;
      const guestUser: UserProfile = {
        id: uid,
        name: "Guest Student",
        email: "guest@ielts.ai",
        targetBand: 7.0,
        preferredLanguage: "Spanish",
        studyGoalHours: 2,
        dailyStreak: 1,
        totalStudyMinutes: 0,
        unlockedAchievements: [],
        isDarkMode: true,
        avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
      };
      await saveUserProfile(uid, guestUser);
      setCurrentUser(guestUser);
      setCurrentStage("onboarding");
    } catch (error) {
      console.warn("Failed to login anonymously, falling back to local guest:", error);
      const guestUser: UserProfile = {
        id: "guest_user",
        name: "Guest Student",
        email: "guest@ielts.ai",
        targetBand: 7.0,
        preferredLanguage: "Spanish",
        studyGoalHours: 2,
        dailyStreak: 1,
        totalStudyMinutes: 0,
        unlockedAchievements: [],
        isDarkMode: true,
        avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
      };
      setCurrentUser(guestUser);
      setCurrentStage("onboarding");
    }
  };

  const handleOnboardingComplete = async (updatedProfile: UserProfile) => {
    setCurrentUser(updatedProfile);
    localStorage.setItem("ielts_remembered_user", JSON.stringify(updatedProfile));
    if (auth.currentUser) {
      await saveUserProfile(auth.currentUser.uid, updatedProfile);
    }
    setCurrentStage("main");
  };

  const handleProfileUpdate = async (updatedProfile: UserProfile) => {
    setCurrentUser(updatedProfile);
    localStorage.setItem("ielts_remembered_user", JSON.stringify(updatedProfile));
    if (auth.currentUser) {
      await saveUserProfile(auth.currentUser.uid, updatedProfile);
    }
  };

  const handleAddMinutes = async (mins: number) => {
    if (!currentUser) return;
    const updated: UserProfile = {
      ...currentUser,
      totalStudyMinutes: currentUser.totalStudyMinutes + mins
    };
    setCurrentUser(updated);
    localStorage.setItem("ielts_remembered_user", JSON.stringify(updated));
    if (auth.currentUser) {
      await saveUserProfile(auth.currentUser.uid, updated);
    }
  };

  const handleRecordTest = async (
    module: "reading" | "writing" | "speaking" | "listening",
    bandScore: number,
    topicTitle: string
  ) => {
    const userId = auth.currentUser ? auth.currentUser.uid : (currentUser ? currentUser.id : null);
    if (userId) {
      try {
        await saveStudySession(userId, {
          module,
          bandScore,
          topicTitle,
          durationMinutes: 15
        });
      } catch (error) {
        console.error("Failed to record study session:", error);
      }
    }
  };

  const handleResetData = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out during reset:", error);
    }
    localStorage.removeItem("ielts_remembered_user");
    localStorage.removeItem("firebase_auth_local_fallback");
    setCurrentUser(null);
    setCurrentStage("auth");
    setActiveModule("dashboard");
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
    localStorage.removeItem("ielts_remembered_user");
    localStorage.removeItem("firebase_auth_local_fallback");
    setCurrentUser(null);
    setCurrentStage("auth");
    setActiveModule("dashboard");
  };

  return (
    <div className="flex items-center justify-center min-h-screen w-full bg-[#F1F5F9] p-0 sm:p-4 text-slate-800 overflow-hidden professional-polish">
      
      {/* Phone/Device mockup frame for desktop users, adapts fully to mobile size */}
      <div className="w-full max-w-md h-screen sm:h-[840px] flex flex-col bg-[#F1F5F9] sm:rounded-[40px] sm:border-[8px] sm:border-slate-200/80 relative shadow-2xl overflow-hidden shadow-slate-200/80">
        
        {/* Top notch simulated only on large desktop screens */}
        <div className="hidden sm:block absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-5 bg-slate-300/60 rounded-b-xl z-50" />

        {/* Core screens navigator based on active stage */}
        <div className="flex-grow w-full h-full overflow-hidden flex flex-col relative pt-0 sm:pt-4">
          <AnimatePresence mode="wait">
            
            {/* 1. Splash Screen */}
            {currentStage === "splash" && (
              <motion.div 
                key="splash"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-40 h-full w-full"
              >
                <SplashModule onComplete={handleSplashComplete} />
              </motion.div>
            )}

            {/* 2. Authentication Screen */}
            {currentStage === "auth" && (
              <motion.div 
                key="auth"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="absolute inset-0 z-30 h-full w-full"
              >
                <AuthModule onLoginSuccess={handleLoginSuccess} onSkip={handleSkipAuth} />
              </motion.div>
            )}

            {/* 3. Onboarding screen */}
            {currentStage === "onboarding" && currentUser && (
              <motion.div 
                key="onboarding"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 z-20 h-full w-full"
              >
                <OnboardingModule user={currentUser} onComplete={handleOnboardingComplete} />
              </motion.div>
            )}

            {/* 4. Main application workspace */}
            {currentStage === "main" && currentUser && (
              <motion.div 
                key="main"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col h-full w-full"
              >
                {/* Global App header */}
                <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between z-30">
                  <div className="flex items-center gap-2">
                    {/* Return to dashboard button if deep in another sub-module */}
                    {activeModule !== "dashboard" && activeModule !== "progress" && activeModule !== "profile" && activeModule !== "settings" ? (
                      <button 
                        onClick={() => setActiveModule("dashboard")}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 mr-1 transition-all"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    ) : (
                      <div className="p-1.5 bg-indigo-600 rounded-lg shadow-md">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <h1 className="text-sm font-black tracking-tight text-slate-800 uppercase">
                      {activeModule === "dashboard" ? "IELTS AI" : activeModule}
                    </h1>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Flame streak inside global header */}
                    <div className="flex items-center gap-1 text-amber-600 font-bold text-xs bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      <Flame className="w-3.5 h-3.5 fill-amber-500" />
                      <span>{currentUser.dailyStreak}d</span>
                    </div>

                    {/* Navigation hamburger */}
                    <button 
                      onClick={() => setMenuOpen(!menuOpen)}
                      className="p-1 text-slate-500 hover:text-slate-800 transition-colors focus:outline-none"
                    >
                      {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Firebase Sign-In Provider Warning Banner */}
                {localStorage.getItem("firebase_auth_local_fallback") === "true" && (
                  <div className="px-5 py-2.5 bg-amber-500/10 border-b border-amber-500/20 text-xs text-amber-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start sm:items-center gap-1.5 text-left">
                      <span className="text-sm">⚠️</span>
                      <p className="leading-normal">
                        <strong>Firebase Notice:</strong> To enable full Cloud Sync, please enable <strong>Email/Password</strong> and <strong>Anonymous</strong> sign-in providers in your Firebase Authentication console. Currently operating in secure local-fallback mode.
                      </p>
                    </div>
                    <button 
                      onClick={() => {
                        alert("To activate full cloud synchronization:\n\n1. Open your Google Cloud / Firebase Console\n2. Navigate to Build > Authentication > Sign-in method\n3. Enable both 'Email/Password' and 'Anonymous' providers.\n4. Log out and sign up again to sync in real-time!");
                      }} 
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[10px] transition-all self-start sm:self-center uppercase tracking-wide shrink-0"
                    >
                      How to enable?
                    </button>
                  </div>
                )}

                {/* Main scrollable body wrapper mapping active sub-views */}
                <div className="flex-1 w-full overflow-hidden relative">
                  
                  {/* Side Navigation Overlay menu */}
                  <AnimatePresence>
                    {menuOpen && (
                      <>
                        {/* Overlay backdrop - tapping outside closes drawer */}
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.3 }}
                          exit={{ opacity: 0 }}
                          onClick={() => setMenuOpen(false)}
                          className="absolute inset-0 bg-slate-900/40 z-30 cursor-pointer"
                        />
                        <motion.div 
                          initial={{ x: "100%" }}
                          animate={{ x: 0 }}
                          exit={{ x: "100%" }}
                          transition={{ type: "spring", damping: 25, stiffness: 200 }}
                          className="absolute inset-y-0 right-0 w-64 bg-white border-l border-slate-200 shadow-2xl z-40 flex flex-col justify-between p-6 text-slate-800 overflow-y-auto"
                        >
                          <div className="flex flex-col gap-6">
                            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest font-mono">LEARNER PORTAL</span>
                              <button onClick={() => setMenuOpen(false)} className="text-slate-400 hover:text-slate-700">
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="flex flex-col gap-4">
                              {[
                                { id: "dashboard", label: "Dashboard Hub" },
                                { id: "reading", label: "Reading Practice" },
                                { id: "writing", label: "Writing Evaluator" },
                                { id: "speaking", label: "Speaking Studio" },
                                { id: "listening", label: "Listening Lab" },
                                { id: "chat", label: "AI Tutor Chat" },
                                { id: "ocr", label: "OCR Scanner" },
                                { id: "grammar", label: "Grammar AI" },
                                { id: "vocabulary", label: "Vocab Builder" }
                              ].map((item) => (
                                <button
                                  key={item.id}
                                  onClick={() => {
                                    setActiveModule(item.id);
                                    setMenuOpen(false);
                                  }}
                                  className={`text-left text-xs font-semibold py-2 px-3 rounded-xl transition-colors ${activeModule === item.id ? "bg-indigo-50 text-indigo-700 font-bold" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button 
                            onClick={handleLogout}
                            className="flex items-center justify-center gap-2 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-xl text-xs transition-colors border border-rose-100"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>

                  {/* Active screen content render engine */}
                  <div className="w-full h-full">
                    {activeModule === "dashboard" && (
                      <DashboardModule user={currentUser} onNavigate={(mod) => setActiveModule(mod)} />
                    )}
                    {activeModule === "reading" && (
                      <ReadingModule onAddMinutes={handleAddMinutes} onRecordTest={handleRecordTest} />
                    )}
                    {activeModule === "writing" && (
                      <WritingModule onAddMinutes={handleAddMinutes} onRecordTest={handleRecordTest} />
                    )}
                    {activeModule === "speaking" && (
                      <SpeakingModule onAddMinutes={handleAddMinutes} onRecordTest={handleRecordTest} />
                    )}
                    {activeModule === "listening" && (
                      <ListeningModule onAddMinutes={handleAddMinutes} onRecordTest={handleRecordTest} />
                    )}
                    {activeModule === "chat" && (
                      <ChatAssistantModule onAddMinutes={handleAddMinutes} />
                    )}
                    {activeModule === "ocr" && (
                      <OcrScannerModule onAddMinutes={handleAddMinutes} preferredLanguage={currentUser.preferredLanguage} />
                    )}
                    {activeModule === "grammar" && (
                      <GrammarAssistantModule onAddMinutes={handleAddMinutes} />
                    )}
                    {activeModule === "vocabulary" && (
                      <VocabularyBuilderModule onAddMinutes={handleAddMinutes} />
                    )}
                    {activeModule === "progress" && (
                      <ProgressTrackerModule user={currentUser} />
                    )}
                    {activeModule === "profile" && (
                      <ProfileModule user={currentUser} onUpdate={handleProfileUpdate} />
                    )}
                    {activeModule === "settings" && (
                      <SettingsModule onReset={handleResetData} />
                    )}
                  </div>

                </div>

                {/* Persistent premium bottom navigation bar */}
                <div className="px-5 py-3.5 bg-white border-t border-slate-200/60 flex justify-between items-center z-30 shadow-[0_-4px_16px_rgba(0,0,0,0.02)]">
                  <button 
                    onClick={() => {
                      setActiveModule("dashboard");
                      setMenuOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1.5 text-[10px] font-bold transition-all focus:outline-none ${activeModule === "dashboard" || ["reading", "writing", "speaking", "listening", "chat", "ocr", "grammar", "vocabulary"].includes(activeModule) ? "text-indigo-600 font-extrabold" : "text-slate-450 hover:text-slate-600"}`}
                  >
                    <Home className="w-4 h-4" />
                    <span>Home</span>
                  </button>

                  <button 
                    onClick={() => {
                      setActiveModule("progress");
                      setMenuOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1.5 text-[10px] font-bold transition-all focus:outline-none ${activeModule === "progress" ? "text-indigo-600 font-extrabold" : "text-slate-450 hover:text-slate-600"}`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Progress</span>
                  </button>

                  <button 
                    onClick={() => {
                      setActiveModule("profile");
                      setMenuOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1.5 text-[10px] font-bold transition-all focus:outline-none ${activeModule === "profile" ? "text-indigo-600 font-extrabold" : "text-slate-450 hover:text-slate-600"}`}
                  >
                    <User className="w-4 h-4" />
                    <span>Profile</span>
                  </button>

                  <button 
                    onClick={() => {
                      setActiveModule("settings");
                      setMenuOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1.5 text-[10px] font-bold transition-all focus:outline-none ${activeModule === "settings" ? "text-indigo-600 font-extrabold" : "text-slate-450 hover:text-slate-600"}`}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </button>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
