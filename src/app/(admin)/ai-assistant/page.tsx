"use client";

import React, { useState } from "react";
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react";

export default function AIAssistantPage() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMessage = query;
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setQuery("");
    setIsLoading(true);

    try {
      // In a real app, this would call a server action or API route
      const response = await fetch("/api/ai/query", {
        method: "POST",
        body: JSON.stringify({ query: userMessage }),
        headers: { "Content-Type": "application/json" }
      });
      const data = await response.json();
      
      setMessages(prev => [...prev, { role: "ai", content: data.answer }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: "ai", content: "Lỗi hệ thống. Vui lòng thử lại sau." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 flex items-center gap-3">
        <div className="p-2 bg-blue-600 rounded-lg text-white">
          <Sparkles size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Rice Intelligence</h1>
          <p className="text-xs text-slate-500">Powered by Gemini 2.5 Flash</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-slate-400">
            <Bot size={48} className="opacity-20" />
            <p className="max-w-xs text-sm">
              Hãy hỏi tôi về doanh thu, tồn kho hoặc hiệu suất của các CTV. 
              Ví dụ: "Top 5 CTV có doanh thu cao nhất tháng này là ai?"
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 ${msg.role === "ai" ? "flex-row" : "flex-row-reverse"}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === "ai" ? "bg-blue-100 text-blue-600" : "bg-slate-800 text-white"}`}>
              {msg.role === "ai" ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${msg.role === "ai" ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200" : "bg-blue-600 text-white"}`}>
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center animate-pulse">
              <Bot size={16} />
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-2xl">
              <Loader2 className="animate-spin text-slate-400" size={16} />
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-slate-100 dark:border-slate-800">
        <div className="relative">
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Đặt câu hỏi về hệ thống..."
            className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
