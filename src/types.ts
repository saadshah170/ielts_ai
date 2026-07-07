// IELTS AI Study Assistant Global Types

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  targetBand: number; // e.g. 7.5
  preferredLanguage: string; // e.g. "Spanish"
  studyGoalHours: number; // e.g. 2
  dailyStreak: number;
  totalStudyMinutes: number;
  unlockedAchievements: string[];
  isDarkMode: boolean;
  avatarUrl: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  fileAttached?: {
    name: string;
    type: string;
    base64?: string;
  };
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "tfng" | "gap_fill";
  questionText: string;
  options?: string[]; // MCQs have option arrays
  correctAnswer: string;
  explanation: string;
  userAnswer?: string;
  isCorrect?: boolean;
}

export interface ReadingPassageSet {
  title: string;
  passage: string;
  questions: QuizQuestion[];
}

export interface WritingEvaluation {
  overallBand: number;
  criteria: {
    taskAchievement?: { score: number; feedback: string };
    coherenceCohesion: { score: number; feedback: string };
    lexicalResource: { score: number; feedback: string };
    grammaticalRange: { score: number; feedback: string };
  };
  corrections: Array<{
    original: string;
    correction: string;
    rule?: string;
    explanation: string;
  }>;
  vocabularyUpgrades: Array<{
    originalWord: string;
    suggestedWords: string[];
    context: string;
  }>;
  rewriteSuggestion: string;
}

export interface SpeakingEvaluation {
  overallBand: number;
  categories: {
    fluencyCoherence: { score: number; feedback: string };
    lexicalResource: { score: number; feedback: string };
    grammarRangeAccuracy: { score: number; feedback: string };
  };
  fillerWords: string[];
  pronunciationTips: string[];
  positiveFeedback: string;
  developmentalFeedback: string;
}

export interface OcrResult {
  extractedText: string;
  summary: string;
  vocabulary: Array<{
    word: string;
    definition: string;
    synonym: string;
    example: string;
  }>;
  translation: string;
}

export interface GrammarCheckResult {
  isCorrect: boolean;
  correctedText: string;
  errorsCount: number;
  breakdown: Array<{
    segment: string;
    correction: string;
    issueType: string;
    simpleExplanation: string;
  }>;
  improvedAlternative: string;
  ruleHighlight: string;
}

export interface GrammarCorrectionResult {
  original: string;
  corrected: string;
  corrections: Array<{
    original: string;
    correction: string;
    rule: string;
    explanation: string;
  }>;
  explanation: string;
  bandEvaluation: string;
}

export interface VocabWord {
  word: string;
  definition: string;
  synonym: string;
  example: string;
}

export interface VocabularyQuiz {
  title: string;
  questions: Array<{
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

export interface VocabularyWord {
  word: string;
  definition: string;
  level: "Intermediate" | "Advanced" | "Expert";
  synonyms: string[];
  antonyms?: string[];
  pronunciation: string;
  example: string;
}

export interface VocabQuizQuestion {
  id: string;
  type: "synonym" | "fill_in_blank" | "antonym";
  questionText: string;
  options: string[];
  correctAnswer: number; // index of options array (0 to 3)
  explanation: string;
  userSelected?: number;
}

export interface VocabQuizSet {
  wordList: VocabularyWord[];
  quiz: VocabQuizQuestion[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAt?: string;
}

export interface HistoricalTest {
  id: string;
  module: "reading" | "writing" | "speaking" | "listening";
  date: string;
  bandScore: number;
  topicTitle: string;
}
