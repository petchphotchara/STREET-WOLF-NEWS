
import React, { useState, useEffect } from 'react';
import { NewsItem, Watchlist, NewsFilter } from './types';
import { useMarketEngine } from './hooks/useMarketEngine';
import { useAuth } from './hooks/useAuth';
import { configService } from './services/configService';
import { initializeFirebase } from './services/firebase';
import ThemeToggle from './components/ThemeToggle';
import MarketLoader from './components/MarketLoader';
import DashboardView from './components/DashboardView';
import ReportView from './components/ReportView';
import ChatBuddy from './components/ChatBuddy';
import SavedNewsModal from './components/SavedNewsModal';
import WatchlistModal from './components/WatchlistModal';
import MarketSidebar from './components/MarketSidebar';
import SearchBar from './components/SearchBar';
import LoginView from './components/LoginView';
import CyberTooltip from './components/CyberTooltip';
import WolfLogo from './components/WolfLogo';
import StatusStream from './components/StatusStream';
import AmbiguityModal from './components/AmbiguityModal';
import SettingsModal from './components/SettingsModal';
import { MessageCircle, Bookmark, Eye, LogOut, Settings, PanelLeft } from 'lucide-react';

// --- MAIN TERMINAL COMPONENT ---
// This is the actual app, rendered only after system boot.
const StreetWolfTerminal: React.FC = () => {
  const { user, loading: authLoading, error: authError, loginGoogle, loginGuest, logout } = useAuth();
  
  const [isDark, setIsDark] = useState(true);
  const [topic, setTopic] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Default closed on mobile, logic handles desktop
  
  const { 
      data, 
      report, 
      loading, 
      executeSearch, 
      clearReport, 
      searchState, 
      resolveAmbiguity,
      refreshDashboard 
  } = useMarketEngine();

  // Persistence
  const [savedSearches, setSavedSearches] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('streetWolf_savedSearches') || '[]'); } catch { return []; }
  });
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('streetWolf_searchHistory') || '[]'); } catch { return []; }
  });
  const [savedArticles, setSavedArticles] = useState<NewsItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('streetWolf_savedArticles') || '[]'); } catch { return []; }
  });
  const [watchlists, setWatchlists] = useState<Watchlist[]>(() => {
      try { 
        const saved = localStorage.getItem('streetWolf_watchlists');
        return saved ? JSON.parse(saved) : [{ id: 'default-1', name: 'My Portfolio', symbols: ['BTC', 'ETH', 'NVDA'], color: 'bg-blue-500' }];
      } catch { return []; }
  });

  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  const [isWatchlistModalOpen, setIsWatchlistModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState<NewsItem | null>(null);

  // Effects
  useEffect(() => { localStorage.setItem('streetWolf_savedSearches', JSON.stringify(savedSearches)); }, [savedSearches]);
  useEffect(() => { localStorage.setItem('streetWolf_searchHistory', JSON.stringify(searchHistory)); }, [searchHistory]);
  useEffect(() => { localStorage.setItem('streetWolf_savedArticles', JSON.stringify(savedArticles)); }, [savedArticles]);
  useEffect(() => { localStorage.setItem('streetWolf_watchlists', JSON.stringify(watchlists)); }, [watchlists]);

  // Force open sidebar on large screens on init
  useEffect(() => {
     if (window.innerWidth >= 1024) setIsSidebarOpen(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) { root.classList.add('dark'); root.classList.remove('light-mode'); }
    else { root.classList.remove('dark'); root.classList.add('light-mode'); }
  }, [isDark]);

  // --- RENDERING ---

  if (authLoading) {
      return (
        <div className="min-h-screen bg-[#050508] flex items-center justify-center">
             <MarketLoader />
        </div>
      );
  }

  if (!user) {
      return <LoginView onGoogleLogin={loginGoogle} onGuestLogin={loginGuest} error={authError} />;
  }

  const PRESET_SHORTCUTS = [
    { code: 'Mag 7', label: 'Magnificent 7 Stocks' },
    { code: 'AI & Chips', label: 'Artificial Intelligence & Semiconductors' },
    { code: 'Crypto', label: 'Cryptocurrency Market' },
    { code: 'Fed/Macro', label: 'Federal Reserve & Macro Economy' },
    { code: 'Biotech', label: 'Biotech & Pharma' },
    { code: 'China', label: 'China Markets' },
    { code: 'Earnings', label: 'Earnings Season' }
  ];

  const performSearch = (term: string, range: string, filter: NewsFilter, customDate?: string) => {
      if (!term) return;
      setTopic(term);
      addToHistory(term);
      executeSearch(term, range, filter, customDate);
  };

  const addToHistory = (query: string) => {
      setSearchHistory(prev => {
          const filtered = prev.filter(item => item !== query);
          return [query, ...filtered].slice(0, 8);
      });
  };

  const handleWatchlistClick = (list: Watchlist) => {
      if (list.symbols.length === 0) { setIsWatchlistModalOpen(true); return; }
      performSearch(`${list.name} Portfolio`, 'Latest', { strict: true });
  };

  const toggleSaveSearch = () => {
    if (!topic) return;
    if (savedSearches.includes(topic)) setSavedSearches(s => s.filter(i => i !== topic));
    else setSavedSearches(s => [...s, topic]);
  };

  const handleBookmark = (item: NewsItem) => {
    const exists = savedArticles.some(saved => saved.url === item.url);
    if (exists) setSavedArticles(s => s.filter(i => i.url !== item.url));
    else setSavedArticles(s => [...s, item]);
  };

  const handleLogoClick = () => { clearReport(); setTopic(''); };
  const handleTickerClick = (t: string) => { setTopic(t); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans selection:bg-cyber-cyan selection:text-black ${isDark ? 'bg-cyber-dark text-slate-200' : 'bg-slate-100 text-slate-900'}`}>
      
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-10" 
           style={{ backgroundImage: isDark ? 'linear-gradient(rgba(0,243,255,0.1) 1px, transparent 1px)' : undefined, backgroundSize: '40px 40px' }}>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-[1800px]">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-6 md:mb-10 border-b border-slate-300 dark:border-slate-700/50 pb-6 gap-6">
          
          <div className="flex items-center gap-5 w-full md:w-auto">
              {/* SIDEBAR TOGGLE BUTTON */}
              <CyberTooltip content={isSidebarOpen ? "Close Market Pulse" : "Open Market Pulse"} position="bottom">
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className={`
                        flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl border transition-all duration-300 shrink-0
                        ${isSidebarOpen
                            ? 'bg-blue-600/10 border-blue-600/50 text-blue-600 dark:bg-cyber-cyan/10 dark:border-cyber-cyan/50 dark:text-cyber-cyan shadow-[0_0_15px_rgba(59,130,246,0.3)] dark:shadow-[0_0_15px_rgba(0,243,255,0.3)]'
                            : 'bg-white border-slate-300 text-slate-400 hover:bg-slate-50 hover:text-slate-600 hover:border-slate-400 dark:bg-slate-900 dark:border-slate-700/50 dark:text-slate-500 dark:hover:text-slate-300 dark:hover:border-slate-600'
                        }
                    `}
                >
                    <PanelLeft size={22} strokeWidth={isSidebarOpen ? 2.5 : 2} className={`transition-transform duration-300 ${isSidebarOpen ? '' : 'scale-90 opacity-80'}`} />
                </button>
              </CyberTooltip>

              <div className="h-10 w-px bg-slate-300 dark:bg-slate-800"></div>

              {/* LOGO */}
              <button onClick={handleLogoClick} className="flex items-center gap-4 hover:opacity-80 transition-opacity text-left group">
                <div className={`w-12 h-12 md:w-14 md:h-14 bg-slate-900 border border-slate-700/50 rounded-xl flex items-center justify-center shadow-lg dark:shadow-neon-cyan overflow-hidden relative ${!loading.global ? 'animate-pulse' : ''}`}>
                   <div className="relative z-10">
                      <WolfLogo size="sm" />
                   </div>
                   <div className="absolute inset-0 bg-white/5 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none"></div>
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-cyber font-bold tracking-wider text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyber-cyan dark:to-white">STREET WOLF</h1>
                  <p className="text-[10px] md:text-xs font-mono text-slate-500 dark:text-slate-400">AI-POWERED MARKET HUNTER</p>
                </div>
              </button>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 md:gap-4 w-full md:w-auto justify-center md:justify-end">
            <div className="hidden sm:flex items-center gap-2 mr-2 px-3 py-1 bg-slate-200 dark:bg-slate-800 rounded-full border border-slate-300 dark:border-slate-700">
                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-[10px] text-white font-bold">
                    {user.email?.charAt(0).toUpperCase() || 'G'}
                </div>
                <span className="text-xs font-mono text-slate-600 dark:text-slate-400 max-w-[100px] truncate">{user.email}</span>
            </div>

            {/* GEAR ICON: SYSTEM CONFIG */}
            <CyberTooltip content="System Configuration">
                <button onClick={() => setIsSettingsModalOpen(true)} className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors">
                    <Settings size={18} />
                </button>
            </CyberTooltip>

            <CyberTooltip content="Your Watchlists" position="bottom">
                <button onClick={() => setIsWatchlistModalOpen(true)} className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    <Eye size={18} className="text-blue-600 dark:text-blue-400" /> <span className="hidden sm:inline text-sm font-bold text-slate-700 dark:text-slate-200">WATCHLISTS</span>
                </button>
            </CyberTooltip>
            <CyberTooltip content="Saved Articles" position="bottom">
                <button onClick={() => setIsSavedModalOpen(true)} className="relative flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    <Bookmark size={18} className="text-slate-600 dark:text-slate-300" /> <span className="hidden sm:inline text-sm font-bold text-slate-700 dark:text-slate-200">SAVED</span>
                    {savedArticles.length > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full">{savedArticles.length}</span>}
                </button>
            </CyberTooltip>
            
            <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />

            <CyberTooltip content="Log Out">
                <button onClick={logout} className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors">
                    <LogOut size={16} />
                </button>
            </CyberTooltip>
          </div>
        </header>

        {/* Main Grid */}
        <div className="flex flex-col lg:flex-row gap-8 relative">
            <MarketSidebar 
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                indices={data.indices} 
                fearGreed={data.fearGreed} 
                macro={data.macro} 
                isLoading={loading.global || loading.dashboardUpdating} 
                onRefresh={() => refreshDashboard(true)}
            />
            
            <div className="flex-1 min-w-0">
                <SearchBar 
                    topic={topic} 
                    setTopic={setTopic} 
                    onSearch={performSearch}
                    savedSearches={savedSearches}
                    toggleSaveSearch={toggleSaveSearch}
                    searchHistory={searchHistory}
                    onHistorySelect={(t) => performSearch(t, 'Latest', { strict: true })}
                    isLoading={searchState.isSearching}
                    watchlists={watchlists}
                    onWatchlistClick={handleWatchlistClick}
                    onRemoveSavedSearch={(t) => setSavedSearches(s => s.filter(i => i !== t))}
                    onPresetClick={(l) => performSearch(l, 'Latest', { strict: true })}
                    presetShortcuts={PRESET_SHORTCUTS}
                />

                {/* SEARCH STATUS STREAM */}
                {searchState.isSearching && (
                    <StatusStream logs={searchState.logs} />
                )}

                {/* CONTENT AREA */}
                {!searchState.isSearching && (
                    <>
                        {loading.global && !report && <MarketLoader />}

                        {report && !loading.global && (
                            <ReportView 
                            report={report} 
                            onTickerClick={handleTickerClick}
                            onBookmark={handleBookmark}
                            savedItems={savedArticles.map(i => i.url)}
                            onAskBuddy={(item) => { setChatContext(item); setIsChatOpen(true); }}
                            onTagClick={handleTickerClick}
                            isUpdating={loading.dashboardUpdating}
                            onRefresh={() => performSearch(topic, 'Latest', { strict: true })}
                            />
                        )}

                        {!report && !loading.global && (
                            <DashboardView 
                                data={data} 
                                onTickerClick={handleTickerClick}
                                onBookmark={handleBookmark}
                                savedItems={savedArticles.map(i => i.url)}
                                onAskBuddy={(item) => { setChatContext(item); setIsChatOpen(true); }}
                                onTagClick={handleTickerClick}
                                isUpdating={loading.dashboardUpdating}
                                onRefresh={() => refreshDashboard(true)}
                            />
                        )}
                    </>
                )}
            </div>
        </div>

        {/* AMBIGUITY MODAL */}
        {searchState.ambiguity && (
            <AmbiguityModal 
                query={searchState.ambiguity.query}
                options={searchState.ambiguity.options}
                onSelect={(opt) => {
                    setTopic(opt.value);
                    resolveAmbiguity(opt);
                }}
                onCancel={() => clearReport()}
            />
        )}

        <ChatBuddy 
            isOpen={isChatOpen} 
            onClose={() => setIsChatOpen(false)} 
            contextNews={chatContext} 
            currentReport={report} // Passing the full report context
        />
        <SavedNewsModal isOpen={isSavedModalOpen} onClose={() => setIsSavedModalOpen(false)} savedItems={savedArticles} onRemove={handleBookmark} />
        <WatchlistModal isOpen={isWatchlistModalOpen} onClose={() => setIsWatchlistModalOpen(false)} watchlists={watchlists} setWatchlists={setWatchlists} />
        <SettingsModal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} />
        
        {!isChatOpen && (
            <CyberTooltip content="Chat with Wall St. Buddy" position="top">
                <button onClick={() => { setChatContext(null); setIsChatOpen(true); }} className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 animate-slideUp bg-gradient-to-br from-blue-600 to-blue-500 text-white dark:from-cyber-cyan dark:to-blue-600 dark:text-white">
                    <MessageCircle size={28} />
                </button>
            </CyberTooltip>
        )}

        <footer className="mt-20 border-t border-slate-300 dark:border-slate-800 pt-8 text-center pb-24 lg:pb-8">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-600">GENERATED BY STREET WOLF AI • <span className="text-blue-600 dark:text-cyber-cyan">v3.6.0</span></p>
        </footer>
      </div>
    </div>
  );
};

// --- APP BOOTSTRAPPER ---
const App: React.FC = () => {
    const [systemReady, setSystemReady] = useState(false);

    useEffect(() => {
        const boot = async () => {
            await configService.ensureLoaded();
            initializeFirebase();
            setSystemReady(true);
        };
        boot();
    }, []);

    if (!systemReady) {
        return (
            <div className="min-h-screen bg-[#050508] flex flex-col items-center justify-center">
                <MarketLoader />
                <p className="mt-4 text-[10px] font-mono text-cyan-500/50 animate-pulse tracking-[0.5em]">DECRYPTING SECURE KEYS...</p>
            </div>
        );
    }

    return <StreetWolfTerminal />;
}

export default App;
