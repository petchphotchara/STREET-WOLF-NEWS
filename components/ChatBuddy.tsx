
import React, { useState, useEffect, useRef } from 'react';
import { Chat, GenerateContentResponse } from "@google/genai";
import { createChatSession } from '../services/geminiService';
import { ChatMessage, NewsItem, MarketReport } from '../types';
import { X, Send, Sparkles, Zap } from 'lucide-react';

interface ChatBuddyProps {
  isOpen: boolean;
  onClose: () => void;
  contextNews?: NewsItem | null;
  currentReport?: MarketReport | null;
}

const GENERAL_SUGGESTIONS = [
  "Global Market Sentiment? 🌍",
  "Any Hidden Gems? 💎",
  "Crypto Market Check 🪙",
  "Is Tech Overvalued? 📉"
];

const CONTEXT_SUGGESTIONS = [
  "Explain like I'm 15 🍼",
  "Why is this important? 🚨",
  "Bullish or Bearish? 🐂/🐻",
  "What are the risks? ⚠️"
];

// Helper to format text with custom styling
const renderMessageText = (text: string) => {
    return text.split('\n').map((line, i) => {
        // 1. Handle Bullet Points ( - or * at start)
        const trimmed = line.trim();
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ');
        let content = line;
        
        if (isBullet) {
            // Remove the bullet marker
            content = trimmed.replace(/^[-*•]\s+/, '');
        }

        // 2. Parse Bold (**text**) and Italic (*text*) and Underline (__text__)
        // Regex splits by keeping delimiters so we can map them
        const parts = content.split(/(\*\*.*?\*\*|\*.*?\*|__.*?__)/g);

        const formattedContent = parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index} className="font-bold text-blue-700 dark:text-cyber-cyan/90">{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('__') && part.endsWith('__')) {
                return <u key={index} className="decoration-blue-500 underline-offset-4">{part.slice(2, -2)}</u>;
            }
            if (part.startsWith('*') && part.endsWith('*')) {
                return <em key={index} className="italic text-slate-600 dark:text-slate-300">{part.slice(1, -1)}</em>;
            }
            return part;
        });

        if (content.trim() === '') return <div key={i} className="h-2"></div>;

        return (
            <div key={i} className={`leading-relaxed ${isBullet ? 'flex gap-2 pl-1 mb-1' : 'mb-1'}`}>
                {isBullet && <span className="text-blue-500 dark:text-cyber-cyan mt-1.5 w-1.5 h-1.5 rounded-full bg-current shrink-0 block"></span>}
                <div className={isBullet ? 'flex-1' : ''}>{formattedContent}</div>
            </div>
        );
    });
};

