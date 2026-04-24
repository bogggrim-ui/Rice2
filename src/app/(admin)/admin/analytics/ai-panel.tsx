"use client";

import React, { useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import { Sparkles, Send, BrainCircuit, Activity } from "lucide-react";
import { askAIInsight } from "@/app/actions/analytics";

interface AIPanelProps {
  summary: any;
  autoInsights: { insights: string[], recommendations: string[] };
  timeSeries: any[];
}

export function AIIntelligencePanel({ summary, autoInsights, timeSeries }: AIPanelProps) {
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<{ q: string; a: string }[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [prediction, setPrediction] = useState<number | null>(null);

  // TensorFlow.js Prediction Logic
  useEffect(() => {
    async function runPrediction() {
      if (!timeSeries || timeSeries.length < 5) return;

      try {
        // Simple Linear Regression: x = index, y = revenue
        const xs = tf.tensor1d(timeSeries.map((_, i) => i));
        const ys = tf.tensor1d(timeSeries.map(d => d.value));

        // Create a simple model
        const model = tf.sequential();
        model.add(tf.layers.dense({ units: 1, inputShape: [1] }));
        model.compile({ loss: 'meanSquaredError', optimizer: 'sgd' });

        // Train for a few epochs
        await model.fit(xs, ys, { epochs: 100, verbose: 0 });

        // Predict next value
        const nextX = tf.tensor1d([timeSeries.length]);
        const result = model.predict(nextX) as tf.Tensor;
        const predictedVal = (await result.data())[0];
        
        setPrediction(Math.max(0, predictedVal));
        
        // Clean up tensors
        xs.dispose();
        ys.dispose();
        nextX.dispose();
        result.dispose();
      } catch (e) {
        console.error("TF.js Error:", e);
      }
    }

    runPrediction();
  }, [timeSeries]);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setIsAsking(true);
    try {
      const answer = await askAIInsight(question, summary);
      setChatHistory([...chatHistory, { q: question, a: answer }]);
      setQuestion("");
    } catch (e) {
      console.error(e);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* AI Insights & Recommendations */}
      <div className="ai-panel">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/20 rounded-lg">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black">AI Insights & Khuyến Nghị</h2>
            <p className="text-white/70 text-xs font-bold uppercase tracking-wider">Phân tích bởi Gemini Intelligence</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-black flex items-center gap-2">
              <BrainCircuit size={16} /> INSIGHTS
            </h3>
            <div className="ai-insight-list">
              {autoInsights.insights.map((insight, i) => (
                <div key={i} className="ai-insight-item">{insight}</div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-black flex items-center gap-2">
              <Activity size={16} /> KHUYẾN NGHỊ
            </h3>
            <div className="ai-insight-list">
              {autoInsights.recommendations.map((rec, i) => (
                <div key={i} className="ai-insight-item border-amber-400/30 bg-amber-400/10">
                  {rec}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ML Prediction via TF.js */}
        {prediction !== null && (
          <div className="mt-8 pt-8 border-t border-white/20">
            <div className="flex items-center gap-4 bg-black/20 p-6 rounded-2xl border border-white/10">
              <div className="p-3 bg-indigo-500 rounded-xl shadow-lg">
                <BrainCircuit className="text-white" size={24} />
              </div>
              <div>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest">Dự báo ML (TensorFlow.js)</p>
                <h3 className="text-xl font-black">
                  Doanh thu dự kiến kỳ tới: <span className="text-indigo-300">{Math.round(prediction).toLocaleString()}đ</span>
                </h3>
                <p className="text-[11px] text-white/50 italic mt-1">* Dựa trên thuật toán Hồi quy Tuyến tính chạy trực tiếp tại trình duyệt.</p>
              </div>
            </div>
          </div>
        )}

        {/* Chat Interface */}
        <div className="mt-8 pt-8 border-t border-white/20">
          <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto mb-6 pr-2">
            {chatHistory.map((item, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="self-end bg-white/10 p-3 rounded-2xl rounded-tr-none text-sm max-w-[80%] border border-white/10">
                  {item.q}
                </div>
                <div className="self-start bg-white p-4 rounded-2xl rounded-tl-none text-sm text-slate-800 max-w-[90%] shadow-lg">
                  {item.a}
                </div>
              </div>
            ))}
            {isAsking && (
              <div className="self-start bg-white/10 p-4 rounded-2xl rounded-tl-none text-sm flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-75" />
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-150" />
              </div>
            )}
          </div>

          <div className="ai-chat-input">
            <input 
              type="text" 
              placeholder="Hỏi AI về bất kỳ dữ liệu nào... (ví dụ: 'Khu vực nào bán chạy nhất?')" 
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
              disabled={isAsking}
            />
            <button className="ai-chat-btn flex items-center gap-2" onClick={handleAsk} disabled={isAsking}>
              {isAsking ? "Đang nghĩ..." : <><Send size={18} /> Gửi</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
