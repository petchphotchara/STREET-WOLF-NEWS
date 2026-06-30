
import React, { useState } from 'react';
import { NewsItem } from '../types';
import CyberTooltip from './CyberTooltip';
import { ExternalLink, Search, DollarSign, Bookmark, MessageCircle, ChevronDown, ChevronUp, Zap, TrendingUp, TrendingDown, Minus, Radio, Target } from 'lucide-react';

interface NewsCardProps {
  item: NewsItem;
  onTickerClick?: (ticker: string) => void;
  onBookmark?: (item: NewsItem) => void;
  isBookmarked?: boolean;
  onAskBuddy?: (item: NewsItem) => void;
  onTagClick?: (tag: string) => void;
}

// --- Static Helpers (Extracted for Performance) ---

const getImpactConfig = (level?: string) => {
  const safeLevel = (level || 'Medium').toLowerCase();
  switch (safeLevel) {
    case 'high': 
      return { 
          emoji: '🚨', 
          label: 'HIGH IMPACT', 
          styles: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300' 
      };
    case 'medium': 
      return { 
          emoji: '⚠️', 
          label: 'MEDIUM IMPACT', 
          styles: 'bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-900/30 dark:border-orange-800 dark:text-orange-300' 
      };
    case 'low': 
      return { 
          emoji: 'ℹ️', 
          label: 'LOW IMPACT', 
          styles: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300' 
      };
    default: 
      return { 
          emoji: '📝', 
          label: 'MARKET NEWS', 
          styles: 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300' 
      };
  }
};

const getSentimentConfig = (sentiment?: string) => {
  const safeSentiment = (sentiment || 'Neutral').toLowerCase();
  switch (safeSentiment) {
    case 'bullish': 
      return { 
          icon: <TrendingUp size={12} strokeWidth={3} />, 
          label: 'BULLISH', 
          styles: 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/30 dark:border-green-800 dark:text-green-300' 
      };
    case 'bearish': 
      return { 
          icon: <TrendingDown size={12} strokeWidth={3} />, 
          label: 'BEARISH', 
          styles: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300' 
      };
    default: 
      return { 
          icon: <Minus size={12} strokeWidth={3} />, 
          label: 'NEUTRAL', 
          styles: 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300' 
      };
  }
};

const getSourceDisplay = (url?: string, source?: string) => {
    if (source) return source;
    if (!url) return 'Source';
    try {
        const domain = new URL(url).hostname.replace('www.', '');
        const clean = domain.split('.')[0];
        return clean.charAt(0).toUpperCase() + clean.slice(1);
    } catch {
        return 'Web';
    }
};

const formatNewsDate = (dateStr?: string) => {
  if (!dateStr) return 'TODAY';
  
  // Clean up if it contains a comma (ranges) e.g. "2025-11-19, 2025-12-04"
  let cleanDateStr = dateStr;
  if (dateStr.includes(',')) {
      cleanDateStr = dateStr.split(',')[0].trim();
  }

  // 1. Check if it's already a relative string (API sometimes returns these)
  if (cleanDateStr.match(/\b(ago|min|hr|sec|just now)\b/i)) {
      return cleanDateStr.toUpperCase();
  }

  // 2. Parse Date
  const date = new Date(cleanDateStr);
  if (isNaN(date.getTime())) return cleanDateStr.toUpperCase();

  const now = new Date();
  
  // Check if it's the same calendar day
  const isSameDay = date.getDate() === now.getDate() &&
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear();

  if (isSameDay) {
      // Show relative time (10 min ago, 1 hr ago)
      const diffMs = now.getTime() - date.getTime();
      const diffHrs = diffMs / (1000 * 60 * 60);
      
      if (diffHrs < 1) {
           const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
           return `${mins} MIN AGO`;
      }
      return `${Math.floor(diffHrs)} HR AGO`;
  } else {
      // Show full format: MON 27/02/2025
      const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const dayName = days[date.getDay()];
      const d = String(date.getDate()).padStart(2, '0');
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const y = date.getFullYear();
      return `${dayName} ${d}/${m}/${y}`;
  }
};

