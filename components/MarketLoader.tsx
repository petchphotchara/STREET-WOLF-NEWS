
import React from 'react';
import WolfLogo from './WolfLogo';

const MarketLoader: React.FC = () => {
  return (
    <div className="relative w-full h-64 md:h-96 flex flex-col items-center justify-center overflow-hidden rounded-xl bg-slate-50 border border-slate-200 dark:bg-black/40 dark:border-slate-800 transition-colors duration-500">
       {/* Background Grid */}
       <div className="absolute inset-0 opacity-20 dark:opacity-30"
            style={{
                backgroundImage: 'radial-gradient(circle, rgba(59, 130, 246, 0.2) 1px, transparent 1px)',
                backgroundSize: '20px 20px'
            }}
       ></div>
       
       {/* Radar Container */}
       <div className="relative w-56 h-56 md:w-72 md:h-72 rounded-full border border-blue-500/30 dark:border-cyber-cyan/30 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.1)] dark:shadow-[0_0_30px_rgba(0,243,255,0.1)]">
           
           {/* Wolf Logo Component */}
           <div className="absolute inset-0 flex items-center justify-center z-0">
                <WolfLogo size="xl" />
           </div>

           {/* Radar Rings */}
           <div className="absolute inset-8 rounded-full border border-blue-500/20 dark:border-cyber-cyan/20 z-10"></div>
           <div className="absolute inset-16 md:inset-20 rounded-full border border-blue-500/10 dark:border-cyber-cyan/10 z-10"></div>
           <div className="absolute inset-24 md:inset-32 rounded-full border border-blue-500/5 dark:border-cyber-cyan/5 z-10"></div>
           
           {/* Crosshairs */}
           <div className="absolute w-full h-px bg-blue-500/20 dark:bg-cyber-cyan/20 z-10"></div>
           <div className="absolute h-full w-px bg-blue-500/20 dark:bg-cyber-cyan/20 z-10"></div>

           {/* Radar Sweep Animation */}
           <div className="absolute inset-0 rounded-full animate-spin-slow overflow-hidden z-20 pointer-events-none mix-blend-overlay">
               <div className="w-full h-full bg-[conic-gradient(transparent_270deg,rgba(59,130,246,0.1)_330deg,rgba(59,130,246,0.5)_360deg)] dark:bg-[conic-gradient(transparent_270deg,rgba(0,243,255,0.1)_330deg,rgba(0,243,255,0.6)_360deg)]"></div>
           </div>

           {/* Twinkle Stars */}
           <div className="absolute top-12 left-20 w-1.5 h-1.5 bg-blue-400 dark:bg-white rounded-full shadow-[0_0_5px_currentColor] animate-ping z-30" style={{ animationDuration: '3s' }}></div>
           <div className="absolute bottom-16 right-20 w-1 h-1 bg-cyan-500 dark:bg-cyan-300 rounded-full shadow-[0_0_5px_currentColor] animate-ping z-30" style={{ animationDelay: '1s', animationDuration: '2.5s' }}></div>
           <div className="absolute top-24 right-12 w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full shadow-[0_0_8px_currentColor] animate-ping z-30" style={{ animationDelay: '0.5s', animationDuration: '4s' }}></div>
       </div>

       {/* Text */}
       <div className="mt-8 text-center z-10">
            <h3 className="text-lg md:text-xl font-cyber font-bold tracking-[0.2em] text-blue-600 dark:text-cyber-cyan animate-pulse">
                SYSTEM SCANNING
            </h3>
            <p className="text-[10px] md:text-xs font-mono text-slate-500 dark:text-slate-400 mt-2 tracking-wide">
                DETECTING MARKET SIGNALS...
            </p>
       </div>

       <style>{`
         .animate-spin-slow {
            animation: spin 3s linear infinite;
         }
         @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
         }
       `}</style>
    </div>
  );
};

export default MarketLoader;
