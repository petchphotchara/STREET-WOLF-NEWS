
import React, { useState, useRef, useEffect } from 'react';
import { Search, Clock, ChevronDown, Calendar, ArrowRight, Star, History, MousePointerClick, Zap, ShieldCheck, X } from 'lucide-react';
import CyberTooltip from './CyberTooltip';
import { Watchlist, NewsFilter } from '../types';

interface SearchBarProps {
  topic: string;
  setTopic: (t: string) => void;
  onSearch: (topic: string, range: string, filter: NewsFilter, customDates?: string) => void;
  savedSearches: string[];
  toggleSaveSearch: () => void;
  searchHistory: string[];
  onHistorySelect: (term: string) => void;
  isLoading: boolean;
  watchlists: Watchlist[];
  onWatchlistClick: (wl: Watchlist) => void;
  onRemoveSavedSearch: (term: string) => void;
  onPresetClick: (label: string) => void;
  presetShortcuts: { code: string; label: string }[];
}

const TIME_RANGES = [
  { label: 'Latest News', value: 'Latest' },
  { label: 'Past 24 Hours', value: 'Past 24hr' },
  { label: 'Past 7 Days', value: 'Past Week' },
  { label: 'Past 30 Days', value: 'Past Month' },
  { label: 'Past 3 Months', value: 'Past Quarter' },
  { label: 'Custom Range', value: 'Custom' }
];