const ChatBuddy: React.FC<ChatBuddyProps> = ({ isOpen, onClose, contextNews, currentReport }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  // Initialize Chat Session once
  useEffect(() => {
    if (!initialized.current) {
        // Build Context String
        let contextString = '';
        if (currentReport) {
            contextString = `Active Topic: ${currentReport.topic}\nSummary: ${currentReport.summary}\n`;
            if (currentReport.marketStatus) {
                contextString += `Price: ${currentReport.marketStatus.price} (${currentReport.marketStatus.change})\n`;
            }
        }

        const session = createChatSession(contextString);
        setChat(session);
        setMessages([
            { role: 'model', text: "Hey! I'm your Wall Street Buddy. What's on your mind? 🐺\n\nI can break down charts or tell you if a stock is a value trap." }
        ]);
        initialized.current = true;
    }
  }, [currentReport]); // Re-init if report changes significantly? Actually usually we want persistent chat, but if report changes we might want to update context. For now, init once.

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, loading]);

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;
    if (!textToSend.trim() || !chat) return;

    if (!manualText) setInput('');
    setLoading(true);

    // Optimistic UI update
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);

    try {
        let finalPrompt = textToSend;
        
        // Append context if it's the first message about this context or if explicitly referenced
        if (contextNews) {
            finalPrompt = `[Context: User is asking about this news item: Headline: "${contextNews.headline}". What: "${contextNews.what}". Why: "${contextNews.why}"]\n\nUser Question: ${textToSend}`;
        }

        const result: GenerateContentResponse = await chat.sendMessage({ message: finalPrompt });
        const responseText = result.text || "Sorry, I lost the connection to the floor. Try again.";

        setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
        console.error("Chat Error", error);
        setMessages(prev => [...prev, { role: 'model', text: "Market interference... signal lost. Please try again." }]);
    } finally {
        setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] md:z-50 md:inset-auto md:bottom-24 md:right-8 md:w-96 md:h-[600px] md:max-h-[80vh] flex flex-col rounded-none md:rounded-2xl overflow-hidden shadow-2xl animate-slideUp
                    bg-white border border-slate-200
                    dark:bg-[#0b0c15] dark:border-slate-700 dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        
        {/* Header */}
        <div className="p-4 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                     <Sparkles size={16} className="text-white" />
                </div>
                <div>
                    <h3 className="font-cyber font-bold text-slate-900 dark:text-white text-sm">WALL STREET BUDDY</h3>
                    <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">ONLINE</span>
                    </div>
                </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                <X size={20} />
            </button>
        </div>

        {/* Context Banner */}
        {contextNews && (
            <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-900/50 flex items-start gap-2 shrink-0">
                <Zap size={14} className="text-blue-600 dark:text-cyber-cyan mt-1 shrink-0" />
                <div>
                    <p className="text-[10px] font-bold text-blue-600 dark:text-cyber-cyan uppercase">Discussing</p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-1">{contextNews.headline}</p>
                </div>
            </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-black/20 custom-scrollbar">
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm
                                    ${msg.role === 'user' 
                                        ? 'bg-blue-600 text-white rounded-br-none' 
                                        : 'bg-white border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 rounded-bl-none shadow-sm'
                                    }`}>
                        {msg.role === 'model' ? renderMessageText(msg.text) : <span className="whitespace-pre-wrap">{msg.text}</span>}
                    </div>
                </div>
            ))}
            
            {/* Animated Typing Indicator */}
            {loading && (
                 <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-2xl rounded-bl-none px-4 py-4 flex items-center gap-1.5 w-16 h-10">
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                    </div>
                 </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area & Suggestions */}
        <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0 pb-safe">
            
            {/* Suggestion Chips */}
            <div className="px-4 pt-3 pb-1 overflow-x-auto flex gap-2 no-scrollbar">
                {contextNews ? (
                     CONTEXT_SUGGESTIONS.map((suggestion, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSend(suggestion)}
                            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap
                                       bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100
                                       dark:bg-blue-900/20 dark:text-cyber-cyan dark:border-blue-800 dark:hover:bg-blue-800/40"
                        >
                            {suggestion}
                        </button>
                     ))
                ) : (
                    GENERAL_SUGGESTIONS.map((suggestion, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSend(suggestion)}
                            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap
                                       bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200
                                       dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"
                        >
                            {suggestion}
                        </button>
                    ))
                )}
            </div>

            <div className="p-4 pt-3 relative">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={contextNews ? "Ask about this news..." : "Ask me anything..."}
                    className="w-full bg-slate-100 dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-full py-3 px-4 pr-12 
                               text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-cyber-cyan
                               text-slate-900 dark:text-white placeholder-slate-500"
                />
                <button 
                    onClick={() => handleSend()}
                    disabled={!input.trim() || loading}
                    className="absolute right-5 top-4 w-10 h-10 bg-blue-600 dark:bg-cyber-cyan rounded-full flex items-center justify-center
                               text-white dark:text-black hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Send size={16} className={input.trim() ? 'ml-0.5' : ''} />
                </button>
            </div>
        </div>

        <style>{`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-slideUp {
            animation: slideUp 0.3s ease-out forwards;
          }
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
        `}</style>
    </div>
  );
};

export default ChatBuddy;
