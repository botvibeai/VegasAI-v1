import React, { useState, useRef, useEffect } from "react";
import { Send, Cpu, Bot, User, Trash2, ShieldAlert, Sparkles, HelpCircle } from "lucide-react";
import { ChatMessage } from "../types";
import { playSynthClick, playNeonChime, playLaserSwoosh } from "./AudioEngine";

interface KoralChatbotProps {
  userEmail: string;
  preloadedQuery?: string;
  clearPreloadedQuery?: () => void;
}

export default function KoralChatbot({ userEmail, preloadedQuery, clearPreloadedQuery }: KoralChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "🌌 [Hologram Initialized] Welcome CEO. I am **KORAL-9**, your neural Vegas investment co-pilot. I am securely connected to your Gemini 3.5 Core.\n\nI have complete access to the official Core Knowledge Base, Platform Documentation, and Investment Formulas. Let me know what you want to analyze, or configure!",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [systemError, setSystemError] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  // Intercept incoming preloaded queries from FAQ panel
  useEffect(() => {
    if (preloadedQuery && preloadedQuery.trim()) {
      const runImmediateQuery = async (queryText: string) => {
        setIsSending(true);
        setSystemError(null);
        
        const userMsg: ChatMessage = {
          id: `usr_${Date.now()}`,
          role: "user",
          content: queryText,
          timestamp: new Date().toLocaleTimeString()
        };

        const updatedHistory = [...messages, userMsg];
        setMessages(prev => [...prev, userMsg]);
        
        // Execute reset of parent parameter
        if (clearPreloadedQuery) {
          clearPreloadedQuery();
        }

        try {
          const response = await fetch("/api/gemini/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: updatedHistory.map(m => ({ role: m.role, content: m.content })),
              currentSettings: { userEmail }
            })
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Server returned status ${response.status}`);
          }

          const resJson = await response.json();
          if (resJson.success) {
            playNeonChime();
            setMessages(prev => [...prev, {
              id: `ast_${Date.now()}`,
              role: "assistant",
              content: resJson.reply,
              timestamp: new Date().toLocaleTimeString()
            }]);
          } else {
            throw new Error(resJson.message || "Failed to analyze chat vector.");
          }
        } catch (err: any) {
          console.error("Preloaded chat error:", err);
          setSystemError(err.message || "Static discharge detected on neural matrix. Check secure developer properties.");
        } finally {
          setIsSending(false);
        }
      };

      runImmediateQuery(preloadedQuery);
    }
  }, [preloadedQuery]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isSending) return;

    playSynthClick();
    const userMsgText = inputVal;
    setInputVal("");
    setSystemError(null);

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: userMsgText,
      timestamp: new Date().toLocaleTimeString()
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(prev => [...prev, userMsg]);
    setIsSending(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedHistory.map(m => ({ role: m.role, content: m.content })),
          currentSettings: { userEmail }
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server returned status ${response.status}`);
      }

      const resJson = await response.json();
      if (resJson.success) {
        playNeonChime();
        setMessages(prev => [...prev, {
          id: `ast_${Date.now()}`,
          role: "assistant",
          content: resJson.reply,
          timestamp: new Date().toLocaleTimeString()
        }]);
      } else {
        throw new Error(resJson.message || "Failed to analyze chat vector.");
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      setSystemError(err.message || "Static discharge detected on neural matrix. Please check your Gemini API key.");
    } finally {
      setIsSending(false);
    }
  };

  const clearChat = () => {
    playLaserSwoosh();
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: "🌌 [Hologram Refitted] Conversation cache purged. Standing by for predictive market queries based on our knowledge base.",
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
    setSystemError(null);
  };

  return (
    <div className="bento-card-magenta rounded-xl flex flex-col h-[600px] overflow-hidden relative shadow-[0_0_30px_rgba(255,0,255,0.15)]">
      {/* Glow lines */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-[#ff00ff]" />
      
      {/* Header */}
      <div className="px-5 py-4 bg-black/60 border-b border-[#ff00ff]/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#ff00ff] flex items-center justify-center shadow-[0_0_15px_#ff00ff]">
            <Cpu className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff00ff] text-shadow-pink">KORAL-9</span>
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
            </div>
            <div className="font-mono text-[9px] text-[#00f3ff] uppercase tracking-wider">Holographic Support Chatbot</div>
          </div>
        </div>
        <button
          onClick={clearChat}
          title="Reset conversation neural pathways"
          className="p-2 rounded bg-white/5 border border-white/10 hover:border-[#ff00ff]/50 text-gray-400 hover:text-white transition duration-200"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-[#05050a] via-[#020204] to-black">
        {messages.map(m => (
          <div 
            key={m.id}
            className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              m.role === "user" 
                ? "bg-[#00f3ff]/20 border border-[#00f3ff]/30 text-[#00f3ff]" 
                : "bg-[#ff00ff]/20 border border-[#ff00ff]/30 text-[#ff00ff]"
            }`}>
              {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`rounded-lg p-4 font-sans text-xs sm:text-sm block relative ${
              m.role === "user"
                ? "bg-[#080812] border border-[#00f3ff]/30 text-white rounded-tr-none"
                : "bg-black/40 border border-[#ff00ff]/20 text-gray-200 rounded-tl-none whitespace-pre-wrap"
            }`}>
              {/* Message text */}
              <p className="leading-relaxed">{m.content}</p>
              
              <div className="mt-2 text-[9px] font-mono text-gray-500 text-right">
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-[#ff00ff]/20 border border-[#ff00ff]/30 text-[#ff00ff] flex items-center justify-center">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div className="bg-[#110915] border border-[#ff00ff]/20 rounded rounded-tl-none p-4 font-mono text-xs text-[#ff00ff] flex items-center gap-2 animate-pulse">
              <span>Optimizing neural forecasting grids...</span>
              <span className="w-1.5 h-3 bg-[#ff00ff] inline-block animate-bounce" />
            </div>
          </div>
        )}

        {systemError && (
          <div className="bg-red-950/40 border border-red-500/30 rounded p-4 flex gap-3 text-red-300">
            <ShieldAlert className="w-5 h-5 shrink-0 text-red-400" />
            <div className="font-mono text-xs">
              <div className="font-bold uppercase tracking-wider mb-1">SYSTEM CO-PILOT ERROR</div>
              <div>{systemError}</div>
              <div className="text-[10px] text-gray-500 mt-2">// Ensure you have entered your GEMINI_API_KEY in the Secrets panel.</div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input controls form */}
      <form onSubmit={handleSendMessage} className="p-4 bg-black/60 border-t border-[#ff00ff]/25 flex gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Ask KORAL-9 about ML investment models or system formulas..."
          className="flex-1 px-4 py-3 bg-black border border-white/10 rounded font-sans text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#ff00ff] focus:ring-1 focus:ring-[#ff00ff] transition duration-200"
        />
        <button
          type="submit"
          disabled={!inputVal.trim() || isSending}
          className="px-5 py-3 rounded bg-[#ff00ff] hover:bg-[#ff00ff]/95 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,0,255,0.4)]"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
