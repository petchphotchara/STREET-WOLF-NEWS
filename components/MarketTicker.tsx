

import React from 'react';
import { MarketIndex } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Ticker from './Ticker';
import Sparkline from './Sparkline';

interface MarketTickerProps {
  indices: MarketIndex[];
  vertical?: boolean;
}

const MarketTicker: React.FC<MarketTickerProps> = ({ indices, vertical = false }) => {
  return (
    <div className="w-full">
      <div className={`
        ${vertical 
            ? 'flex flex-col gap-2' // Increased gap
            : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3'
        }
      `}>
        {indices.map((idx, i) => {
          const isUp = idx.trend === 'up';
          const isDown = idx.trend === 'down';
          
          return (
            <div 
              key={i}
              className={`flex justify-between items-center rounded border backdrop-blur-sm transition-all hover:scale-[1.01] group relative overflow-hidden
                         bg-slate-50 border-slate-200
                         dark:bg-slate-900/40 dark:border-slate-800
                         ${vertical ? 'px-3 py-2' : 'px-4 py-3 flex-col items-start h-full rounded-lg shadow-sm'}`}
            >
              {/* Optional Sparkline Background for Vertical Mode */}
              {vertical && idx.sparkline && idx.sparkline.length > 0 && (
                  <div className="absolute inset-0 z-0 opacity-10 pointer-events-none transform translate-y-1">
                      <Sparkline data={idx.sparkline} color={isUp ? '#22c55e' : isDown ? '#ef4444' : '#64748b'} height={40} strokeWidth={3} fill={true} />
                  </div>
              )}

              <div className="flex-1 min-w-0 flex items-center justify-between gap-2 relative z-10">
                 {/* Name */}
                 <span className={`font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate
                    ${vertical ? 'text-xs md:text-sm' : 'text-[10px] mb-1 block'}
                 `}>
                    {idx.name}
                 </span>

                 {/* Values */}
                 <div className="flex items-center gap-2">
                    <span className={`font-mono font-bold text-slate-800 dark:text-slate-200 leading-none
                        ${vertical ? 'text-sm md:text-base' : 'text-base block'} 
                    `}>
                        <Ticker value={idx.value} />
                    </span>
                    <span className={`font-bold inline-block
                        ${vertical ? 'text-[10px] md:text-xs' : 'text-[10px]'}
                        ${isUp ? 'text-green-600 dark:text-green-400' : isDown ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}
                    `}>
                        <Ticker value={idx.change} />
                    </span>
                 </div>
              </div>
              
              {/* Icon Logic: Small for sidebar, Large for main grid */}
              {!vertical ? (
                  <div className={`flex items-center justify-center rounded-full shadow-inner ml-3 shrink-0 w-10 h-10
                                  ${isUp ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' : ''}
                                  ${isDown ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' : ''}
                                  ${!isUp && !isDown ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500' : ''}
                  `}>
                      {isUp && <TrendingUp size={20} />}
                      {isDown && <TrendingDown size={20} />}
                      {!isUp && !isDown && <Minus size={20} />}
                  </div>
              ) : (
                  <div className={`ml-1.5 shrink-0 relative z-10 ${isUp ? 'text-green-500' : isDown ? 'text-red-500' : 'text-slate-500'}`}>
                      {isUp ? <TrendingUp size={12} /> : isDown ? <TrendingDown size={12} /> : <Minus size={12} />}
                  </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarketTicker;
