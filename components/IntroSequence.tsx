import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface IntroSequenceProps {
  onComplete: () => void;
  isDark: boolean;
}

const IntroSequence: React.FC<IntroSequenceProps> = ({ onComplete, isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showLogo, setShowLogo] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Matrix Rain Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Configuration
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&';
    const charArray = chars.split('');
    
    // Create columns based on width
    const columnCount = Math.floor(window.innerWidth / 10); 
    const columns: { x: number; y: number; size: number; speed: number; char: string }[] = [];

    for (let i = 0; i < columnCount; i++) {
      columns.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * -1500, // Start higher up
        size: Math.floor(Math.random() * 14) + 10, // Size 10px - 24px
        speed: Math.random() * 3 + 1, // Speed
        char: charArray[Math.floor(Math.random() * charArray.length)]
      });
    }

    const draw = () => {
      // Trail effect
      ctx.fillStyle = isDark ? 'rgba(5, 5, 8, 0.08)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      columns.forEach((col) => {
        if (Math.random() > 0.95) {
            col.char = charArray[Math.floor(Math.random() * charArray.length)];
        }

        ctx.font = `bold ${col.size}px 'JetBrains Mono', monospace`;
        
        // Color Logic
        if (isDark) {
            ctx.fillStyle = '#00f3ff'; 
            ctx.shadowBlur = 0;
            if (Math.random() > 0.98) {
                ctx.fillStyle = '#ffffff'; 
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#ffffff';
            } else if (Math.random() > 0.99) {
                ctx.fillStyle = '#ff00ff';
            }
        } else {
            ctx.fillStyle = '#0f172a';
            ctx.shadowBlur = 0;
            if (Math.random() > 0.98) {
                 ctx.fillStyle = '#2563eb';
            } else if (Math.random() > 0.99) {
                 ctx.fillStyle = '#ef4444';
            }
        }

        ctx.fillText(col.char, col.x, col.y);
        col.y += col.size * 0.4; 

        if (col.y > canvas.height && Math.random() > 0.98) {
          col.y = -100;
          col.x = Math.random() * canvas.width;
          col.size = Math.floor(Math.random() * 14) + 10;
          col.speed = Math.random() * 3 + 1;
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    const logoTimer = setTimeout(() => setShowLogo(true), 500);
    const btnTimer = setTimeout(() => setShowButton(true), 2000);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(logoTimer);
      clearTimeout(btnTimer);
    };
  }, [isDark]);

  const handleEnter = () => {
      setIsExiting(true);
      setTimeout(onComplete, 800);
  };

  return (
    <div className={`fixed inset-0 z-[9999] transition-all duration-700 ${isExiting ? 'opacity-0' : 'opacity-100'} ${isDark ? 'bg-[#050508]' : 'bg-white'}`}>
      <canvas ref={canvasRef} className="absolute inset-0 block" />
      
      {/* Vignette */}
      {isDark && (
          <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,#050508_90%)] pointer-events-none"></div>
      )}
      
      {/* Scanline */}
      <div className={`absolute inset-0 pointer-events-none ${isDark ? 'opacity-30' : 'opacity-10'}`} 
           style={{
             backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
             backgroundSize: '100% 4px, 6px 100%'
           }}>
      </div>

      {/* Main Content */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center p-4 transition-all duration-1000 ${showLogo ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        
        {/* TEXT ONLY - ICON REMOVED */}
        <div className="text-center space-y-3 relative z-10 mt-10">
            <h1 className={`text-4xl sm:text-5xl md:text-7xl font-cyber font-bold tracking-widest text-transparent bg-clip-text animate-text-shimmer bg-[length:200%_auto]
                           ${isDark 
                             ? 'bg-gradient-to-r from-white via-cyan-300 to-white' 
                             : 'bg-gradient-to-r from-slate-900 via-blue-600 to-slate-900'}`}>
                STREET WOLF
            </h1>
            <p className={`font-mono tracking-[0.3em] text-[10px] sm:text-xs md:text-sm animate-pulse ${isDark ? 'text-cyan-500/80' : 'text-slate-500'}`}>
                MARKET INTELLIGENCE SYSTEM
            </p>
        </div>

        {/* Enter Button */}
        <div className={`mt-16 transition-all duration-700 transform ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <button 
                onClick={handleEnter}
                className={`group relative px-8 py-3 bg-transparent border font-mono text-xs md:text-sm tracking-widest uppercase transition-all overflow-hidden
                           ${isDark 
                             ? 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400 shadow-[0_0_20px_rgba(0,243,255,0.2)]' 
                             : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-blue-500 hover:text-blue-600'}`}
            >
                <span className="relative z-10 flex items-center gap-3">
                    INITIALIZE DASHBOARD <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </span>
                <div className={`absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 
                                ${isDark ? 'bg-cyan-400/20' : 'bg-blue-500/10'}`}></div>
            </button>
        </div>
      </div>

      <style>{`
        @keyframes text-shimmer {
            0% { background-position: 0% 50% }
            100% { background-position: 200% 50% }
        }
        .animate-text-shimmer { animation: text-shimmer 3s linear infinite; }
      `}</style>
    </div>
  );
};

export default IntroSequence;