const SearchBar: React.FC<SearchBarProps> = ({
  topic, setTopic, onSearch, savedSearches, toggleSaveSearch,
  searchHistory, onHistorySelect, isLoading,
  watchlists, onWatchlistClick, onRemoveSavedSearch,
  onPresetClick, presetShortcuts
}) => {
  const [timeRange, setTimeRange] = useState('Latest');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  
  // Single Filter State: Strict Mode Only
  const [filters, setFilters] = useState<NewsFilter>({
      strict: true
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  // Close history on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) && 
            searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
            setShowHistory(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!topic) return;
      
      let dateString = undefined;
      if (timeRange === 'Custom' && customStartDate) {
          dateString = `${customStartDate} to ${customEndDate || 'today'}`;
      }
      onSearch(topic, timeRange, filters, dateString);
      setShowHistory(false);
  };

  const toggleFilter = (key: keyof NewsFilter) => {
      setFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const inputBaseClasses = `
    h-14 bg-slate-50 dark:bg-black/40 
    border-2 border-slate-200 dark:border-slate-700 
    rounded-xl focus-within:border-blue-500 dark:focus-within:border-cyber-cyan 
    transition-all duration-300 flex items-center relative overflow-visible
  `;

  return (
    <div className="rounded-2xl p-4 md:p-6 mb-8 md:mb-12 shadow-2xl relative transition-colors z-20 
                    bg-white border border-slate-200 
                    dark:bg-cyber-panel/50 dark:backdrop-blur-xl dark:border-slate-700 animate-slideUp">
        
        {/* Glow Effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 dark:from-cyber-cyan/5 dark:to-cyber-pink/5 pointer-events-none"></div>

        {isLoading && (
            <div className="absolute top-[1px] left-[1px] right-[1px] h-1 rounded-t-[15px] overflow-hidden z-20">
                <div className="w-full h-full bg-gradient-to-r from-blue-400 via-purple-500 to-blue-400 dark:from-cyber-cyan dark:via-cyber-pink dark:to-cyber-cyan animate-pulse"></div>
            </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col xl:flex-row gap-4 relative z-10 items-stretch">
            {/* 1. Input */}
            <div className="flex-1 relative group min-w-[200px]">
                <div className={inputBaseClasses}>
                    <Search className="ml-4 text-slate-400 shrink-0" size={20} />
                    <input 
                      ref={searchInputRef}
                      type="text" 
                      value={topic}
                      maxLength={100}
                      onFocus={() => { if (searchHistory.length > 0) setShowHistory(true); }}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Search Market / Asset / Topic..."
                      className="w-full h-full bg-transparent border-none outline-none pl-3 pr-10 text-base font-bold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
                    />
                    {topic && (
                        <div className="absolute right-3 flex items-center gap-2 z-20">
                            <CyberTooltip content={savedSearches.includes(topic) ? "Remove from Favorites" : "Add to Favorites"}>
                                <button type="button" onClick={toggleSaveSearch} className={`p-1.5 rounded-md transition-colors ${savedSearches.includes(topic) ? 'text-yellow-500' : 'text-slate-400 hover:text-yellow-500'}`}>
                                    <Star className={`w-5 h-5 ${savedSearches.includes(topic) ? 'fill-current' : ''}`} />
                                </button>
                            </CyberTooltip>
                        </div>
                    )}
                </div>

                {/* History Dropdown */}
                {showHistory && searchHistory.length > 0 && (
                    <div ref={dropdownRef} className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-slideUp">
                        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                            <History size={12} /> RECENT SEARCHES
                        </div>
                        {searchHistory.map((term, idx) => (
                            <button 
                                key={idx}
                                type="button"
                                onClick={() => { onHistorySelect(term); setShowHistory(false); }}
                                className="w-full text-left px-4 py-3 text-sm font-mono text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-cyber-cyan transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 flex items-center gap-2"
                            >
                                <MousePointerClick size={14} className="opacity-50" /> {term}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Range */}
            <div className="w-full xl:w-48 relative shrink-0">
                <div className={inputBaseClasses}>
                    <Clock className="ml-3 text-slate-400 shrink-0" size={18} />
                    <select 
                        value={timeRange} 
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="w-full h-full bg-transparent border-none outline-none pl-2 pr-8 text-sm font-bold appearance-none cursor-pointer text-slate-700 dark:text-slate-200"
                    >
                        {TIME_RANGES.map(opt => (
                            <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900">{opt.label}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {/* 3. STRICT MODE TOGGLE */}
            <div className="shrink-0 h-14 bg-slate-50 dark:bg-black/40 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-1.5 flex items-center justify-center">
                <CyberTooltip content="Strict Mode: High Impact & Trust Sources Only" position="bottom">
                    <button
                        type="button"
                        onClick={() => toggleFilter('strict')}
                        className={`h-full px-4 rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 min-w-[80px]
                            ${filters.strict
                                ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800' 
                                : 'text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                            }`}
                    >
                        <ShieldCheck size={18} />
                        <span className="text-[10px] font-bold font-mono uppercase">Strict</span>
                    </button>
                </CyberTooltip>
            </div>

            {/* 4. Custom Dates */}
            {timeRange === 'Custom' && (
                <div className="w-full xl:w-auto relative animate-fadeIn shrink-0">
                    <div className={`${inputBaseClasses} px-3 gap-2 min-w-[300px]`}>
                       <div onClick={() => startDateRef.current?.showPicker()} className="cursor-pointer hover:text-blue-500 dark:hover:text-cyber-cyan transition-colors">
                           <Calendar className="text-slate-400 shrink-0 pointer-events-none" size={18} />
                       </div>
                       <div className="flex items-center gap-2 flex-1">
                           <input 
                               ref={startDateRef} type="date" value={customStartDate}
                               onChange={(e) => setCustomStartDate(e.target.value)}
                               className="bg-transparent border-none outline-none text-xs font-bold text-slate-700 dark:text-slate-200 w-full min-w-[100px] uppercase cursor-pointer relative z-10"
                           />
                           <ArrowRight size={14} className="text-slate-400 shrink-0" />
                           <input 
                               ref={endDateRef} type="date" value={customEndDate}
                               onChange={(e) => setCustomEndDate(e.target.value)}
                               className="bg-transparent border-none outline-none text-xs font-bold text-slate-700 dark:text-slate-200 w-full min-w-[100px] uppercase cursor-pointer relative z-10"
                           />
                       </div>
                    </div>
                </div>
            )}

            {/* 5. Submit */}
            <button type="submit" disabled={isLoading} className={`w-full xl:w-40 font-bold font-cyber rounded-xl transition-all flex items-center justify-center gap-2 overflow-hidden relative h-14 shrink-0 
                                                                    bg-blue-600 text-white hover:bg-blue-700 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)]
                                                                    dark:bg-cyber-cyan dark:text-black dark:hover:bg-cyan-400 dark:hover:shadow-[0_0_20px_rgba(0,243,255,0.4)]
                                                                    disabled:opacity-80 disabled:cursor-not-allowed transform active:scale-[0.98] ${isLoading ? 'animate-pulse ring-2' : ''}`}>
                <Zap className="fill-current w-5 h-5" />
                <span>EXECUTE</span>
            </button>
        </form>

        {/* Shortcuts / Presets */}
        <div className="mt-6 flex flex-col gap-4">
            <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 block mb-2 tracking-wider">QUICK ACCESS PROTOCOLS:</span>
                <div className="flex flex-wrap gap-2">
                    {/* Watchlists */}
                    {watchlists.map((wl) => (
                        <button key={wl.id} onClick={() => onWatchlistClick(wl)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border rounded-md transition-all group border-slate-200 bg-white hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800">
                            <span className={`w-2 h-2 rounded-full ${wl.color || 'bg-blue-500'} group-hover:scale-125 transition-transform`}></span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">{wl.name}</span>
                        </button>
                    ))}
                    <div className="w-px bg-slate-300 dark:bg-slate-700 mx-1 self-stretch"></div>
                    
                    {/* Saved */}
                    {savedSearches.map((term) => (
                        <div key={term} className="group flex items-center relative">
                            <button 
                                onClick={() => onPresetClick(term)} 
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border rounded-md transition-colors whitespace-nowrap
                                            border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 
                                            dark:border-yellow-900/50 dark:bg-yellow-900/20 dark:text-yellow-500 dark:hover:bg-yellow-900/40 pr-7"
                            >
                                <Star size={10} className="fill-current" />
                                <span className="font-bold">{term}</span>
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); onRemoveSavedSearch(term); }}
                                className="absolute right-1 p-1 rounded-full text-yellow-600 dark:text-yellow-500 hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-opacity opacity-0 group-hover:opacity-100"
                            >
                                <X size={10} />
                            </button>
                        </div>
                    ))}
                    {savedSearches.length > 0 && <div className="w-px bg-slate-300 dark:bg-slate-700 mx-1 self-stretch"></div>}

                    {/* Presets */}
                    {presetShortcuts.map((sc) => (
                        <button key={sc.code} onClick={() => onPresetClick(sc.label)} className="px-3 py-1.5 text-xs font-mono border rounded-md transition-colors border-slate-300 bg-slate-100 hover:bg-white dark:border-slate-700 dark:bg-black/20 dark:hover:text-cyber-cyan whitespace-nowrap text-slate-600 dark:text-slate-400">{sc.code}</button>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default SearchBar;
