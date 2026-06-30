
import React, { useEffect, useRef } from 'react';
import { StatusLog } from '../types';
import { Terminal, CheckCircle, AlertTriangle, Cpu, Loader2 } from 'lucide-react';

interface StatusStreamProps {
  logs: StatusLog[];
}

const StatusStream: React.FC<StatusStreamProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getIcon = (type: StatusLog['type']) => {
      switch(type) {
          case 'ai': return <Cpu size={14} className="text-purple-500 animate-pulse" />;
          case 'success': return <CheckCircle size={14} className="text-green-500" />;
          case 'warning': return <AlertTriangle size={14} className="text-yellow-500" />;
          case 'error': return <AlertTriangle size={14} className="text-red-500" />;
          default: return <Terminal size={14} className="text-blue-500" />;
      }
  };

  return (
    <div className="w-full max-w-2xl mx-auto my-8 font-mono text-xs md:text-sm">
        <div className="bg-black/90 border border-slate-800 rounded-lg p-4 shadow-[0_0_30px_rgba(0,243,255,0.15)] relative overflow-hidden min-h-[150px]">
            {/* Scanline */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,6px_100%] pointer-events-none opacity-20"></div>
            
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
                <span className="text-cyan-500 font-bold tracking-widest flex items-center gap-2">
                    <Loader2 size={12} className="animate-spin" /> SYSTEM PROCESS
                </span>
                <span className="text-slate-600">v3.5.0</span>
            </div>

            <div className="space-y-2 relative z-10">
                {logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 animate-fadeIn">
                        <span className="text-slate-600 shrink-0">
                            [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]
                        </span>
                        <div className="flex items-center gap-2">
                            {getIcon(log.type)}
                            <span className={`
                                ${log.type === 'ai' ? 'text-purple-400' : ''}
                                ${log.type === 'success' ? 'text-green-400' : ''}
                                ${log.type === 'warning' ? 'text-yellow-400' : ''}
                                ${log.type === 'error' ? 'text-red-400' : ''}
                                ${log.type === 'info' ? 'text-slate-300' : ''}
                            `}>
                                {log.message}
                            </span>
                        </div>
                    </div>
                ))}
                {/* Blinking Cursor */}
                <div className="flex items-center gap-3 animate-pulse opacity-50">
                    <span className="text-slate-800">[..:..:..]</span>
                    <span className="w-2 h-4 bg-cyan-500/50 block"></span>
                </div>
            </div>
            <div ref={bottomRef} />
        </div>
    </div>
  );
};

export default StatusStream;
