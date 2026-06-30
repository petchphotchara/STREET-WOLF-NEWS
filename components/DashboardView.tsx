
import React, { useState, useEffect } from 'react';
import { DashboardData, NewsItem } from '../types';
import { settingsService } from '../services/settingsService';
import NewsCard from './NewsCard';
import Pagination from './Pagination';
import { Globe, Radar, AlertTriangle, WifiOff, Filter, SortDesc, Zap, CalendarDays, RefreshCw } from 'lucide-react';

interface DashboardViewProps {
  data: DashboardData;
  onTickerClick: (ticker: string) => void;
  onBookmark: (item: NewsItem) => void;
  savedItems: string[];
  onAskBuddy: (item: NewsItem) => void;
  onTagClick: (tag: string) => void;
  isUpdating?: boolean;
  onRefresh?: () => void;
}

const ITEMS_PER_PAGE = 6; 
type SortOption = 'Smart Rank' | 'Newest' | 'Oldest';

const DashboardView: React.FC<DashboardViewProps> = ({ 
    data, 
    onTickerClick, 
    onBookmark, 
    savedItems, 
    onAskBuddy,
    onTagClick,
    isUpdating,
    onRefresh
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [impactFilter, setImpactFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('Smart Rank');

  const settings = settingsService.get();
  const threshold = settings.scoring.dashboard.minScoreThreshold;

  // Filter Logic
  const filteredNews = data.topNews.filter(item => {
      // 1. Threshold check (Base level)
      const meetsThreshold = (item.score || 0) >= threshold || item.impactLevel === 'High';
      if (!meetsThreshold) return false;

      // 2. User Filter
      if (impactFilter === 'All') return true;
      return (item.impactLevel || 'Medium').toLowerCase() === impactFilter.toLowerCase();
  });

  // Sort Logic
  const sortedNews = [...filteredNews].sort((a, b) => {
      if (sortBy === 'Newest') {
          return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
      } else if (sortBy === 'Oldest') {
          return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
      } else {
          // Smart Rank (Default: Score desc)
          return (b.score || 0) - (a.score || 0);
      }
  });
  
  const isSystemStale = sortedNews.some(item => item.isStale);
  const totalPages = Math.ceil(sortedNews.length / ITEMS_PER_PAGE);
  const currentNews = sortedNews.slice(
      (currentPage - 1) * ITEMS_PER_PAGE,
      currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="animate-fadeIn space-y-8">
      
      {/* Stale Data Warning Banner */}
      {isSystemStale && (
          <div className="w-full bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-center justify-center gap-3 animate-pulse">
              <WifiOff className="text-red-500" size={20} />
              <span className="font-mono font-bold text-red-500 text-sm tracking-widest">
                  LIVE FEED DISRUPTED. DISPLAYING CACHED INTELLIGENCE.
              </span>
          </div>
      )}

      <div>
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-slate-200 dark:border-slate-800 pb-4 gap-4">
            <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-blue-600 dark:text-cyber-cyan" />
                <h2 className="text-xl font-cyber font-bold tracking-wide text-slate-900 dark:text-white animate-phantom">
                    GLOBAL INTELLIGENCE
                </h2>
                {isUpdating && (
                    <div className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/20 px-3 py-1 rounded-full animate-pulse">
                        <Radar size={14} className="text-blue-600 dark:text-cyber-cyan animate-spin" />
                        <span className="text-[10px] font-bold text-blue-600 dark:text-cyber-cyan tracking-wider">UPDATING...</span>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3">
                 {/* Refresh */}
                 {onRefresh && (
                    <button 
                        onClick={onRefresh} 
                        disabled={isUpdating}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:text-blue-500 dark:hover:text-cyber-cyan transition-colors"
                        title="Refresh Global Data"
                    >
                        <RefreshCw size={14} className={isUpdating ? 'animate-spin' : ''} />
                    </button>
                 )}

                 {/* Filters */}
                 <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 rounded p-1 border border-slate-200 dark:border-slate-700">
                    <Filter size={12} className="ml-2 text-slate-400" />
                    {['All', 'High', 'Medium'].map((opt) => (
                        <button 
                            key={opt} 
                            onClick={() => { setImpactFilter(opt as any); setCurrentPage(1); }} 
                            className={`px-3 py-1 rounded text-[10px] font-mono transition-colors ${impactFilter === opt ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-bold shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                        >
                            {opt}
                        </button>
                    ))}
                 </div>

                 {/* Sort */}
                 <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 rounded p-1 border border-slate-200 dark:border-slate-700">
                    <SortDesc size={12} className="ml-2 text-slate-400" />
                    <button onClick={() => setSortBy('Smart Rank')} className={`px-3 py-1 rounded text-[10px] font-mono transition-colors flex items-center gap-1 ${sortBy === 'Smart Rank' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-cyber-cyan font-bold' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                            <Zap size={10} /> Rank
                    </button>
                    <button onClick={() => setSortBy('Newest')} className={`px-3 py-1 rounded text-[10px] font-mono transition-colors flex items-center gap-1 ${sortBy === 'Newest' ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white font-bold' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                            <CalendarDays size={10} /> Time
                    </button>
                 </div>
            </div>
        </div>
        
        {/* Content */}
        {currentNews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {currentNews.map((item, idx) => (
                    <div key={item.id || idx} className="h-full">
                        <NewsCard 
                            item={item} 
                            onTickerClick={onTickerClick} 
                            onBookmark={onBookmark}
                            isBookmarked={savedItems.includes(item.url)}
                            onAskBuddy={onAskBuddy}
                            onTagClick={onTagClick}
                        />
                    </div>
                ))}
            </div>
        ) : isUpdating ? (
             // SKELETON LOADING STATE
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                 {[1,2,3,4,5,6].map(i => (
                     <div key={i} className="h-[300px] rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-4 animate-pulse flex flex-col gap-4">
                         <div className="flex justify-between">
                            <div className="w-20 h-5 bg-slate-200 dark:bg-slate-800 rounded"></div>
                            <div className="w-16 h-5 bg-slate-200 dark:bg-slate-800 rounded"></div>
                         </div>
                         <div className="w-3/4 h-6 bg-slate-200 dark:bg-slate-800 rounded"></div>
                         <div className="flex gap-2">
                             <div className="w-10 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div>
                             <div className="w-10 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div>
                         </div>
                         <div className="flex-1 space-y-2 mt-2">
                             <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded"></div>
                             <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded"></div>
                             <div className="w-2/3 h-3 bg-slate-200 dark:bg-slate-800 rounded"></div>
                         </div>
                     </div>
                 ))}
             </div>
        ) : (
             <div className="flex flex-col items-center justify-center py-20 opacity-60 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/20">
                 <AlertTriangle size={32} className="text-slate-400 dark:text-slate-600 mb-4" />
                 <p className="font-cyber font-bold text-sm text-slate-600 dark:text-slate-400">NO HIGH IMPACT EVENTS DETECTED</p>
                 <p className="font-mono text-xs text-slate-500 mt-2">
                    CURRENT THRESHOLD: {threshold}. TRY LOWERING IT IN SETTINGS.
                 </p>
             </div>
        )}

        <Pagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default DashboardView;
