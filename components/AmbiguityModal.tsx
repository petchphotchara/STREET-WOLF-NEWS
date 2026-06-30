
import React from 'react';
import { AmbiguityOption } from '../types';
import { AlertTriangle, ChevronRight, Search } from 'lucide-react';

interface AmbiguityModalProps {
  query: string;
  options: AmbiguityOption[];
  onSelect: (option: AmbiguityOption) => void;
  onCancel: () => void;
}

const AmbiguityModal: React.FC<AmbiguityModalProps> = ({ query, options, onSelect, onCancel }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
        <div className="w-full max-w-lg bg-[#0b0c15] border border-yellow-500/30 rounded-xl shadow-[0_0_50px_rgba(234,179,8,0.15)] overflow-hidden animate-slideUp">
            
            <div className="p-6 border-b border-slate-800 bg-yellow-500/5 relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500 animate-pulse"></div>
                <div className="flex items-start gap-4">
                    <div className="p-3 bg-yellow-500/10 rounded-full border border-yellow-500/20">
                        <AlertTriangle size={24} className="text-yellow-500" />
                    </div>
                    <div>
                        <h2 className="text-xl font-cyber font-bold text-white tracking-wide mb-1">SIGNAL AMBIGUOUS</h2>
                        <p className="text-slate-400 text-sm">
                            The query <span className="text-white font-bold">"{query}"</span> has multiple interpretations.
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-4 space-y-2">
                <p className="text-xs font-mono text-slate-500 uppercase tracking-widest px-2 mb-2">Select Target:</p>
                {options.map((opt, idx) => (
                    <button 
                        key={idx}
                        onClick={() => onSelect(opt)}
                        className="w-full text-left p-4 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-slate-800 hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.1)] transition-all group flex items-center justify-between"
                    >
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase
                                    ${opt.type === 'Stock' ? 'bg-green-900/30 text-green-400 border-green-800' : ''}
                                    ${opt.type === 'Sector' ? 'bg-purple-900/30 text-purple-400 border-purple-800' : ''}
                                    ${opt.type === 'Concept' ? 'bg-blue-900/30 text-blue-400 border-blue-800' : ''}
                                `}>
                                    {opt.type}
                                </span>
                                <span className="text-white font-bold">{opt.label}</span>
                            </div>
                            {opt.description && (
                                <p className="text-xs text-slate-400">{opt.description}</p>
                            )}
                        </div>
                        <ChevronRight size={16} className="text-slate-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-transform" />
                    </button>
                ))}
                
                <button 
                    onClick={onCancel}
                    className="w-full mt-4 p-3 text-sm text-slate-500 hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                    <Search size={14} /> Refine Search Manually
                </button>
            </div>
        </div>
    </div>
  );
};

export default AmbiguityModal;
