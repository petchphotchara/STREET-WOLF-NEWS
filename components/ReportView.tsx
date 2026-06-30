

import React, { useState, useEffect } from 'react';
import { MarketReport, NewsItem } from '../types';
import NewsCard from './NewsCard';
import Pagination from './Pagination';
import Ticker from './Ticker';
import Sparkline from './Sparkline';
import { TrendingUp, TrendingDown, Minus, BarChart3, PieChart, ArrowUpCircle, ArrowDownCircle, Filter, AlertTriangle, Search, RefreshCw, Radar, SortDesc, CalendarDays, Zap } from 'lucide-react';

interface ReportViewProps {
  report: MarketReport;
  onTickerClick: (ticker: string) => void;
  onBookmark: (item: NewsItem) => void;
  savedItems: string[];
  onAskBuddy: (item: NewsItem) => void;
  onTagClick: (tag: string) => void;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  isUpdating?: boolean;
  onRefresh?: () => void;
}

type SortOption = 'Smart Rank' | 'Newest' | 'Oldest';

const ITEMS_PER_PAGE = 4;

const ReportView: React.FC<ReportViewProps> = ({ 
    report, 
    onTickerClick, 
    onBookmark, 
    savedItems, 
    onAskBuddy, 
    onTagClick,
    isUpdating,
    onRefresh
}) => {
  const { marketStatus, warning, suggestions } = report;
  const [imgError, setImgError] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [impactFilter, setImpactFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [sentimentFilter, setSentimentFilter] = useState<'All' | 'Bullish' | 'Bearish' | 'Neutral'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('Smart Rank');

  // Reset img error when report changes
  useEffect(() => {
    setImgError(false);
  }, [report.topic]);

  // Fallback Domain Map for Common Tickers (If API doesn't provide domain)
  // Now includes comprehensive list for Logo Resolution
  const DOMAIN_MAP: Record<string, string> = {
      'AAPL': 'apple.com', 'MSFT': 'microsoft.com', 'GOOGL': 'abc.xyz', 'GOOG': 'abc.xyz',
      'AMZN': 'amazon.com', 'TSLA': 'tesla.com', 'NVDA': 'nvidia.com', 'META': 'meta.com',
      'NFLX': 'netflix.com', 'DIS': 'disney.com', 'AMD': 'amd.com', 'INTC': 'intel.com',
      'F': 'ford.com', 'GM': 'gm.com', 'T': 'att.com', 'VZ': 'verizon.com',
      'KO': 'coca-colacompany.com', 'PEP': 'pepsico.com', 'COST': 'costco.com', 'WMT': 'walmart.com',
      'JPM': 'jpmorganchase.com', 'BAC': 'bankofamerica.com', 'GS': 'goldmansachs.com',
      'BTC-USD': 'bitcoin.org', 'ETH-USD': 'ethereum.org', 'COIN': 'coinbase.com', 'HOOD': 'robinhood.com',
      'PLTR': 'palantir.com', 'IBM': 'ibm.com', 'ORCL': 'oracle.com', 'CSCO': 'cisco.com',
      'QCOM': 'qualcomm.com', 'CRM': 'salesforce.com', 'ADBE': 'adobe.com', 'AVGO': 'broadcom.com',
      'TXN': 'ti.com', 'TSM': 'tsmc.com', 'NKE': 'nike.com', 'SBUX': 'starbucks.com', 'MCD': 'mcdonalds.com'
  };

  const getLogoUrl = () => {
      if (!marketStatus) return null;
      if (imgError) return null;

      // Priority 1: API provided logo
      if (marketStatus.logo && !marketStatus.logo.includes('clearbit')) return marketStatus.logo;

      // Priority 2: Clearbit with API Domain
      if (marketStatus.domain) return `https://logo.clearbit.com/${marketStatus.domain}`;

      // Priority 3: Clearbit with hardcoded fallback (Case Insensitive Lookup)
      const symbolUpper = marketStatus.symbol.toUpperCase();
      const fallbackDomain = DOMAIN_MAP[symbolUpper];
      if (fallbackDomain) return `https://logo.clearbit.com/${fallbackDomain}`;
      
      // Priority 4: Smart Guess
      return `https://logo.clearbit.com/${marketStatus.symbol}.com`;
  };

  const logoUrl = getLogoUrl();
  
  const getAvatarColor = (symbol: string) => {
      if (!symbol) return 'bg-blue-500';
      const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500'];
      let hash = 0;
      for (let i = 0; i < symbol.length; i++) hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
      return colors[Math.abs(hash) % colors.length];
  };

  if (warning) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-fadeIn">
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-yellow-500 blur-xl opacity-20 dark:opacity-40 animate-pulse"></div>
                <div className="relative w-24 h-24 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center border border-yellow-200 dark:border-yellow-700/50">
                    <AlertTriangle className="w-10 h-10 text-yellow-600 dark:text-yellow-500" />
                </div>
            </div>
            <h2 className="text-2xl md:text-3xl font-cyber font-bold text-slate-900 dark:text-white mb-4 tracking-wide">AMBIGUOUS SIGNAL DETECTED</h2>
            <div className="max-w-xl mx-auto space-y-6">
                <p className="text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed">{warning}</p>
                 {suggestions && suggestions.length > 0 && (
                        <div className="grid grid-cols-1 gap-2">
                            {suggestions.map((suggestion, idx) => (
                                <button key={idx} onClick={() => onTickerClick(suggestion)} className="flex items-center gap-3 w-full p-3 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyber-cyan bg-slate-50 dark:bg-slate-900/40 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group">
                                    <Search size={16} className="text-slate-400 group-hover:text-blue-500 dark:group-hover:text-cyber-cyan" />
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-cyber-cyan">{suggestion}</span>
                                </button>
                            ))}
                        </div>
                 )}
            </div>
        </div>
    );
  }

  const isUp = marketStatus?.trend === 'up';
  const isDown = marketStatus?.trend === 'down';
  const items = report.items || [];
  
  const filteredItems = items.filter(item => {
    const matchesImpact = impactFilter.toLowerCase() === 'all' || (item.impactLevel || 'Medium').toLowerCase() === impactFilter.toLowerCase();
    const matchesSentiment = sentimentFilter.toLowerCase() === 'all' || (item.sentiment || 'Neutral').toLowerCase() === sentimentFilter.toLowerCase();
    return matchesImpact && matchesSentiment;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
      if (sortBy === 'Newest') {
          return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
      } else if (sortBy === 'Oldest') {
          return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
      } else {
          return 0; 
      }
  });

  const totalPages = Math.ceil(sortedItems.length / ITEMS_PER_PAGE);
  const currentItems = sortedItems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
      setCurrentPage(newPage);
      document.getElementById('report-news-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const safeSymbol = marketStatus?.symbol || '';

  return (
    <div className="animate-fadeIn w-full">
      {marketStatus && safeSymbol && (
        <div className="mb-8 rounded-xl overflow-hidden animate-slideUp bg-white border border-slate-200 shadow-lg dark:bg-gradient-to-r dark:from-slate-900 dark:to-slate-800 dark:border-slate-700 dark:shadow-neon-cyan/20 relative">
            {/* SPARKLINE BACKGROUND */}
            {marketStatus.sparkline && marketStatus.sparkline.length > 0 && (
                <div className="absolute right-0 bottom-0 w-[60%] h-[80%] opacity-[0.05] dark:opacity-[0.15] pointer-events-none z-0">
                    <Sparkline 
                        data={marketStatus.sparkline} 
                        color={isUp ? '#22c55e' : isDown ? '#ef4444' : '#64748b'} 
                        width={300} 
                        height={100} 
                        strokeWidth={4} 
                        fill={true} 
                    />
                </div>
            )}
            
            {isUpdating && <div className="h-1 w-full bg-blue-500/20 absolute top-0 left-0 right-0 z-20"><div className="h-full bg-blue-500 animate-progress"></div></div>}
            
            <div className="p-5 flex flex-wrap md:flex-nowrap items-center justify-between gap-6 border-b border-slate-100 dark:border-slate-700/50 relative z-10">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden shrink-0 relative shadow-sm bg-white dark:bg-slate-800">
                        {/* Fallback Text Avatar */}
                        <div className={`absolute inset-0 flex items-center justify-center text-white font-bold text-lg md:text-xl ${getAvatarColor(safeSymbol)}`}>
                            {safeSymbol.substring(0, 2)}
                        </div>
                        {/* Image Layer */}
                        {logoUrl && !imgError && (
                            <img 
                                src={logoUrl} 
                                alt={safeSymbol} 
                                className="absolute inset-0 w-full h-full object-contain bg-white dark:bg-slate-900 p-1" 
                                onError={() => setImgError(true)} 
                            />
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl md:text-3xl font-cyber font-bold text-slate-900 dark:text-white tracking-wide leading-none mb-1">{safeSymbol}</h2>
                            {onRefresh && (
                                <button 
                                    onClick={onRefresh} 
                                    className={`p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${isUpdating ? 'animate-spin text-blue-500' : 'text-slate-400'}`}
                                >
                                    <RefreshCw size={14} />
                                </button>
                            )}
                        </div>
                        {marketStatus.name && <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-tight">{marketStatus.name}</div>}
                    </div>
                </div>

                <div className="flex items-end gap-3 w-full md:w-auto justify-between md:justify-end ml-auto">
                    <div className="flex flex-col items-end">
                         <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">Current Price</span>
                         <div className="text-2xl sm:text-3xl md:text-4xl font-mono font-bold text-slate-900 dark:text-white tracking-tighter leading-none break-all text-right"><Ticker value={marketStatus.price} /></div>
                    </div>
                    
                    <div className="flex flex-col items-end min-w-[80px]">
                        <div className={`flex items-center gap-1 text-sm font-bold px-2 py-1 rounded-md mb-1 ${isUp ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' : isDown ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>
                            {isUp && <TrendingUp size={16} />}
                            {isDown && <TrendingDown size={16} />}
                            {!isUp && !isDown && <Minus size={16} />}
                            <span><Ticker value={marketStatus.change} /></span>
                        </div>
                        {marketStatus.changeValue && <span className={`text-xs font-mono font-bold ${isUp ? 'text-green-600 dark:text-green-400' : isDown ? 'text-red-600 dark:text-red-400' : 'text-slate-500'}`}><Ticker value={marketStatus.changeValue} /></span>}
                    </div>
                </div>
            </div>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-800 relative z-10">
                 <div className="bg-slate-50 dark:bg-[#0f1019] p-4 flex flex-col items-center justify-center text-center group hover:bg-white dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center gap-1.5 mb-1 text-slate-500 dark:text-slate-400 text-[10px] font-mono uppercase tracking-wider group-hover:text-blue-500 dark:group-hover:text-cyber-cyan transition-colors"><BarChart3 size={12} /> Volume</div>
                    <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-100 truncate w-full">{marketStatus.volume || '---'}</div>
                 </div>
                 <div className="bg-slate-50 dark:bg-[#0f1019] p-4 flex flex-col items-center justify-center text-center group hover:bg-white dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center gap-1.5 mb-1 text-slate-500 dark:text-slate-400 text-[10px] font-mono uppercase tracking-wider group-hover:text-blue-500 dark:group-hover:text-cyber-cyan transition-colors"><PieChart size={12} /> Market Cap</div>
                    <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-100 truncate w-full">{marketStatus.marketCap || '---'}</div>
                 </div>
                 <div className="bg-slate-50 dark:bg-[#0f1019] p-4 flex flex-col items-center justify-center text-center group hover:bg-white dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center gap-1.5 mb-1 text-slate-500 dark:text-slate-400 text-[10px] font-mono uppercase tracking-wider group-hover:text-green-500 transition-colors"><ArrowUpCircle size={12} /> 52w High</div>
                    <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-100 truncate w-full"><Ticker value={marketStatus.high52w || '---'} /></div>
                 </div>
                 <div className="bg-slate-50 dark:bg-[#0f1019] p-4 flex flex-col items-center justify-center text-center group hover:bg-white dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center gap-1.5 mb-1 text-slate-500 dark:text-slate-400 text-[10px] font-mono uppercase tracking-wider group-hover:text-red-500 transition-colors"><ArrowDownCircle size={12} /> 52w Low</div>
                    <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-100 truncate w-full"><Ticker value={marketStatus.low52w || '---'} /></div>
                 </div>
            </div>
        </div>
      )}

      {report.summary && (
        <div className="mb-8 relative pl-6 border-l-4 border-pink-500 dark:border-cyber-pink animate-slideUp" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-xl font-cyber mb-2 flex items-center gap-2 text-slate-900 dark:text-white animate-phantom">BRO'S BOTTOM LINE</h2>
            <p className="text-lg leading-relaxed font-light text-slate-800 dark:text-slate-200">{report.summary}</p>
        </div>
      )}

      <div id="report-news-section" className="animate-slideUp" style={{ animationDelay: '0.2s' }}>
        <div className="w-full flex flex-col gap-4 mb-6 p-4 rounded-lg bg-slate-100 dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-800 relative z-10">
            
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Filter size={16} />
                    <span className="text-xs font-mono uppercase tracking-widest font-bold">INTEL FILTERS:</span>
                </div>
                {isUpdating && (
                    <div className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/20 px-3 py-1.5 rounded-full animate-pulse">
                        <RefreshCw size={12} className="text-blue-600 dark:text-cyber-cyan animate-spin" />
                        <span className="text-[10px] font-bold text-blue-600 dark:text-cyber-cyan tracking-wider">UPDATING...</span>
                    </div>
                )}
            </div>

            <div className="flex flex-col xl:flex-row gap-4 xl:items-center justify-between">
                <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase">Impact</span>
                        <div className="flex bg-white dark:bg-slate-900 rounded p-0.5 border border-slate-200 dark:border-slate-700">
                            {['All', 'High', 'Medium', 'Low'].map((opt) => (
                                <button key={opt} onClick={() => { setImpactFilter(opt as any); setCurrentPage(1); }} className={`px-3 py-1 rounded text-[10px] font-mono transition-colors ${impactFilter === opt ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white font-bold' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>{opt}</button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase">Sentiment</span>
                        <div className="flex bg-white dark:bg-slate-900 rounded p-0.5 border border-slate-200 dark:border-slate-700">
                            {['All', 'Bullish', 'Bearish', 'Neutral'].map((opt) => (
                                <button key={opt} onClick={() => { setSentimentFilter(opt as any); setCurrentPage(1); }} className={`px-3 py-1 rounded text-[10px] font-mono transition-colors ${sentimentFilter === opt ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white font-bold' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>{opt}</button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 border-l-0 xl:border-l border-slate-300 dark:border-slate-700 pl-0 xl:pl-4 xl:ml-auto pt-2 xl:pt-0 border-t xl:border-t-0">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase flex items-center gap-1 shrink-0">
                        <SortDesc size={12} /> Sort
                    </span>
                    <div className="flex bg-white dark:bg-slate-900 rounded p-0.5 border border-slate-200 dark:border-slate-700 flex-1 sm:flex-none justify-center">
                        <button onClick={() => setSortBy('Smart Rank')} className={`flex-1 sm:flex-none px-3 py-1 rounded text-[10px] font-mono transition-colors flex items-center justify-center gap-1 ${sortBy === 'Smart Rank' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-cyber-cyan font-bold' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                             <Zap size={10} /> Rank
                        </button>
                        <button onClick={() => setSortBy('Newest')} className={`flex-1 sm:flex-none px-3 py-1 rounded text-[10px] font-mono transition-colors flex items-center justify-center gap-1 ${sortBy === 'Newest' ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white font-bold' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                             <CalendarDays size={10} /> Newest
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {currentItems.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {currentItems.map((item, idx) => (
                    <NewsCard 
                        key={item.id || idx} 
                        item={item} 
                        onTickerClick={onTickerClick} 
                        onBookmark={onBookmark}
                        isBookmarked={savedItems.includes(item.url)}
                        onAskBuddy={onAskBuddy}
                        onTagClick={onTagClick}
                    />
                ))}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-60 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/20 mb-8">
                 {isUpdating ? (
                    <>
                        <Radar size={32} className="text-blue-500 animate-spin mb-4" />
                        <p className="font-mono text-sm">ANALYZING MARKET STREAMS...</p>
                    </>
                 ) : (
                    <>
                        <AlertTriangle size={32} className="text-slate-400 dark:text-slate-600 mb-4" />
                        <p className="font-cyber font-bold text-sm text-slate-600 dark:text-slate-400">NO SIGNIFICANT SIGNALS</p>
                        <p className="font-mono text-xs text-slate-500 mt-2">NO EVENTS MATCHING YOUR FILTERS IN THIS TIMEFRAME.</p>
                    </>
                 )}
            </div>
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
        
        <style>{`
          @keyframes progress {
             0% { width: 0%; margin-left: 0%; }
             50% { width: 50%; margin-left: 25%; }
             100% { width: 0%; margin-left: 100%; }
          }
          .animate-progress {
             animation: progress 2s infinite ease-in-out;
          }
        `}</style>
      </div>
    </div>
  );
};

export default ReportView;