const NewsCard: React.FC<NewsCardProps> = ({ item, onTickerClick, onBookmark, isBookmarked, onAskBuddy, onTagClick }) => {
  const [expandAssets, setExpandAssets] = useState(false);

  const headline = item.headline || 'Market News';
  const dateDisplay = formatNewsDate(item.date);
  const impact = getImpactConfig(item.impactLevel);
  const sentiment = getSentimentConfig(item.sentiment);
  
  const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(headline)}`;
  const sourceName = getSourceDisplay(item.url, item.source);
  
  // URL Logic: If item.url is valid (http), use it. Otherwise, use Google Search as fallback.
  const hasValidUrl = item.url && (item.url.startsWith('http') || item.url.startsWith('https'));
  const targetUrl = hasValidUrl ? item.url : googleSearchUrl;
  const linkLabel = hasValidUrl ? `READ ON ${sourceName.toUpperCase()}` : 'FIND SOURCE ON WEB';
  
  const safeTags = item.tags || [];
  const relatedAssets = item.relatedAssets || [];
  const visibleAssets = expandAssets ? relatedAssets : relatedAssets.slice(0, 4);
  const hasMoreAssets = relatedAssets.length > 4;

  return (
    <div className="group relative overflow-hidden rounded-xl backdrop-blur-md transition-all duration-300 flex flex-col h-full min-h-[300px] p-4 md:p-5
                    bg-white border border-slate-200 text-slate-900 shadow-xl
                    dark:bg-[#0b0c15]/90 dark:border-slate-700 dark:text-slate-100 dark:shadow-[0_0_20px_rgba(0,0,0,0.5)]
                    hover:border-blue-400 dark:hover:border-cyber-cyan hover:shadow-2xl dark:hover:shadow-[0_0_30px_rgba(0,243,255,0.15)] hover:-translate-y-1">
      
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)', 
             backgroundSize: '40px 40px' 
           }}>
      </div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent dark:via-cyber-cyan opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      {/* 1. Header: Styled Impact Badge + Sentiment + Date */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex flex-wrap items-center gap-2 transition-all duration-300 group-hover:translate-x-1">
            {/* Impact Badge */}
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_10px_currentColor] group-hover:brightness-110 ${impact.styles}`}>
                <span className="text-sm">{impact.emoji}</span>
                <span className="text-[10px] font-bold font-mono uppercase tracking-widest">{impact.label}</span>
            </div>
            
            {/* Sentiment Badge */}
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_8px_currentColor] group-hover:brightness-105 ${sentiment.styles}`}>
                {sentiment.icon}
                <span className="text-[10px] font-bold font-mono uppercase tracking-widest">{sentiment.label}</span>
            </div>

            {/* Date */}
            <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 transition-colors group-hover:text-slate-600 dark:group-hover:text-slate-300">
                {dateDisplay}
            </span>
        </div>
        
        {/* Bookmark Action */}
        {onBookmark && (
             <CyberTooltip content={isBookmarked ? "Remove Saved" : "Save Intel"}>
                <button 
                onClick={(e) => { e.stopPropagation(); onBookmark(item); }}
                className={`p-1.5 rounded-full transition-all duration-300 transform active:scale-90 flex items-center justify-center
                            ${isBookmarked 
                                ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400 ring-2 ring-yellow-400/50' 
                                : 'bg-slate-100 text-slate-400 hover:text-yellow-500 hover:bg-yellow-50 dark:bg-slate-800 dark:text-slate-500 dark:hover:text-yellow-400 dark:hover:bg-slate-700'
                            }`}
                >
                <Bookmark size={14} fill={isBookmarked ? "currentColor" : "none"} className={isBookmarked ? "scale-110" : ""} />
                </button>
             </CyberTooltip>
           )}
      </div>

      {/* 2. Title: Punchy, Bold Headline (Size Reduced for Safety) */}
      <h3 className="text-lg md:text-xl font-bold font-sans mb-3 leading-tight group-hover:text-blue-600 dark:group-hover:text-cyber-cyan transition-colors text-slate-900 dark:text-slate-100 relative z-10 animate-phantom">
        <a href={targetUrl} target="_blank" rel="noopener noreferrer" className="hover:underline decoration-blue-500/30 underline-offset-4">
            {headline}
        </a>
      </h3>

      {/* 3. Ticker: Related Assets */}
      {relatedAssets.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5 relative z-10 items-center">
              {visibleAssets.map((asset, i) => (
                  <button 
                      key={i} 
                      onClick={() => onTickerClick && onTickerClick(asset)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase transition-all
                                 bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300
                                 dark:bg-slate-900/50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-cyber-cyan/20 dark:hover:text-cyber-cyan dark:hover:border-cyber-cyan shadow-sm"
                  >
                      <DollarSign size={8} className="opacity-70" />
                      {asset}
                  </button>
              ))}
              {hasMoreAssets && (
                  <button 
                    onClick={() => setExpandAssets(!expandAssets)}
                    className="text-[9px] font-bold text-slate-400 hover:text-blue-500 dark:text-slate-500 dark:hover:text-cyber-cyan transition-colors flex items-center gap-1 px-1"
                  >
                      {expandAssets ? <ChevronUp size={10} /> : <span className="flex items-center gap-0.5">+{relatedAssets.length - 4} <ChevronDown size={10} /></span>}
                  </button>
              )}
          </div>
      )}

      {/* 4. Body: What / Why / Watch (Styled Pills for Labels, Higher Contrast Text) */}
      <div className="space-y-4 mb-6 flex-grow relative z-10">
        
        {/* WHAT */}
        <div className="flex flex-col sm:block animate-phantom" style={{ animationDelay: '0.1s' }}>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-cyber-cyan border border-blue-200 dark:border-blue-800 font-bold font-mono text-[10px] uppercase tracking-wide mr-2 mb-1 sm:mb-0 w-fit">
                <Radio size={10} className="mr-1" /> WHAT
            </span>
            <span className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                {item.what || 'Details unavailable.'}
            </span>
        </div>

        {/* WHY */}
        <div className="flex flex-col sm:block animate-phantom" style={{ animationDelay: '0.2s' }}>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800 font-bold font-mono text-[10px] uppercase tracking-wide mr-2 mb-1 sm:mb-0 w-fit">
                <Zap size={10} className="mr-1 fill-current" /> WHY
            </span>
            <span className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                {item.why || 'Impact assessment unavailable.'}
            </span>
        </div>

        {/* WATCH */}
        <div className="flex flex-col sm:block animate-phantom" style={{ animationDelay: '0.3s' }}>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400 border border-pink-200 dark:border-pink-800 font-bold font-mono text-[10px] uppercase tracking-wide mr-2 mb-1 sm:mb-0 w-fit">
                <Target size={10} className="mr-1" /> WATCH
            </span>
            <span className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-bold">
                {item.watch || 'Monitor price action.'}
            </span>
        </div>
      </div>

      {/* 5. Tags & Footer Actions */}
      <div className="mt-auto relative z-10">
        {/* Tags Row */}
        {safeTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
                {safeTags.map((tag, idx) => (
                    <button 
                        key={idx}
                        onClick={() => onTagClick && onTagClick(tag)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-400 hover:text-blue-500 dark:hover:text-cyber-cyan transition-colors"
                    >
                        #{tag}
                    </button>
                ))}
            </div>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap gap-2 w-full">
            <div className="flex-1 min-w-[120px]">
                <a 
                    href={targetUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg 
                                text-[10px] font-bold uppercase tracking-wider transition-all h-9 w-full
                                border border-transparent
                                ${hasValidUrl 
                                    ? 'bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-cyber-cyan/20 dark:hover:text-cyber-cyan dark:hover:border-cyber-cyan' 
                                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/40'
                                }`}
                >
                    <span className="truncate w-full text-center">{linkLabel}</span> 
                    <ExternalLink size={10} className="shrink-0" />
                </a>
            </div>
            
            <div className="flex gap-2">
                <CyberTooltip content="Google Search">
                    <a 
                        href={googleSearchUrl}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex-none w-9 flex items-center justify-center py-1.5 rounded-lg h-9
                                    bg-slate-100 text-slate-500 hover:bg-slate-200
                                    dark:bg-slate-800/80 dark:text-slate-500 dark:hover:bg-cyber-cyan/20 dark:hover:text-cyber-cyan border border-transparent"
                    >
                        <Search size={14} />
                    </a>
                </CyberTooltip>

                <CyberTooltip content="Ask Buddy">
                    <button 
                        onClick={() => onAskBuddy && onAskBuddy(item)}
                        className="flex-none w-9 flex items-center justify-center py-1.5 rounded-lg h-9
                                transition-all
                                bg-blue-50 text-blue-600 hover:bg-blue-100
                                dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-800/50 dark:hover:text-white border border-transparent hover:border-blue-300"
                    >
                        <MessageCircle size={14} />
                    </button>
                </CyberTooltip>
            </div>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;
