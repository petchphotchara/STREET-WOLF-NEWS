
import React, { useEffect, useRef } from 'react';
import { Shield, Globe, Lock, Terminal, Zap, Ghost } from 'lucide-react';
import WolfLogo from './WolfLogo';

interface LoginViewProps {
    onGoogleLogin: () => void;
    onGuestLogin: () => void;
    error: string | null;
}

const LoginView: React.FC<LoginViewProps> = ({ onGoogleLogin, onGuestLogin, error }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Matrix Rain Logic (Preserved)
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

        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&';
        const charArray = chars.split('');
        const columnCount = Math.floor(window.innerWidth / 14); 
        const columns: { x: number; y: number; size: number; speed: number; char: string }[] = [];

        for (let i = 0; i < columnCount; i++) {
            columns.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * -1000,
                size: Math.floor(Math.random() * 14) + 10,
                speed: Math.random() * 2 + 0.5,
                char: charArray[Math.floor(Math.random() * charArray.length)]
            });
        }

        const draw = () => {
            ctx.fillStyle = 'rgba(5, 5, 8, 0.1)'; 
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            columns.forEach((col) => {
                if (Math.random() > 0.95) col.char = charArray[Math.floor(Math.random() * charArray.length)];
                ctx.font = `bold ${col.size}px 'JetBrains Mono', monospace`;
                
                ctx.fillStyle = '#00f3ff'; 
                ctx.shadowBlur = 0;
                
                if (Math.random() > 0.98) {
                    ctx.fillStyle = '#ffffff'; 
                    ctx.shadowBlur = 8;
                    ctx.shadowColor = '#ffffff';
                } else if (Math.random() > 0.99) {
                    ctx.fillStyle = '#ff00ff';
                }

                ctx.fillText(col.char, col.x, col.y);
                col.y += col.size * col.speed; 

                if (col.y > canvas.height && Math.random() > 0.98) {
                    col.y = -100;
                    col.x = Math.random() * canvas.width;
                    col.size = Math.floor(Math.random() * 14) + 10;
                    col.speed = Math.random() * 2 + 0.5;
                }
            });

            animationFrameId = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <div className="min-h-screen bg-[#050508] text-white flex flex-col items-center justify-center relative overflow-hidden">
            
            {/* Matrix Background Canvas */}
            <canvas ref={canvasRef} className="absolute inset-0 block z-0 opacity-60" />

            {/* Vignette Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,#050508_90%)] pointer-events-none z-0"></div>

            {/* Grid Overlay */}
            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ 
                backgroundImage: 'linear-gradient(rgba(0, 243, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 243, 255, 0.1) 1px, transparent 1px)', 
                backgroundSize: '40px 40px' 
            }}></div>

            {/* Main Card */}
            <div className="relative z-10 w-full max-w-md p-8 bg-[#0b0c15]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-[0_0_80px_rgba(0,243,255,0.1)] animate-slideUp text-center ring-1 ring-white/10">
                
                {/* UPGRADED LOGO AREA */}
                <div className="mb-10 flex justify-center relative">
                    {/* Animated Reactor Core Background */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-cyan-500/20 animate-spin-slow pointer-events-none"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full border border-dashed border-blue-500/30 animate-spin-reverse pointer-events-none"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-500/10 rounded-full blur-xl animate-pulse pointer-events-none"></div>
                    
                    {/* The Logo Container */}
                    <div className="w-32 h-32 bg-[#050508] border border-slate-700 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(0,243,255,0.4)] relative overflow-hidden group z-10 hover:scale-105 transition-transform duration-500">
                        <WolfLogo size="lg" /> {/* Size LG is already quite big, but we increased container to 32 (8rem) */}
                        
                        {/* Shine Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none"></div>
                    </div>
                </div>

                <h1 className="text-4xl font-cyber font-bold tracking-widest mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-300 to-white animate-text-shimmer bg-[length:200%_auto]">
                    STREET WOLF
                </h1>
                <p className="text-xs font-mono text-cyan-400 tracking-[0.4em] mb-10 uppercase opacity-80">
                    Market Intelligence System
                </p>

                {/* Features Grid */}
                <div className="grid grid-cols-3 gap-3 mb-10">
                    <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-black/40 border border-slate-800/60 backdrop-blur-sm group hover:border-blue-500/50 transition-colors">
                        <Shield size={16} className="text-blue-500 group-hover:text-blue-400" />
                        <span className="text-[9px] font-mono text-slate-400">SECURE</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-black/40 border border-slate-800/60 backdrop-blur-sm group hover:border-purple-500/50 transition-colors">
                        <Globe size={16} className="text-purple-500 group-hover:text-purple-400" />
                        <span className="text-[9px] font-mono text-slate-400">GLOBAL</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-black/40 border border-slate-800/60 backdrop-blur-sm group hover:border-green-500/50 transition-colors">
                        <Lock size={16} className="text-green-500 group-hover:text-green-400" />
                        <span className="text-[9px] font-mono text-slate-400">ENCRYPTED</span>
                    </div>
                </div>

                {/* DUAL ACTION BUTTONS */}
                <div className="space-y-3">
                    {/* 1. Google Login (Primary) */}
                    <button 
                        onClick={onGoogleLogin}
                        className="w-full py-4 bg-white text-black font-bold font-cyber tracking-widest rounded-xl hover:bg-cyan-400 transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(0,243,255,0.6)] flex items-center justify-center gap-3 group relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent translate-x-[-200%] group-hover:animate-shine"></div>
                        <Zap size={18} className="text-black fill-current" />
                        CONNECT NEURAL LINK
                    </button>

                    {/* 2. Guest Login (Secondary) */}
                    <button 
                        onClick={onGuestLogin}
                        className="w-full py-3 bg-transparent text-slate-400 font-mono text-xs tracking-wider rounded-xl border border-slate-700 hover:border-slate-500 hover:text-white hover:bg-slate-800/50 transition-all flex items-center justify-center gap-2 group"
                    >
                        <Ghost size={14} className="group-hover:text-white transition-colors" />
                        INITIATE GHOST PROTOCOL (GUEST)
                    </button>
                </div>

                {/* Info Text / Error Display */}
                <div className="mt-6 min-h-[20px]">
                    {error ? (
                        <div className="text-[10px] text-red-500 font-mono animate-pulse bg-red-900/20 py-1 px-2 rounded border border-red-900/50 inline-block">
                            ⚠ CONNECTION ERROR: {error.toUpperCase()}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
                             <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                             <span>SYSTEM ONLINE • v3.5.0</span>
                        </div>
                    )}
                </div>

                <div className="mt-8 pt-4 border-t border-slate-800/50">
                    <p className="text-[9px] text-slate-600 font-mono uppercase tracking-wider">
                        Authorized Access Only • 2025 Street Wolf AI
                    </p>
                </div>
            </div>

            <style>{`
                @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                .animate-slideUp { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                
                @keyframes text-shimmer { 0% { background-position: 0% 50% } 100% { background-position: 200% 50% } }
                .animate-text-shimmer { animation: text-shimmer 4s linear infinite; }
                
                @keyframes shine { 
                    0% { transform: translateX(-200%) skewX(-15deg); } 
                    100% { transform: translateX(200%) skewX(-15deg); } 
                }
                .group-hover\\:animate-shine { animation: shine 1s; }

                @keyframes spin-slow { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
                .animate-spin-slow { animation: spin-slow 10s linear infinite; }

                @keyframes spin-reverse { from { transform: translate(-50%, -50%) rotate(360deg); } to { transform: translate(-50%, -50%) rotate(0deg); } }
                .animate-spin-reverse { animation: spin-reverse 15s linear infinite; }
            `}</style>
        </div>
    );
};

export default LoginView;
