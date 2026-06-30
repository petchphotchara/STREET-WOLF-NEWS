
import { useState, useEffect, useCallback } from 'react';
import { 
    MarketIndex, FearAndGreed, MacroItem, NewsItem, MarketReport, NewsFilter, StatusLog, AmbiguityOption 
} from '../types';
import { marketService, analyzeSearchIntent, getLocalAmbiguityOptions } from '../services/marketService';
import { 
    generateComprehensiveReport,
    analyzeMarketIntel,
    expandSearchQuery
} from '../services/geminiService';
import { cacheService } from '../services/cacheService';
import { logger } from '../services/logger';

export const useMarketEngine = () => {
    const [indices, setIndices] = useState<MarketIndex[]>([]);
    const [fearGreed, setFearGreed] = useState<FearAndGreed[]>([]);
    const [macro, setMacro] = useState<MacroItem[]>([]);
    const [topNews, setTopNews] = useState<NewsItem[]>([]);
    const [report, setReport] = useState<MarketReport | null>(null);
    const [globalLoading, setGlobalLoading] = useState(true);
    const [isDashboardUpdating, setIsDashboardUpdating] = useState(false);
    
    // Search State
    const [isSearching, setIsSearching] = useState(false);
    const [statusLogs, setStatusLogs] = useState<StatusLog[]>([]);
    const [ambiguityData, setAmbiguityData] = useState<{ query: string, options: AmbiguityOption[] } | null>(null);

    // Helper to add log (Used for UI display)
    const addLog = (message: string, type: StatusLog['type'] = 'info') => {
        setStatusLogs(prev => [...prev, { id: Date.now().toString(), message, type, timestamp: Date.now() }]);
        // Mirror important UI logs to the backyard console
        if (type === 'error') logger.error('SEARCH', message);
        else if (type === 'ai') logger.info('SEARCH', message);
    };

    const fetchWithCache = async (
        key: string, 
        fetcher: () => Promise<any>, 
        expiryHours: number
    ) => {
        try {
            const cached = localStorage.getItem(`streetWolf_${key}`);
            if (cached) {
                const parsed = JSON.parse(cached);
                const now = Date.now();
                const age = (now - parsed.timestamp) / (1000 * 60 * 60);
                if (age < expiryHours) {
                    return parsed.data;
                }
            }
            const data = await fetcher();
            localStorage.setItem(`streetWolf_${key}`, JSON.stringify({
                data,
                timestamp: Date.now()
            }));
            return data;
        } catch {
            return await fetcher();
        }
    };

    const refreshDashboard = useCallback(async (fullRefresh = false) => {
        setIsDashboardUpdating(true);
        try {
            logger.info('SYSTEM', 'Refreshing Dashboard Data...');
            
            // 1. Indices (Always Live)
            const rawIndices = await marketService.getIndices();
            setIndices(rawIndices);

            // 2. News (Always Live)
            const rawNews = await marketService.getNews('market', 'Latest');
            const processedNews = await analyzeMarketIntel(rawNews, 'Global Markets');
            setTopNews(processedNews);

            // 3. Cached Items (Only if fullRefresh or missing)
            if (fullRefresh || fearGreed.length === 0) {
                const fg = await marketService.getFearAndGreed(); // Bypass cache on manual refresh if needed, or stick to cache
                setFearGreed(fg);
            } else if (fearGreed.length === 0) {
                 const fg = await fetchWithCache('fearGreed', () => marketService.getFearAndGreed(), 24);
                 setFearGreed(fg);
            }

            if (fullRefresh || macro.length === 0) {
                 const mac = await marketService.getMacroData();
                 setMacro(mac);
            } else if (macro.length === 0) {
                 const mac = await fetchWithCache('macro', () => marketService.getMacroData(), 168);
                 setMacro(mac);
            }

        } catch (e) {
            logger.error('SYSTEM', "Refresh Failed", e);
        } finally {
            setIsDashboardUpdating(false);
            setGlobalLoading(false);
        }
    }, [fearGreed.length, macro.length]);

    useEffect(() => {
        refreshDashboard(false);
    }, [refreshDashboard]);

    const executeSearch = useCallback(async (
        searchTerm: string, 
        range: string, 
        filter: NewsFilter,
        customDateString?: string
    ) => {
        setReport(null);
        setAmbiguityData(null);
        setStatusLogs([]);
        setIsSearching(true);
        addLog(`Starting Search: "${searchTerm}"`, 'info');

        try {
            // 1. Check Vault (Cache)
            const cachedReport = await cacheService.getReport(searchTerm, range, filter);
            if (cachedReport) {
                addLog('Loaded from Cache', 'success');
                logger.info('CACHE', 'Cache Hit', searchTerm);
                await new Promise(r => setTimeout(r, 600)); // Fake delay for UX
                setReport(cachedReport);
                setIsSearching(false);
                return;
            }

            // 2. Intent Analysis (Fast Lane Check)
            addLog('Analyzing Intent', 'ai');
            let strategy = analyzeSearchIntent(searchTerm);

            const localAmbiguityOptions = getLocalAmbiguityOptions(searchTerm);
            if (strategy.intent !== 'Specific' && localAmbiguityOptions.length > 0) {
                addLog('Ambiguous Query', 'warning');
                logger.warn('SEARCH', 'Local Ambiguity Gate', localAmbiguityOptions);
                setAmbiguityData({ query: searchTerm, options: localAmbiguityOptions });
                setIsSearching(false);
                return;
            }
            
            // 3. Smart Lane (Expansion) if needed
            // If it's NOT a specific ticker, we call Gemini to expand coverage
            if (strategy.intent !== 'Specific') {
                addLog('Expanding Query', 'ai');
                
                const expansion = await expandSearchQuery(searchTerm);

                // AMBIGUITY CHECK
                if (expansion.isAmbiguous && expansion.options && expansion.options.length > 0) {
                    addLog('Ambiguous Query', 'warning');
                    logger.warn('SEARCH', 'Ambiguous Query', expansion.options);
                    setAmbiguityData({ query: searchTerm, options: expansion.options });
                    setIsSearching(false); // Stop loader, show modal
                    return;
                }

                if (expansion.tickers.length > 0) {
                     addLog(`Targets Found: ${expansion.tickers.join(', ')}`, 'success');
                     strategy.expandedKeywords = expansion.tickers;
                     strategy.tickers = expansion.tickers; // Upgrade strategy to look for these assets
                }
            } else {
                addLog(`Target: ${strategy.tickers[0]}`, 'success');
            }

            // 4. Execution (Fetch Data)
            addLog('Fetching Data...', 'info');
            
            // Parallel Fetch: Quote + News
            const [quote, rawNews] = await Promise.all([
                marketService.getAssetQuote(strategy.tickers[0] || searchTerm),
                marketService.getNews(strategy, range, filter)
            ]);

            if (rawNews.length === 0) {
                 addLog('No Data Found', 'warning');
                 // If we had a deep search fallback, it would go here.
            } else {
                 addLog(`Processing Data...`, 'info');
            }

            // 5. Synthesis (Gemini Bundle)
            addLog('Generating Report...', 'ai');
            
            const { items: enrichedNews, summary, warning } = await generateComprehensiveReport(
                searchTerm, 
                quote, 
                rawNews
            );

            const finalReport: MarketReport = {
                topic: searchTerm,
                summary,
                items: enrichedNews,
                marketStatus: quote || undefined,
                warning
            };

            setReport(finalReport);
            cacheService.saveReport(searchTerm, range, filter, finalReport);
            
        } catch (e) {
            console.error("Search failed", e);
            addLog('Search Failed', 'error');
            setReport(prev => prev ? { ...prev, warning: "Connection lost." } : null);
        } finally {
            setIsSearching(false);
        }
    }, []);

    const clearReport = useCallback(() => {
        setReport(null);
        setAmbiguityData(null);
        setStatusLogs([]);
    }, []);

    const resolveAmbiguity = (option: AmbiguityOption) => {
        // Rerun search with the specific value
        // Note: We might want to pass a flag to skip expansion next time, but analyzeSearchIntent usually catches specific things
        executeSearch(option.value, 'Latest', { strict: true });
    };

    return {
        data: { indices, fearGreed, macro, topNews },
        report,
        searchState: {
            isSearching,
            logs: statusLogs,
            ambiguity: ambiguityData
        },
        loading: { global: globalLoading, dashboardUpdating: isDashboardUpdating },
        executeSearch,
        resolveAmbiguity,
        clearReport,
        refreshDashboard
    };
};
