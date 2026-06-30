
import React from 'react';
import { NewsItem } from '../types';
import { X, Trash2, Tag, ExternalLink, Bookmark } from 'lucide-react';

interface SavedNewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedItems: NewsItem[];
  onRemove: (item: NewsItem) => void;
}

const SavedNewsModal: React.FC<SavedNewsModalProps> = ({ isOpen, onClose, savedItems, onRemove }) => {
  if (!isOpen) return null;

  // Group items by Asset (first related asset or 'General')
  const groupedItems = savedItems.reduce((acc, item) => {
    // Use the first related asset as the group key, or 'General Market' if none
    const key = (item.relatedAssets && item.relatedAssets.length > 0) ? item.relatedAssets[0] : 'General Market';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, NewsItem[]>);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose}></div>
      
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-slideUp">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/80">
           <div className="flex items-center gap-2">
             <Bookmark className="text-yellow-500 fill-current" size={20} />
             <h2 className="text-xl font-cyber font-bold text-slate-900 dark:text-white tracking-wide">
               SAVED INTEL
             </h2>
             <span className="bg-slate-200 dark:bg-slate-800 text-xs font-mono py-0.5 px-2 rounded-full ml-2">
               {savedItems.length}
             </span>
           </div>
           <button 
             onClick={onClose} 
             className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors group"
           >
             <X size={20} className="text-slate-500 dark:text-slate-400 group-hover:text-red-500" />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
          {savedItems.length === 0 && (
             <div className="text-center py-20 opacity-50 flex flex-col items-center">
               <Bookmark size={48} className="text-slate-300 dark:text-slate-700 mb-4 stroke-1" />
               <p className="font-mono text-slate-500">No saved articles yet.</p>
               <p className="text-sm text-slate-400 mt-2">Bookmark items to build your portfolio intelligence.</p>
             </div>
          )}

          {Object.entries(groupedItems).map(([asset, items]) => (
            <div key={asset} className="animate-fadeIn">
               <div className="flex items-center gap-2 mb-4 sticky top-0 bg-white/90 dark:bg-[#0b0c15]/90 backdrop-blur-sm py-2 z-10">
                 <Tag size={14} className="text-blue-500" />
                 <h3 className="text-sm font-bold font-mono uppercase text-slate-500 dark:text-slate-400 tracking-wider">{asset}</h3>
                 <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
               </div>
               
               <div className="grid grid-cols-1 gap-3">
                 {(items as NewsItem[]).map((item, idx) => (
                   <div key={idx} className="group relative p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 hover:border-blue-300 dark:hover:border-slate-600 transition-all hover:shadow-md">
                      <div className="flex justify-between items-start gap-4">
                        <a href={item.url} target="_blank" rel="noreferrer" className="flex-1 block">
                          <div className="flex items-center gap-2 mb-1">
                             <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                               item.sentiment === 'Bullish' ? 'border-green-200 bg-green-50 text-green-700 dark:bg-green-900/20 dark:border-green-900 dark:text-green-400' :
                               item.sentiment === 'Bearish' ? 'border-red-200 bg-red-50 text-red-700 dark:bg-red-900/20 dark:border-red-900 dark:text-red-400' :
                               'border-slate-200 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                             }`}>
                               {item.sentiment}
                             </span>
                             <span className="text-[10px] text-slate-400 font-mono">{item.date}</span>
                          </div>
                          <h4 className="font-bold text-base text-slate-800 dark:text-slate-200 leading-snug group-hover:text-blue-600 dark:group-hover:text-cyber-cyan transition-colors mb-2">
                            {item.headline}
                          </h4>
                          <div className="flex items-center text-xs text-blue-600 dark:text-blue-400 font-mono gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            READ FULL ARTICLE <ExternalLink size={10} />
                          </div>
                        </a>
                        
                        <button 
                          onClick={() => onRemove(item)}
                          className="text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 self-start"
                          title="Remove from saved"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default SavedNewsModal;
