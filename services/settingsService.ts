
import { SystemSettings, ProviderSetting, DataStrategy, ScoreConfig, ScoringWeights } from '../types';
import { logger } from './logger';

const STORAGE_KEY = 'streetWolf_system_settings';

const DEFAULT_PROVIDERS: ProviderSetting[] = [
    { 
        id: 'finnhub', 
        name: 'Finnhub', 
        enabled: true, 
        priority: 1, 
        limitDesc: '60 calls/min. Fast Prices.' 
    },
    { 
        id: 'twelve', 
        name: 'Twelve Data', 
        enabled: true, 
        priority: 2, 
        limitDesc: '800 credits/day. Great for Forex/Crypto.' 
    },
    { 
        id: 'fmp', 
        name: 'Financial Modeling Prep', 
        enabled: true, 
        priority: 3, 
        limitDesc: '250 calls/day. Deep Data.' 
    },
    { 
        id: 'newsdata', 
        name: 'NewsData.io', 
        enabled: true, 
        priority: 4, 
        limitDesc: '200 requests/day. Broad coverage.' 
    },
    { 
        id: 'alphavantage', 
        name: 'Alpha Vantage', 
        enabled: true, 
        priority: 5, 
        limitDesc: '25 requests/day. Slow but accurate.' 
    },
    { 
        id: 'newsapi', 
        name: 'NewsAPI.org', 
        enabled: false, // Default off due to CORS on free tier
        priority: 6, 
        limitDesc: '100 req/day (Free). CORS Restricted.' 
    }
];

const DEFAULT_STRATEGY: DataStrategy = {
    indices: 'HYBRID',
    news: 'HYBRID',
    assets: 'HYBRID',
    macro: 'HYBRID',
    fearGreed: 'ORACLE' 
};

// Base Logic: Balanced
const BASE_WEIGHTS: ScoringWeights = {
    earnings: 35,
    mergers: 40,
    macro: 30,
    partnership: 25,
    layoffs: 25,
    regulatory: 40,
    upgrade: 20,
    
    // New Quality Metrics Defaults
    source: 30,    // Tier 1 sources get +30
    recency: 25,   // < 4h gets +25
    impact: 20,    // 'High' tag gets +20
    relevance: 40  // Direct Keyword match gets +40
};

// Ticker Logic: Accuracy focus
const TICKER_WEIGHTS: ScoringWeights = {
    ...BASE_WEIGHTS,
    earnings: 50,
    mergers: 45,
    macro: 10,
    relevance: 60, // Must match the ticker
    source: 20
};

// Dashboard Logic: Big Picture focus
const DASHBOARD_WEIGHTS: ScoringWeights = {
    ...BASE_WEIGHTS,
    macro: 50,
    mergers: 40,
    impact: 40,    // Prefer high impact flags
    recency: 35    // Prefer breaking news
};

const DEFAULT_TRUSTED_DOMAINS = [
    'reuters.com', 'bloomberg.com', 'wsj.com', 'cnbc.com', 'ft.com', 
    'barrons.com', 'sec.gov', 'federalreserve.gov', 'bls.gov', 'treasury.gov', 
    'prnewswire.com', 'businesswire.com', 'benzinga.com', 'marketwatch.com', 
    'finance.yahoo.com', 'seekingalpha.com', 'investors.com'
];

const DEFAULT_SETTINGS: SystemSettings = {
    dataStrategy: DEFAULT_STRATEGY,
    providers: DEFAULT_PROVIDERS,
    scoring: {
        dashboard: { minScoreThreshold: 65, weights: DASHBOARD_WEIGHTS }, 
        topic: { minScoreThreshold: 50, weights: BASE_WEIGHTS },
        ticker: { minScoreThreshold: 40, weights: TICKER_WEIGHTS },
        customSignals: []
    },
    filters: {
        noiseRegex: "(class action|lawsuit|shareholder rights|investigation|reminder to investors|dividend declaration|form 8-k|sec filing|submission|notice to investors|alert:|patent granted|insider trading|motley fool|stock alert|why i like|top stocks to|zacks rank|accesswire|guru|opinion|editorial|letter to|prediction|could hit|maybe|wild|cramer)",
        trustedDomains: DEFAULT_TRUSTED_DOMAINS
    },
    system: {
        cacheStrategy: {
            prices: 5,   // 5 Minutes
            news: 60,    // 1 Hour
            macro: 24    // 24 Hours
        },
        newsFetchLimit: 40, // Default batch size
        debugMode: false
    }
};

class SettingsService {
    private settings: SystemSettings;

