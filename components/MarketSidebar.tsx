
import React from 'react';
import { MarketIndex, FearAndGreed, MacroItem } from '../types';
import MarketTicker from './MarketTicker';
import GaugeChart from './GaugeChart';
import CyberTooltip from './CyberTooltip';
import Ticker from './Ticker';
import { Gauge, TrendingUp, Globe2, Activity, X, RefreshCw } from 'lucide-react';

interface MarketSidebarProps {
  indices: MarketIndex[];
  fearGreed: FearAndGreed[];
  macro?: MacroItem[];
  isLoading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

const MarketSidebar: React.FC<MarketSidebarProps> = ({ indices, fearGreed, macro, isLoading, isOpen, onClose, onRefresh }) => {
  
  const getFearGreedColor = (score: number) => {
      if (score <= 25) return 'text-red-600 dark:text-red-500 drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]'; 
      if (score <= 45) return 'text-orange-600 dark:text-orange-500 drop-shadow-[0_0_5px_rgba(249,115,22,0.5)]'; 
      if (score <= 55) return 'text-yellow-600 dark:text-yellow-500 drop-shadow-[0_0_5px_rgba(234,179,8,0.5)]'; 
      if (score <= 75) return 'text-green-600 dark:text-green-500 drop-shadow-[0_0_5px_rgba(34,197,94,0.5)]'; 
      return 'text-cyan-600 dark:text-cyan-400 font-bold drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]'; 
  };

  // Base styles for content container
  const containerClasses = `
    flex flex-col gap-4 overflow-y-auto custom-scrollbar 
    w-80 bg-white/95 dark:bg-[#0b0c15]/95 backdrop-blur-md 
    border-r border-slate-200 dark:border-slate-800 p-4 shadow-2xl h-full
  `;

  return (
    <>
      {/* MOBILE OVERLAY (Backdrop) */}
      <div 
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* SIDEBAR CONTENT */}
      <div className={`
        fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-out lg:relative lg:transform-none lg:z-auto lg:h-[calc(100vh-6rem)] lg:sticky lg:top-24
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${!isOpen ? 'lg:w-0 lg:overflow-hidden lg:p-0 lg:border-none' : 'lg:w-80'}
      `}>
         <div className={containerClasses}>
            
            {/* Header / Mobile Close */}
            <div className="flex justify-between items-center mb-4 lg:mb-2">
                <div className="flex items-center gap-2">
                    <h2 className="font-cyber font-bold text-lg text-slate-900 dark:text-white">MARKET DATA</h2>
                    {onRefresh && (
                        <button 
                            onClick={onRefresh} 
                            disabled={isLoading}
                            className={`p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-all ${isLoading ? 'opacity-50' : 'hover:text-blue-500 dark:hover:text-cyber-cyan'}`}
                        >
                            <RefreshCw size={14} className={`text-slate-500 dark:text-slate-400 ${isLoading ? 'animate-spin' : ''}`} />
                        </button>
                    )}
                </div>
                <button onClick={onClose} className="lg:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                    <X size={20} className="text-slate-500" />
                </button>
            </div>

            {/* 1. Global Market Indices (Compact) */}
            <div className="bg-white dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-lg relative overflow-hidden group shrink-0 animate-phantom">
                <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-2xl -translate-y-10 translate-x-10 pointer-events-none"></div>
                
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 relative z-10">
                    <CyberTooltip content="Live Market Indices">
                        <TrendingUp className="text-blue-600 dark:text-cyber-cyan w-4 h-4 cursor-help" />
                    </CyberTooltip>
                    <h3 className="font-cyber font-bold text-sm text-slate-900 dark:text-white tracking-wide">
                        MARKET PULSE
                    </h3>
                </div>

                <div className="flex flex-col gap-1 relative z-10">
                    {isLoading && indices.length === 0 ? (
                        <div className="space-y-2">
                            {[1,2,3,4,5].map(i => (
                                <div key={i} className="h-8 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <MarketTicker indices={indices} vertical={true} />
                    )}
                </div>
            </div>

            {/* 2. Fear & Greed Indices (2 Columns) */}
            <div className="bg-white dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-lg relative overflow-hidden shrink-0 animate-phantom" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 relative z-10">
                    <CyberTooltip content="Sentiment Gauge (0-100)">
                        <Gauge className="text-pink-600 dark:text-cyber-pink w-4 h-4 cursor-help" />
                    </CyberTooltip>
                    <h3 className="font-cyber font-bold text-sm text-slate-900 dark:text-white tracking-wide">
                        FEAR & GREED
                    </h3>
                </div>

                {isLoading && fearGreed.length === 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                         <div className="aspect-[2/1] bg-slate-100 dark:bg-slate-800/50 rounded-t-full animate-pulse"></div>
                         <div className="aspect-[2/1] bg-slate-100 dark:bg-slate-800/50 rounded-t-full animate-pulse"></div>
                    </div>
                ) : fearGreed && fearGreed.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 relative z-10 pt-1">
                        {fearGreed.map((fg, idx) => (
                            <div key={idx} className="w-full">
                                <GaugeChart 
                                score={fg.score}
                                label={fg.market}
                                colorClass={getFearGreedColor(fg.score)}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-6 text-[10px] text-slate-500">
                        DATA UNAVAILABLE
                    </div>
                )}
            </div>

            {/* 3. US Macro Data (Unified Sizing) */}
            <div className="bg-white dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-lg relative overflow-hidden shrink-0 animate-phantom" style={{ animationDelay: '0.2s' }}>
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '10px 10px' }}></div>
                
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 relative z-10">
                    <CyberTooltip content="Federal Reserve & Economic Data">
                        <Globe2 className="text-purple-600 dark:text-purple-400 w-4 h-4 cursor-help" />
                    </CyberTooltip>
                    <h3 className="font-cyber font-bold text-sm text-slate-900 dark:text-white tracking-wide">
                        US MACRO DATA
                    </h3>
                </div>

                {isLoading && macro?.length === 0 ? (
                    <div className="space-y-2">
                         {[1,2,3,4].map(i => (
                            <div key={i} className="h-8 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse" />
                        ))}
                    </div>
                ) : macro && macro.length > 0 ? (
                    <div className="flex flex-col gap-1 relative z-10">
                        {macro.map((item, idx) => (
                            <div key={idx} className="bg-slate-50 dark:bg-slate-900/40 px-3 py-2 rounded border border-slate-200 dark:border-slate-800 flex items-center justify-between hover:scale-[1.01] transition-transform">
                                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate mr-2" title={item.label}>
                                    {item.label}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 leading-none">
                                        <Ticker value={item.value} />
                                    </span>
                                    {item.trend && (
                                        <Activity size={12} className={`
                                            ${item.trend === 'up' ? 'text-green-500' : item.trend === 'down' ? 'text-red-500' : 'text-slate-400'}
                                        `} />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-4 text-[10px] text-slate-500">
                        DATA UNAVAILABLE
                    </div>
                )}
            </div>
         </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00f3ff; }
      `}</style>
    </>
  );
};

export default MarketSidebar;
