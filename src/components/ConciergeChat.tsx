import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, Bot, Sparkles, Loader2, ArrowUpRight } from "lucide-react";
import { ChatMessage } from "../types";

interface ConciergeChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ConciergeChat({ isOpen, onClose }: ConciergeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Suggested questions chips for quick engaging actions
  const suggestionQueries = [
    { label: "Saffron floating purity check?", query: "How do I test if Kashmiri saffron is 100% pure using a water test?" },
    { label: "Why Kashmiri Mamra?", query: "Why are Kashmiri Mamra Almonds better than California ones?" },
    { label: "Paper-shell Walnuts?", query: "Are your Kagzi walnuts actually crackable by hand?" },
    { label: "Air Cargo dispatch?", query: "How does the air shipping route from Srinagar SXR work?" }
  ];

  // Load welcome prompt on first boot
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome-ai",
          sender: "ai",
          text: "Waalaykum as-Salaam! Welcome to Ridwan Kashmiri Dry Fruits Concierge. 🏔️ Direct from the pristine valleys of Kashmir, I am here to guide you through our organic harvests, Pampore saffron metrics, traditional sorting, and shipping logs. How can I enrich your knowledge today?",
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, []);

  // Scroll to bottom whenever messages list grows
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setSending(true);

    try {
      const response = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend })
      });

      if (!response.ok) {
        throw new Error("Temporary cargo signal delay");
      }

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.response || "Indeed, we ensure premium organic quality. Is there any specific variety you wish is detailed?",
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const aiErrorMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: "ai",
        text: "Kashmiri signal poles are experiencing briefly cold winds. But let me reassure you: all our saffron is Pampore graded and nuts are organic harvest! Try asking again shortly.",
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, aiErrorMsg]);
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[90%] sm:w-[420px] h-[550px] bg-white border border-slate-100 rounded-3xl shadow-2xl overflow-hidden flex flex-col font-sans" id="ai-concierge-panel">
      {/* Panel Header */}
      <div className="bg-emerald-900 px-5 py-4 text-white flex items-center justify-between border-b border-emerald-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center border border-amber-305/40 text-emerald-950 font-serif font-black shadow shadow-inner">
            <Bot className="w-5 h-5 stroke-[2.3]" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wide flex items-center gap-1.5">
              Kashmiri AI Concierge
              <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
            </h4>
            <p className="text-[10px] text-emerald-200 font-mono flex items-center gap-1">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-ping shrink-0" />
              Srinagar Server Online
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl hover:bg-emerald-800 text-emerald-150 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Pane */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50/50" ref={scrollRef}>
        {messages.map((msg) => {
          const isAI = msg.sender === "ai";
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 items-start max-w-[85%] ${isAI ? "self-start" : "self-end flex-row-reverse ml-auto"}`}
            >
              {isAI && (
                <div className="w-7 h-7 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 border border-emerald-200 text-emerald-900 font-bold text-xs">
                  RK
                </div>
              )}
              <div
                className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  isAI
                    ? "bg-white border border-slate-100 text-slate-800 shadow"
                    : "bg-emerald-850 text-white shadow-md rounded-tr-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}

        {sending && (
          <div className="flex gap-2.5 items-start max-w-[80%]">
            <div className="w-7 h-7 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 border border-emerald-200 text-emerald-900 font-bold text-xs">
              RK
            </div>
            <div className="p-3 bg-white border border-slate-100 text-slate-500 rounded-2xl shadow flex items-center gap-2 text-xs">
              <Loader2 className="w-3.5 h-3.5 text-emerald-800 animate-spin" />
              Writing answer direct from Kashmir...
            </div>
          </div>
        )}
      </div>

      {/* Quick Suggestions Chips */}
      {messages.length < 3 && (
        <div className="p-3 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto shrink-0 max-w-full select-none no-scrollbar">
          {suggestionQueries.map((su) => (
            <button
              key={su.label}
              onClick={() => handleSendMessage(su.query)}
              className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-205 text-[10px] sm:text-xs font-medium text-slate-600 hover:text-emerald-900 shrink-0 flex items-center gap-0.5 shadow-sm cursor-pointer transition-all"
            >
              {su.label}
              <ArrowUpRight className="w-3 h-3 text-slate-400" />
            </button>
          ))}
        </div>
      )}

      {/* Inputs Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="p-3 bg-white border-t border-slate-100 flex gap-2 shrink-0 items-center"
      >
        <input
          type="text"
          placeholder="Ask about floating tests, Mamra oil, saffron pure grains..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={sending}
          className="flex-grow bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl focus:border-emerald-850 text-xs sm:text-sm focus:bg-white outline-none transition-all"
          required
        />
        <button
          type="submit"
          disabled={!inputText.trim() || sending}
          className="p-3 bg-emerald-900 hover:bg-emerald-800 disabled:opacity-40 text-amber-400 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