    constructor() {
        this.settings = this.load();
    }

    private load(): SystemSettings {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) return DEFAULT_SETTINGS;
            
            const parsed = JSON.parse(stored);
            
            // Migration: Providers List
            let mergedProviders = DEFAULT_PROVIDERS;
            if (parsed.providers && Array.isArray(parsed.providers)) {
                const oldMap = new Map<string, any>(parsed.providers.map((p: any) => [p.id, p]));
                mergedProviders = DEFAULT_PROVIDERS.map(def => {
                    const existing = oldMap.get(def.id);
                    return existing ? { ...def, enabled: existing.enabled, priority: existing.priority } : def;
                });
                mergedProviders.sort((a, b) => a.priority - b.priority);
            }

            // Migration: Scoring (Deep Merge to ensure new keys exist)
            let mergedScoring = DEFAULT_SETTINGS.scoring;
            if (parsed.scoring) {
                // Helper to merge individual weight configs
                const mergeConfig = (def: ScoreConfig, inc: any): ScoreConfig => ({
                    minScoreThreshold: inc?.minScoreThreshold ?? def.minScoreThreshold,
                    weights: { ...def.weights, ...(inc?.weights || {}) }
                });

                mergedScoring = {
                    dashboard: mergeConfig(DEFAULT_SETTINGS.scoring.dashboard, parsed.scoring.dashboard),
                    topic: mergeConfig(DEFAULT_SETTINGS.scoring.topic, parsed.scoring.topic),
                    ticker: mergeConfig(DEFAULT_SETTINGS.scoring.ticker, parsed.scoring.ticker),
                    customSignals: parsed.scoring.customSignals || []
                };
            }

            // Migration: Cache
            let cacheStrat = DEFAULT_SETTINGS.system.cacheStrategy;
            if (parsed.system?.cacheStrategy) {
                cacheStrat = { ...DEFAULT_SETTINGS.system.cacheStrategy, ...parsed.system.cacheStrategy };
            }

            // Migration: Filters (Ensure trustedDomains exists)
            let mergedFilters = DEFAULT_SETTINGS.filters;
            if (parsed.filters) {
                mergedFilters = {
                    noiseRegex: parsed.filters.noiseRegex || DEFAULT_SETTINGS.filters.noiseRegex,
                    trustedDomains: Array.isArray(parsed.filters.trustedDomains) 
                        ? parsed.filters.trustedDomains 
                        : DEFAULT_SETTINGS.filters.trustedDomains
                };
            }

            return {
                ...DEFAULT_SETTINGS,
                ...parsed,
                dataStrategy: parsed.dataStrategy ? { ...DEFAULT_STRATEGY, ...parsed.dataStrategy } : DEFAULT_STRATEGY,
                scoring: mergedScoring,
                filters: mergedFilters,
                system: { 
                    ...DEFAULT_SETTINGS.system, 
                    ...parsed.system, 
                    cacheStrategy: cacheStrat,
                    newsFetchLimit: parsed.system?.newsFetchLimit || 40 // Default if missing
                },
                providers: mergedProviders
            };
        } catch (e) {
            logger.error('SYSTEM', 'Failed to load settings', e);
            return DEFAULT_SETTINGS;
        }
    }

    get(): SystemSettings {
        return this.settings;
    }

    // New: Expose Defaults for Reset Logic
    getDefaults(): SystemSettings {
        return DEFAULT_SETTINGS;
    }

    save(newSettings: SystemSettings) {
        this.settings = newSettings;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
            
            // FLUSH CACHE PROTOCOL
            // We must wipe the data caches so the new scoring weights and fetch limits apply immediately on reboot.
            const keysToFlush = ['streetWolf_macro', 'streetWolf_fearGreed', 'streetWolf_indices'];
            keysToFlush.forEach(k => localStorage.removeItem(k));
            
            logger.info('SYSTEM', 'Settings Saved & Cache Flushed');
        } catch (e) {
            logger.error('SYSTEM', 'Failed to save settings', e);
        }
    }

    // Helper to import JSON config
    import(jsonConfig: string): boolean {
        try {
            const parsed = JSON.parse(jsonConfig);
            // Basic validation
            if (!parsed.dataStrategy || !parsed.scoring) throw new Error("Invalid Config");
            this.save({ ...DEFAULT_SETTINGS, ...parsed });
            return true;
        } catch {
            return false;
        }
    }

    reset() {
        this.save(DEFAULT_SETTINGS);
        return DEFAULT_SETTINGS;
    }
}

export const settingsService = new SettingsService();
