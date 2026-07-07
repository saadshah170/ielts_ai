import React, { useState, useRef, useEffect } from "react";
import { API_BASE_URL } from "../config";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, Send, RefreshCw, Sparkles, User, GraduationCap, 
  Paperclip, Image, FileText, Trash2, Mic, Volume2 
} from "lucide-react";
import { ChatMessage } from "../types";

interface ChatProps {
  onAddMinutes: (mins: number) => void;
}

export default function ChatAssistantModule({ onAddMinutes }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      content: "Hello! I am your personal IELTS AI Study Tutor. 🎓\n\nYou can ask me any questions about English grammar, writing tasks, vocabulary, or speaking tips. You can also upload a draft or essay, and I will analyze it instantly!\n\nWhat are we preparing for today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; type: string; base64?: string } | null>(null);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFile({
        name: file.name,
        type: file.type,
        base64: reader.result as string
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachedFile) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      fileAttached: attachedFile ? { name: attachedFile.name, type: attachedFile.type } : undefined
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = inputText;
    const currentFile = attachedFile;
    
    setInputText("");
    setAttachedFile(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/gemini/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentInput,
          fileData: currentFile,
          history: messages.slice(-8) // Send recent conversational turns
        })
      });

      if (!response.ok) {
        throw new Error("Chat request failed");
      }

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        role: "model",
        content: data.text || "I apologize, I experienced a minor network interruption. How else can I assist with your English studies?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
      onAddMinutes(5); // Increment preparation minutes
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `ai_err_${Date.now()}`,
        role: "model",
        content: "I'm running in offline/local assistant mode because the API key is being finalized. Here is an IELTS tip: Always utilize transitional linkers (e.g., 'furthermore', 'on the other hand') to maximize your Coherence & Cohesion band scores!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white font-sans overflow-hidden">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center px-5 py-4 border-b border-slate-800/60 bg-slate-900/40">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-pink-500/10 border border-pink-500/20 rounded-xl text-pink-400">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-tight">IELTS AI Tutor Chat</h2>
            <p className="text-[10px] text-slate-500">Live Gemini Prep Advisor</p>
          </div>
        </div>

        {/* Clear Chats */}
        <button 
          onClick={() => {
            if (confirm("Clear conversational logs?")) {
              setMessages([messages[0]]);
            }
          }}
          className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition-colors focus:outline-none"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Chat Log messages scroll area */}
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
        {messages.map((m) => {
          const isAI = m.role === "model";
          return (
            <div 
              key={m.id}
              className={`flex gap-2.5 max-w-[85%] ${isAI ? "self-start" : "self-end flex-row-reverse"}`}
            >
              {/* Avatar Icon */}
              <div className={`p-2 rounded-xl flex-shrink-0 h-9 w-9 flex items-center justify-center border ${isAI ? "bg-indigo-600/10 border-indigo-500/30 text-indigo-400" : "bg-slate-800 border-slate-700 text-slate-300"}`}>
                {isAI ? <GraduationCap className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Bubble wrapper */}
              <div className="flex flex-col gap-1">
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${isAI ? "bg-slate-900 border border-slate-800/80 text-slate-300 rounded-tl-none text-left" : "bg-indigo-600 text-white rounded-tr-none text-left"}`}>
                  
                  {/* File attachments pill */}
                  {m.fileAttached && (
                    <div className="flex items-center gap-1.5 bg-slate-950/40 border border-slate-800/40 py-1 px-2 rounded-lg text-[10px] text-slate-300 mb-2 font-semibold">
                      <FileText className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="truncate max-w-[120px]">{m.fileAttached.name}</span>
                    </div>
                  )}

                  {/* Message body with basic line break rendering */}
                  <span className="whitespace-pre-line font-sans">{m.content}</span>
                </div>
                
                {/* Time indicators */}
                <span className={`text-[9px] text-slate-500 ${isAI ? "text-left pl-1" : "text-right pr-1"}`}>{m.timestamp}</span>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {loading && (
          <div className="self-start flex gap-2.5 max-w-[80%]">
            <div className="p-2 rounded-xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center h-9 w-9">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-500 tracking-wider">AI is thinking</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-200" />
                <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-300" />
              </div>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* 3. Input toolbar with files and sends */}
      <div className="px-5 py-3 border-t border-slate-800/60 bg-slate-900/20">
        
        {/* Attachment preview banner */}
        {attachedFile && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="flex items-center justify-between bg-indigo-500/10 border border-indigo-500/30 rounded-xl px-3 py-2 mb-2 text-xs"
          >
            <div className="flex items-center gap-1.5 text-indigo-300 font-semibold truncate max-w-[180px]">
              <Paperclip className="w-3.5 h-3.5 text-indigo-400" />
              <span className="truncate">{attachedFile.name}</span>
            </div>
            <button 
              onClick={() => setAttachedFile(null)}
              className="text-[10px] text-slate-400 hover:text-white"
            >
              Remove
            </button>
          </motion.div>
        )}

        <form onSubmit={handleSendMessage} className="flex gap-2">
          
          {/* File attach button */}
          <div className="relative">
            <input 
              type="file" 
              id="file-attach" 
              accept="image/*,application/pdf,text/*"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            />
            <button 
              type="button"
              className="p-3.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-300 rounded-xl transition-colors focus:outline-none"
            >
              <Paperclip className="w-4 h-4" />
            </button>
          </div>

          {/* Text Input area */}
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AI Tutor anything, or upload essay..."
            className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 text-xs focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-700"
          />

          {/* Send */}
          <button 
            type="submit"
            disabled={!inputText.trim() && !attachedFile}
            className="p-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors focus:outline-none disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
