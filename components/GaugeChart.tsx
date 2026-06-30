
import React, { useMemo } from 'react';
import Ticker from './Ticker';

interface GaugeChartProps {
  score: number;
  label: string;
  colorClass: string;
}

const GaugeChart: React.FC<GaugeChartProps> = React.memo(({ score, label, colorClass }) => {
  
  // Angle mapping:
  // 0 score = -90 deg (Left)
  // 100 score = +90 deg (Right)
  const rotation = useMemo(() => {
    const clamped = Math.min(Math.max(score, 0), 100);
    return (clamped / 100) * 180 - 90;
  }, [score]);

  // Extract base color from colorClass for text shadow/glow effects
  const baseColor = colorClass.includes('red') ? '#ef4444' : 
                    colorClass.includes('orange') ? '#f97316' : 
                    colorClass.includes('yellow') ? '#eab308' : 
                    colorClass.includes('green') ? '#22c55e' : '#06b6d4';

  return (
    <div className="flex flex-col items-center w-full relative group">
        {/* Label Header */}
        <div className="w-full text-center z-10 mb-1">
            <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {label}
            </span>
        </div>

        {/* The Gauge Container */}
        <div className="relative w-full aspect-[2/1] mb-2">
             <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible filter drop-shadow-[0_0_10px_rgba(0,0,0,0.1)] dark:drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                <defs>
                    <linearGradient id={`grad-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#ef4444" /> {/* Red */}
                        <stop offset="30%" stopColor="#f97316" /> {/* Orange */}
                        <stop offset="50%" stopColor="#eab308" /> {/* Yellow */}
                        <stop offset="70%" stopColor="#84cc16" /> {/* Lime */}
                        <stop offset="100%" stopColor="#10b981" /> {/* Emerald */}
                    </linearGradient>
                </defs>

                {/* Gauge Background Track (Dark) */}
                <path 
                    d="M 20 100 A 80 80 0 0 1 180 100" 
                    fill="none" 
                    stroke="currentColor" 
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth="12" 
                    strokeLinecap="round" 
                />

                {/* Colored Gauge Arc */}
                <path 
                    d="M 20 100 A 80 80 0 0 1 180 100" 
                    fill="none" 
                    stroke={`url(#grad-${label})`} 
                    strokeWidth="12" 
                    strokeLinecap="round"
                    className="opacity-90"
                />

                {/* Ticks (Simplified) */}
                {[0, 25, 50, 75, 100].map((tick) => {
                    const angle = (tick / 100) * 180 - 90;
                    return (
                        <g key={tick} transform={`translate(100, 100) rotate(${angle})`}>
                             <line x1="0" y1="-88" x2="0" y2="-94" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="2" />
                        </g>
                    );
                })}

                {/* Needle */}
                <g transform={`translate(100, 100) rotate(${rotation})`} className="transition-transform duration-1000 ease-out z-0">
                    {/* Needle Body */}
                    <path d="M -3 0 L 0 -85 L 3 0 Z" fill="currentColor" className="text-slate-800 dark:text-slate-100 drop-shadow-[0_0_2px_rgba(255,255,255,0.5)]" />
                    {/* Center Cap base */}
                    <circle cx="0" cy="0" r="4" fill="currentColor" className="text-slate-900 dark:text-slate-100" />
                </g>
             </svg>

             {/* OVERLAY SCORE - Prominent & On Top */}
             <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[10%] flex flex-col items-center justify-center z-20">
                <div 
                    className="relative flex items-center justify-center bg-white/80 dark:bg-[#0b0c15]/80 backdrop-blur-md rounded-full px-3 py-0.5 border border-slate-200 dark:border-slate-700 shadow-xl"
                    style={{ boxShadow: `0 0 20px ${baseColor}40` }} // 40 is hex opacity
                >
                    <span 
                        className={`font-mono font-bold text-2xl lg:text-3xl leading-none ${colorClass.split(' ')[0]}`}
                        style={{ textShadow: `0 0 15px ${baseColor}` }}
                    >
                        <Ticker value={Math.round(score)} />
                    </span>
                </div>
             </div>
        </div>

        {/* Footer Text */}
        <div className="flex flex-col items-center mt-3">
            <span className={`text-[9px] font-bold uppercase tracking-widest ${colorClass}`}>
                {score <= 25 ? 'Extreme Fear' : score <= 45 ? 'Fear' : score <= 55 ? 'Neutral' : score <= 75 ? 'Greed' : 'Extreme Greed'}
            </span>
        </div>
    </div>
  );
});

export default GaugeChart;
