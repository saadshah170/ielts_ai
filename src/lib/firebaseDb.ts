import { db } from "./firebase";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  orderBy, 
  deleteDoc 
} from "firebase/firestore";
import { UserProfile, HistoricalTest, VocabWord } from "../types";

// User Profile CRUD Operations
export async function saveUserProfile(userId: string, profile: UserProfile): Promise<void> {
  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    localStorage.setItem(`local_user_profile_${userId || "guest_user"}`, JSON.stringify(profile));
    return;
  }
  try {
    const userRef = doc(db, "users", userId);
    await setDoc(userRef, {
      ...profile,
      id: userId // Ensure id matches the auth uid
    }, { merge: true });
  } catch (error) {
    console.error("Error saving user profile to Firestore:", error);
    throw error;
  }
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    const local = localStorage.getItem(`local_user_profile_${userId || "guest_user"}`);
    return local ? JSON.parse(local) : null;
  }
  try {
    const userRef = doc(db, "users", userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile from Firestore:", error);
    throw error;
  }
}

// Study Session / Test Log CRUD Operations
export async function saveStudySession(
  userId: string, 
  session: { module: "reading" | "writing" | "speaking" | "listening"; bandScore: number; topicTitle: string; durationMinutes: number }
): Promise<HistoricalTest> {
  const sessionId = `sess_${Date.now()}`;
  const historicalTest: HistoricalTest = {
    id: sessionId,
    module: session.module,
    date: new Date().toISOString(),
    bandScore: session.bandScore,
    topicTitle: session.topicTitle
  };

  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    const key = `local_sessions_${userId || "guest_user"}`;
    const localSessions = JSON.parse(localStorage.getItem(key) || "[]");
    localSessions.push(historicalTest);
    localStorage.setItem(key, JSON.stringify(localSessions));
    return historicalTest;
  }

  try {
    const sessionRef = doc(db, "users", userId, "sessions", sessionId);
    await setDoc(sessionRef, historicalTest);
    return historicalTest;
  } catch (error) {
    console.error("Error saving study session to Firestore:", error);
    throw error;
  }
}

export async function getUserStudySessions(userId: string): Promise<HistoricalTest[]> {
  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    const key = `local_sessions_${userId || "guest_user"}`;
    const localSessions = JSON.parse(localStorage.getItem(key) || "[]");
    return localSessions.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
  try {
    const sessionsCol = collection(db, "users", userId, "sessions");
    // Sort chronologically using Firestore query if needed, or sort in-memory to prevent indexes missing issues initially
    const snap = await getDocs(sessionsCol);
    const sessions: HistoricalTest[] = [];
    snap.forEach((d) => {
      sessions.push(d.data() as HistoricalTest);
    });
    // Sort in descending order of date (most recent first)
    return sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (error) {
    console.error("Error loading user study sessions from Firestore:", error);
    return [];
  }
}

// Vocabulary Word CRUD Operations
export interface SavedWord extends VocabWord {
  id: string;
  savedAt: string;
}

export async function saveVocabularyWord(userId: string, word: VocabWord): Promise<SavedWord> {
  const wordId = `word_${word.word.toLowerCase().replace(/[^a-z]/g, "")}`;
  const savedWord: SavedWord = {
    id: wordId,
    word: word.word,
    definition: word.definition,
    synonym: word.synonym,
    example: word.example,
    savedAt: new Date().toISOString()
  };

  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    const key = `local_vocab_${userId || "guest_user"}`;
    const localVocab = JSON.parse(localStorage.getItem(key) || "[]");
    localVocab.push(savedWord);
    localStorage.setItem(key, JSON.stringify(localVocab));
    return savedWord;
  }

  try {
    const wordRef = doc(db, "users", userId, "vocabulary", wordId);
    await setDoc(wordRef, savedWord);
    return savedWord;
  } catch (error) {
    console.error("Error saving vocabulary word to Firestore:", error);
    throw error;
  }
}

export async function getUserVocabularyWords(userId: string): Promise<SavedWord[]> {
  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    const key = `local_vocab_${userId || "guest_user"}`;
    const localVocab = JSON.parse(localStorage.getItem(key) || "[]");
    return localVocab.sort((a: any, b: any) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
  }
  try {
    const vocabCol = collection(db, "users", userId, "vocabulary");
    const snap = await getDocs(vocabCol);
    const words: SavedWord[] = [];
    snap.forEach((d) => {
      words.push(d.data() as SavedWord);
    });
    return words.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
  } catch (error) {
    console.error("Error loading saved vocabulary words:", error);
    return [];
  }
}

export async function deleteVocabularyWord(userId: string, wordId: string): Promise<void> {
  if (!userId || userId.startsWith("local_") || userId === "guest_user") {
    const key = `local_vocab_${userId || "guest_user"}`;
    const localVocab = JSON.parse(localStorage.getItem(key) || "[]");
    const filtered = localVocab.filter((w: any) => w.id !== wordId);
    localStorage.setItem(key, JSON.stringify(filtered));
    return;
  }
  try {
    const wordRef = doc(db, "users", userId, "vocabulary", wordId);
    await deleteDoc(wordRef);
  } catch (error) {
    console.error("Error deleting vocabulary word:", error);
    throw error;
  }
}
