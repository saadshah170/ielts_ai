import express from "express";
import cors from "cors";
import path from "path";

import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();



// Lazy initialization of Gemini API client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI features will fail.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY", // Fallback to avoid crash at compile/init if undefined, but will fail gracefully on execution
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Model settings and fallback mechanism
const primaryModelName = "gemini-2.5-flash";
const fallbackModelName = "gemini-3.5-flash";

async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}) {
  const ai = getAIClient();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY_MISSING: The GEMINI_API_KEY environment variable is not defined on the server.");
  }

  try {
    console.log(`Attempting content generation with primary model: ${primaryModelName}`);
    const response = await ai.models.generateContent({
      model: primaryModelName,
      contents: params.contents,
      config: params.config,
    });
    return { response, modelUsed: primaryModelName };
  } catch (error: any) {
    console.warn(`Primary model ${primaryModelName} failed or is unavailable. Error: ${error.message || error}`);
    console.log(`Automatically retrying with fallback model: ${fallbackModelName}`);
    try {
      const response = await ai.models.generateContent({
        model: fallbackModelName,
        contents: params.contents,
        config: params.config,
      });
      return { response, modelUsed: fallbackModelName };
    } catch (fallbackError: any) {
      console.error(`Fallback model ${fallbackModelName} also failed. Error:`, fallbackError);
      throw new Error(`AI generation failed. Primary model error: ${error.message || error}. Fallback model error: ${fallbackError.message || fallbackError}`);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(cors());
  const PORT = Number(process.env.PORT) || 3000;

  // Set payload limits for base64 camera image uploads
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ limit: "25mb", extended: true }));

  // API HEALTH CHECK
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // 0. MODEL STATUS & CONNECTION TEST
  app.post("/api/gemini/test-connection", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ 
          status: "failed", 
          error: "API key is not loaded. Please configure GEMINI_API_KEY in the environment settings." 
        });
      }

      // Test model connection by running a simple generation
      const { response, modelUsed } = await generateContentWithFallback({
        contents: "Please reply with a 1-word response: Connected.",
        config: {
          systemInstruction: "Keep responses minimal.",
          temperature: 0.1,
        }
      });

      if (response && response.text) {
        return res.json({
          status: "connected",
          modelUsed,
          text: response.text.trim(),
          time: new Date().toISOString()
        });
      } else {
        throw new Error("No text response received from Gemini.");
      }
    } catch (error: any) {
      console.error("Test Connection API Error:", error);
      return res.status(500).json({
        status: "failed",
        error: error.message || "Failed to establish secure connection with Gemini."
      });
    }
  });

  // 1. GENERAL DYNAMIC AI CHAT & DOCUMENT CHAT
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, history, fileData } = req.body;
      const ai = getAIClient();

      let contents: any[] = [];
      
      // Parse dialogue history
      if (history && Array.isArray(history)) {
        history.forEach((msg: any) => {
          contents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.content }]
          });
        });
      }

      const parts: any[] = [];
      
      // Handle file attachments (PDF/Images)
      if (fileData && fileData.base64 && fileData.mimeType) {
        parts.push({
          inlineData: {
            mimeType: fileData.mimeType,
            data: fileData.base64.split(",")[1] || fileData.base64
          }
        });
        parts.push({ text: `Analyze the attached file and help with this query: ${message}` });
      } else {
        parts.push({ text: message });
      }

      contents.push({
        role: "user",
        parts: parts
      });

      const { response } = await generateContentWithFallback({
        contents: contents,
        config: {
          systemInstruction: "You are an expert IELTS AI Tutor helping students prepare for the IELTS exam. Keep responses helpful, structured, clear, and highly focused on improving English proficiency, grammar, and exam strategies. Use markdown formatting to make your feedback scannable and beautiful.",
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Chat API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI response" });
    }
  });

  // 2. READING PASSAGE & QUESTION GENERATOR
  app.post("/api/gemini/reading/generate", async (req, res) => {
    try {
      const { topic, difficulty, type } = req.body; // type: Academic or General
      const ai = getAIClient();

      const prompt = `Generate a high-quality IELTS ${type} Reading passage on the topic of "${topic || "climate science/history/technology"}". 
      Target difficulty level: ${difficulty || "Medium"}.
      
      Return a complete IELTS practice set in JSON format with:
      - title: Passage title
      - passage: A robust 500-700 word reading passage.
      - questions: An array of 5 practice questions matching standard IELTS formats (MCQs, True/False/Not Given, or Fill in the Blanks).
      
      Each question in the array must have:
      - id: unique string ID
      - type: 'mcq' | 'tfng' | 'gap_fill'
      - questionText: The test question
      - options: array of strings (required for mcq, optional otherwise)
      - correctAnswer: The correct string answer (e.g., 'A', 'True', or specific word for gap fill)
      - explanation: Detailed AI explanation of why this is correct and where in the passage to find it.`;

      const { response } = await generateContentWithFallback({
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              passage: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    questionText: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    correctAnswer: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["id", "type", "questionText", "correctAnswer", "explanation"]
                }
              }
            },
            required: ["title", "passage", "questions"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Reading API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate reading material" });
    }
  });

  // 3. WRITING EVALUATION MODULE
  app.post("/api/gemini/writing/evaluate", async (req, res) => {
    try {
      const { essay, taskType, prompt } = req.body; // taskType: "task1" or "task2"
      const ai = getAIClient();

      const instruction = `Evaluate the following IELTS Writing ${taskType === "task1" ? "Task 1 (Report/Letter)" : "Task 2 (Essay)"} response. 
      The essay prompt was: "${prompt || "Analyze the advantages and disadvantages."}".
      
      Provide a highly detailed IELTS-compliant grading and review. Be rigorous, simulating a real IELTS examiner.
      
      Return the evaluation in JSON format containing:
      - overallBand: A single floating-point number representing predicted Band score (0.0 to 9.0 in half steps).
      - criteria: An object containing individual category feedback (score, detailed Feedback, examples) for:
        * taskResponse (for Task 2) or taskAchievement (for Task 1)
        * coherenceCohesion
        * lexicalResource (vocabulary)
        * grammaticalRange
      - corrections: An array of detected sentence errors, each with:
        * original: The original sentence
        * correction: The suggested correction
        * rule: The grammar/style rule violated
        * explanation: Simple explanation
      - vocabularyUpgrades: An array of vocabulary improvements:
        * originalWord: Simple word used
        * suggestedWords: Array of advanced academic/idiomatic synonyms
        * context: Usage example
      - rewriteSuggestion: A high-scoring model answer rewrite (Band 9.0 level) of the essay.`;

      const { response } = await generateContentWithFallback({
        contents: [
          { text: instruction },
          { text: `STUDENT'S ESSAY:\n\n${essay}` }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallBand: { type: Type.NUMBER },
              criteria: {
                type: Type.OBJECT,
                properties: {
                  taskAchievement: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  },
                  coherenceCohesion: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  },
                  lexicalResource: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  },
                  grammaticalRange: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  }
                },
                required: ["coherenceCohesion", "lexicalResource", "grammaticalRange"]
              },
              corrections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    correction: { type: Type.STRING },
                    rule: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["original", "correction", "explanation"]
                }
              },
              vocabularyUpgrades: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalWord: { type: Type.STRING },
                    suggestedWords: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    context: { type: Type.STRING }
                  },
                  required: ["originalWord", "suggestedWords", "context"]
                }
              },
              rewriteSuggestion: { type: Type.STRING }
            },
            required: ["overallBand", "criteria", "corrections", "vocabularyUpgrades", "rewriteSuggestion"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Writing API Error:", error);
      res.status(500).json({ error: error.message || "Failed to evaluate writing essay" });
    }
  });

  // 4. SPEAKING MODULE EVALUATION (TRANSCRIPT PRONUNCIATION / SPEECH EVALUATOR)
  app.post("/api/gemini/speaking/evaluate", async (req, res) => {
    try {
      const { transcript, topic } = req.body;
      const ai = getAIClient();

      const prompt = `You are a certified IELTS Speaking Examiner. Evaluate the following spoken transcript for a practice session on the topic: "${topic || "Your favorite book or hobbies"}".
      
      Analyze the transcript for fluency, grammar accuracy, academic vocabulary, and pronunciation potential indicators (highlighting filler words like 'um', 'ah', 'like', 'you know').
      
      Return a JSON object containing:
      - overallBand: A single floating-point predicted score (0.0 to 9.0).
      - categories: An object containing individual scores and feedback for:
        * fluencyCoherence (score & feedback)
        * lexicalResource (score & feedback)
        * grammarRangeAccuracy (score & feedback)
      - fillerWords: Array of strings (filler words used, e.g., ['like', 'um'])
      - pronunciationTips: Array of pronunciation/word-stress tips based on phonetic patterns
      - positiveFeedback: Highlights of what they did well
      - developmentalFeedback: Structured coaching pointers on how to improve this answer to reach a Band 8.5/9.0.`;

      const { response } = await generateContentWithFallback({
        contents: [
          { text: prompt },
          { text: `STUDENT'S TRANSCRIPT:\n\n${transcript}` }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallBand: { type: Type.NUMBER },
              categories: {
                type: Type.OBJECT,
                properties: {
                  fluencyCoherence: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  },
                  lexicalResource: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  },
                  grammarRangeAccuracy: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"]
                  }
                },
                required: ["fluencyCoherence", "lexicalResource", "grammarRangeAccuracy"]
              },
              fillerWords: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              pronunciationTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              positiveFeedback: { type: Type.STRING },
              developmentalFeedback: { type: Type.STRING }
            },
            required: ["overallBand", "categories", "fillerWords", "pronunciationTips", "positiveFeedback", "developmentalFeedback"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Speaking API Error:", error);
      res.status(500).json({ error: error.message || "Failed to evaluate speaking response" });
    }
  });

  // 5. CAMERA SCAN / OCR TEXT EXTRACTOR & DYNAMIC EXPLAINER
  app.post("/api/gemini/ocr/extract", async (req, res) => {
    try {
      const { base64Image, language } = req.body; // base64Image has data url structure
      const ai = getAIClient();

      if (!base64Image) {
        return res.status(400).json({ error: "No image payload supplied." });
      }

      // Strip metadata if present
      const base64Data = base64Image.split(",")[1] || base64Image;

      const prompt = `Analyze this image which is a photo of a textbook, article, or handwritten text. 
      Perform high-quality OCR to extract all readable English text.
      
      Generate a JSON package with:
      - extractedText: The clean OCR-extracted text.
      - summary: A 2-sentence summary of the text.
      - vocabulary: An array of 4 challenging IELTS-level words found in the text, each with:
        * word: The word
        * definition: Accurate meaning
        * synonym: Easy synonym
        * example: Simple usage sentence
      - translation: A translation of the summary into ${language || "Spanish"} (the student's preferred language).`;

      const imagePart = {
        inlineData: {
          mimeType: "image/jpeg", // general fall-back
          data: base64Data
        }
      };

      const { response } = await generateContentWithFallback({
        contents: [imagePart, { text: prompt }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extractedText: { type: Type.STRING },
              summary: { type: Type.STRING },
              vocabulary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    definition: { type: Type.STRING },
                    synonym: { type: Type.STRING },
                    example: { type: Type.STRING }
                  },
                  required: ["word", "definition", "synonym"]
                }
              },
              translation: { type: Type.STRING }
            },
            required: ["extractedText", "summary", "vocabulary", "translation"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("OCR API Error:", error);
      res.status(500).json({ error: error.message || "Failed to parse image and extract text" });
    }
  });

  // 6. GRAMMAR ASSISTANT / SENTENCE CORRECTOR
  app.post("/api/gemini/grammar/correct", async (req, res) => {
    try {
      const { text } = req.body;
      const ai = getAIClient();

      const prompt = `Analyze this English text or sentence for grammatical correctness, spelling, punctuation, and academic style.
      Provide a constructive correction and deep linguistic insight.
      
      Return a JSON structure:
      - isCorrect: boolean (true if perfectly flawless, false otherwise)
      - correctedText: The corrected version of the text
      - errorsCount: Number of distinct issues found
      - breakdown: Array of specific errors:
        * segment: The problematic part
        * correction: The correction for that segment
        * issueType: 'grammar' | 'spelling' | 'punctuation' | 'style'
        * simpleExplanation: Easy explanation of the grammatical rule violated
      - improvedAlternative: A more formal/academic version of the sentence to boost writing band score.
      - ruleHighlight: A general English rule to remember based on this error.`;

      const { response } = await generateContentWithFallback({
        contents: [
          { text: prompt },
          { text: `USER'S INPUT:\n\n${text}` }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              correctedText: { type: Type.STRING },
              errorsCount: { type: Type.INTEGER },
              breakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    segment: { type: Type.STRING },
                    correction: { type: Type.STRING },
                    issueType: { type: Type.STRING },
                    simpleExplanation: { type: Type.STRING }
                  },
                  required: ["segment", "correction", "simpleExplanation"]
                }
              },
              improvedAlternative: { type: Type.STRING },
              ruleHighlight: { type: Type.STRING }
            },
            required: ["isCorrect", "correctedText", "errorsCount", "breakdown", "improvedAlternative", "ruleHighlight"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Grammar API Error:", error);
      res.status(500).json({ error: error.message || "Failed to check grammar" });
    }
  });

  // 7. VOCABULARY GENERATOR & CHALLENGE QUIZ
  app.post("/api/gemini/vocabulary/quiz", async (req, res) => {
    try {
      const { topic, count } = req.body;
      const ai = getAIClient();

      const prompt = `Generate a set of ${count || 5} IELTS vocabulary practice cards and associated dynamic quiz questions on the topic of "${topic || "Abstract Academic Themes"}".
      
      Return a JSON package:
      - wordList: Array of IELTS-level vocabulary words with:
        * word: The English word
        * definition: Meaning
        * level: 'Intermediate' | 'Advanced' | 'Expert'
        * synonyms: Array of synonyms
        * antonyms: Array of antonyms
        * pronunciation: Phonetic spelling
        * example: Usage sentence in IELTS style
      - quiz: Array of quiz questions based on the vocabulary words:
        * id: string
        * type: 'synonym' | 'fill_in_blank' | 'antonym'
        * questionText: The quiz question
        * options: array of 4 choices
        * correctAnswer: The index of correct answer in the options array (0 to 3)
        * explanation: Simple explanation`;

      const { response } = await generateContentWithFallback({
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              wordList: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    definition: { type: Type.STRING },
                    level: { type: Type.STRING },
                    synonyms: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    antonyms: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    pronunciation: { type: Type.STRING },
                    example: { type: Type.STRING }
                  },
                  required: ["word", "definition", "level", "synonyms", "pronunciation"]
                }
              },
              quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    questionText: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    correctAnswer: { type: Type.INTEGER },
                    explanation: { type: Type.STRING }
                  },
                  required: ["id", "type", "questionText", "options", "correctAnswer", "explanation"]
                }
              }
            },
            required: ["wordList", "quiz"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Vocabulary API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate vocabulary quiz" });
    }
  });

  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC FILE SERVING
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IELTS AI Study Assistant Express Server running on http://localhost:${PORT}`);
  });
}

startServer();
