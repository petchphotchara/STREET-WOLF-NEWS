
import { MarketStatus, NewsItem, MarketIndex, NewsFilter, SearchStrategy, FearAndGreed, MacroItem, DataMode, ScoreConfig, ScoringWeights, AmbiguityOption } from '../types';
import { configService } from './configService';
import { settingsService } from './settingsService';
import { FALLBACK_NEWS, FALLBACK_INDICES, FALLBACK_MACRO, FALLBACK_FEAR_GREED, STATIC_ASSET_METADATA } from './fallbackData';
import { logger } from './logger';
import { fetchLiveMarketData } from './geminiService';

// Indices: Use real Index Symbols
const INDICES_MAP = [
    { name: 'S&P 500', symbol: '^GSPC' },   
    { name: 'Nasdaq', symbol: '^IXIC' },    
    { name: 'Dow Jones', symbol: '^DJI' },  
    { name: 'Gold', symbol: 'GC=F' },       
    { name: 'Bitcoin', symbol: 'BTC-USD' }
];

// --- LAYER 1: ENTITY MAPPING (Name -> Ticker) ---
const ENTITY_MAP: Record<string, string> = {
    'NVIDIA': 'NVDA', 'TESLA': 'TSLA', 'APPLE': 'AAPL', 'MICROSOFT': 'MSFT',
    'AMAZON': 'AMZN', 'META': 'META', 'FACEBOOK': 'META', 'ALPHABET': 'GOOGL', 'GOOGLE': 'GOOGL',
    'NETFLIX': 'NFLX', 'AMD': 'AMD', 'INTEL': 'INTC', 'TSMC': 'TSM', 'BROADCOM': 'AVGO',
    'QUALCOMM': 'QCOM', 'CISCO': 'CSCO', 'ORACLE': 'ORCL', 'ADOBE': 'ADBE', 'SALESFORCE': 'CRM',
    'IBM': 'IBM', 'TEXAS INSTRUMENTS': 'TXN', 'MICRON': 'MU', 'SUPER MICRO': 'SMCI',
    'PALANTIR': 'PLTR', 'SNOWFLAKE': 'SNOW', 'DATADOG': 'DDOG', 'UBER': 'UBER',
    'JPMORGAN': 'JPM', 'GOLDMAN SACHS': 'GS', 'MORGAN STANLEY': 'MS', 'BANK OF AMERICA': 'BAC',
    'WELLS FARGO': 'WFC', 'CITIGROUP': 'C', 'VISA': 'V', 'MASTERCARD': 'MA', 'PAYPAL': 'PYPL',
    'BLOCK': 'SQ', 'SQUARE': 'SQ', 'COINBASE': 'COIN', 'ROBINHOOD': 'HOOD',
    'DISNEY': 'DIS', 'COMCAST': 'CMCSA', 'WARNER BROS': 'WBD', 'PARAMOUNT': 'PARA',
    'WALMART': 'WMT', 'COSTCO': 'COST', 'TARGET': 'TGT', 'HOME DEPOT': 'HD', 'LOWES': 'LOW',
    'NIKE': 'NKE', 'STARBUCKS': 'SBUX', 'MCDONALDS': 'MCD', 'CHIPOTLE': 'CMG',
    'EXXON': 'XOM', 'CHEVRON': 'CVX', 'CONOCOPHILLIPS': 'COP', 'SCHLUMBERGER': 'SLB',
    'LILLY': 'LLY', 'UNITEDHEALTH': 'UNH', 'JOHNSON & JOHNSON': 'JNJ', 'PFIZER': 'PFE', 'MERCK': 'MRK',
    'BOEING': 'BA', 'LOCKHEED': 'LMT', 'RAYTHEON': 'RTX', 'GENERAL ELECTRIC': 'GE',
    'FORD': 'F', 'GENERAL MOTORS': 'GM', 'RIVIAN': 'RIVN', 'LUCID': 'LCID',
    'BITCOIN': 'BTC', 'ETHEREUM': 'ETH', 'SOLANA': 'SOL', 'RIPPLE': 'XRP', 'DOGECOIN': 'DOGE',
    'BLACKROCK': 'BLK', 'BERKSHIRE': 'BRK.B', 'CATERPILLAR': 'CAT', 'DEERE': 'DE'
};

// --- LAYER 2: SAFE SYMBOLS (Unambiguous Tickers) ---
const SAFE_SYMBOLS = new Set([
    'NVDA', 'TSLA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'GOOG', 'META', 'NFLX',
    'AMD', 'INTC', 'QCOM', 'AVGO', 'TXN', 'MU', 'SMCI', 'ARM', 'TSM',
    'JPM', 'BAC', 'WFC', 'GS', 'MS', 'BLK', 'COIN', 'HOOD',
    'DIS', 'WBD', 'CMCSA', 'PARA', 'NFLX',
    'WMT', 'COST', 'TGT', 'HD', 'LOW', 'NKE', 'SBUX', 'MCD', 'CMG',
    'XOM', 'CVX', 'COP', 'SLB', 'OXY', 'VLO',
    'LLY', 'UNH', 'JNJ', 'PFE', 'MRK', 'ABBV', 'TMO', 'DHR',
    'BA', 'LMT', 'RTX', 'NOC', 'GD', 'GE', 'HON', 'MMM', 'CAT', 'DE',
    'BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'AVAX', 'DOT', 'DOGE', 'SHIB',
    'SPY', 'QQQ', 'IWM', 'DIA', 'VIX', 'TLT', 'HYG', 'GLD', 'SLV', 'USO', 'UNG',
    'XLK', 'XLF', 'XLV', 'XLE', 'XLY', 'XLP', 'XLI', 'XLB', 'XLRE', 'XLC', 'XLU',
    'SMH', 'SOXX', 'ARKK', 'BITO', 'GBTC', 'IBIT'
]);

// --- LAYER 3: CONCEPT MAPPING (Keywords -> Broad Tags/Sector ETFs) ---
const CONCEPT_MAP: Record<string, { tags: string[], tickers?: string[] }> = {
    'FED': { tags: ['FederalReserve', 'Macro'], tickers: ['TLT'] },
    'POWELL': { tags: ['FederalReserve', 'Macro'], tickers: [] },
    'RATE CUT': { tags: ['MonetaryPolicy'], tickers: ['TLT', 'TMF'] },
    'INFLATION': { tags: ['CPI', 'Economy'], tickers: [] },
    'CPI': { tags: ['Inflation', 'Macro'], tickers: [] },
    'JOBS': { tags: ['LaborMarket', 'Economy'], tickers: [] },
    'AI': { tags: ['ArtificialIntelligence'], tickers: ['SMH', 'BOTZ'] },
    'CHIPS': { tags: ['Semiconductors'], tickers: ['SMH', 'SOXX'] },
    'SEMICONDUCTOR': { tags: ['Semiconductors'], tickers: ['SMH'] },
    'OIL': { tags: ['Energy', 'Commodities'], tickers: ['USO', 'XLE'] },
    'CRUDE': { tags: ['Energy'], tickers: ['USO'] },
    'GOLD': { tags: ['Commodities', 'PreciousMetals'], tickers: ['GLD'] },
    'SILVER': { tags: ['Commodities'], tickers: ['SLV'] },
    'CRYPTO': { tags: ['Crypto', 'Blockchain'], tickers: ['BITO'] },
    'EV': { tags: ['ElectricVehicles', 'Auto'], tickers: ['DRIV', 'IDRV'] },
    'HOUSING': { tags: ['RealEstate'], tickers: ['XHB', 'VNQ'] },
    'CHINA': { tags: ['Global', 'EmergingMkts'], tickers: ['FXI', 'KWEB'] },
    'EARNINGS': { tags: ['Earnings'], tickers: [] }
};

const LOCAL_AMBIGUITY_MAP: Record<string, AmbiguityOption[]> = {
    'APPLE': [
        { label: 'Apple Inc. (AAPL)', type: 'Stock', value: 'AAPL', description: 'Search the stock directly.' },
        { label: 'Apple consumer topic', type: 'Concept', value: 'Apple consumer ecosystem', description: 'Search broader brand, product, and supply-chain coverage.' }
    ],
    'FORD': [
        { label: 'Ford Motor Co. (F)', type: 'Stock', value: 'F', description: 'Search the stock directly.' },
        { label: 'Ford auto industry topic', type: 'Concept', value: 'Ford automotive market', description: 'Search broader company and industry coverage.' }
    ]
};

const PENALTY_REGEX = /\b(alert|reminder|deadline|lawsuit|class action|earnings date|scheduled to report)\b/i;
const NOISE_REGEX = /\b(class action|lawsuit|shareholder rights|investigation|reminder to investors|dividend declaration|form 8-k|sec filing|submission|notice to investors|alert:|patent granted|insider trading|motley fool|stock alert|why i like|top stocks to|zacks rank|accesswire|guru|opinion|editorial|letter to|prediction|could hit|maybe|wild|cramer)\b/i;

export type AssetType = 'STOCK' | 'CRYPTO';

export interface IMarketProvider {
    id: string;
    name: string;
    supports(type: AssetType): boolean;
    getQuote(symbol: string): Promise<MarketStatus | null>;
    getQuotes(symbols: string[]): Promise<MarketStatus[]>;
    getHistory(symbol: string): Promise<number[]>;
    getNews(strategy: SearchStrategy, range: string, filter: NewsFilter): Promise<NewsItem[]>;
}

// --- HELPER FUNCTIONS ---

export const analyzeSearchIntent = (query: string): SearchStrategy => {
    const clean = query.trim().toUpperCase();

    if (LOCAL_AMBIGUITY_MAP[clean]) {
        return { query: clean, tickers: [], intent: 'General' };
    }
    
    // 1. Direct Ticker Match (e.g., "$TSLA" or "NVDA")
    const isTicker = SAFE_SYMBOLS.has(clean) || (clean.startsWith('$') && SAFE_SYMBOLS.has(clean.substring(1)));
    if (isTicker) {
        return { 
            query: clean.replace('$', ''), 
            tickers: [clean.replace('$', '')], 
            intent: 'Specific' 
        };
    }

    // 2. Entity Map (e.g., "Tesla" -> TSLA)
    if (ENTITY_MAP[clean]) {
        return { 
            query: ENTITY_MAP[clean], 
            tickers: [ENTITY_MAP[clean]], 
            intent: 'Specific' 
        };
    }

    // 3. Crypto Check
    const cryptoKeywords = ['BITCOIN', 'CRYPTO', 'BTC', 'ETH', 'SOLANA', 'DOGE'];
    if (cryptoKeywords.some(k => clean.includes(k))) {
        let ticker = 'BTC-USD'; // Default
        if (clean.includes('ETH') || clean.includes('ETHEREUM')) ticker = 'ETH-USD';
        if (clean.includes('SOL')) ticker = 'SOL-USD';
        return { query: clean, tickers: [ticker], intent: 'Crypto' };
    }

    // 4. General / Sector
    return { query: clean, tickers: [], intent: 'General' };
};

export const getLocalAmbiguityOptions = (query: string): AmbiguityOption[] => {
    const clean = query.trim().toUpperCase();
    return LOCAL_AMBIGUITY_MAP[clean] || [];
};

const normalizeSymbol = (s: string): string => {
    const clean = s.toUpperCase().trim();
    // Common Crypto Normalization for APIs that expect pairs
    if (['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'ADA', 'BNB', 'DOT'].includes(clean)) return `${clean}-USD`;
    return clean;
};

export const calculateRelevance = (item: NewsItem, strategy: SearchStrategy): number => {
    let score = 0;
    const text = (item.headline + ' ' + (item.originalSummary || '')).toLowerCase();
    
    // Direct Ticker Match
    if (strategy.tickers.some(t => text.includes(t.toLowerCase()))) score += 3;
    
    // Keyword Match
    const queryParts = strategy.query.toLowerCase().split(' ');
    const matchCount = queryParts.filter(part => text.includes(part)).length;
    if (matchCount > 0) score += 1;
    if (matchCount === queryParts.length) score += 1; // Full phrase match bonus

    return score;
};

const calculateTrend = (change: number): 'up' | 'down' | 'neutral' => {
    if (change > 0.05) return 'up';
    if (change < -0.05) return 'down';
    return 'neutral';
};

const getDateRangeParams = (rangeStr: string): { from: string, to: string, cutoff: number } => {
    const now = new Date();
    const toStr = now.toISOString().split('T')[0];
    const fromDate = new Date();

    let daysToSubtract = 28;
    switch (rangeStr) {
        case 'Past 24hr': daysToSubtract = 1; break;
        case 'Past Week': daysToSubtract = 7; break;
        case 'Past Month': daysToSubtract = 30; break;
        case 'Past Quarter': daysToSubtract = 90; break;
        case 'Latest': daysToSubtract = 2; break; 
        default: daysToSubtract = 28;
    }

    fromDate.setDate(fromDate.getDate() - daysToSubtract);
    const fromStr = fromDate.toISOString().split('T')[0];

    return { from: fromStr, to: toStr, cutoff: fromDate.getTime() };
};

const calculateMacroScore = (item: NewsItem, weights: ScoringWeights, relevanceMult: number = 1): number => {
    let score = 0;
    const settings = settingsService.get();
    const trustedDomains = settings.filters.trustedDomains || [];
    
    const text = (item.headline + ' ' + (item.originalSummary || '')).toLowerCase();
    const source = (item.source || '').toLowerCase();

    // 1. Content Weighting
    if (/\b(earnings|revenue|guidance|forecast|outlook)\b/i.test(text)) score += weights.earnings;
    if (/\b(merger|acquisition|buyout|takeover)\b/i.test(text)) score += weights.mergers;
    if (/\b(partnership|collaboration|agreement|contract)\b/i.test(text)) score += weights.partnership;
    if (/\b(layoffs|job cuts|restructuring|hiring freeze)\b/i.test(text)) score += weights.layoffs;
    if (/\b(inflation|cpi|ppi|pce|rate cut|rate hike|powell|fomc)\b/i.test(text)) score += weights.macro;
    if (/\b(fda|approval|phase [1-3]|lawsuit|sec probe|investigation)\b/i.test(text)) score += weights.regulatory;
    if (/\b(upgrade|downgrade|price target|analyst|buy rating|sell rating)\b/i.test(text)) score += weights.upgrade;

    if (/\b(debt|loan|bond|credit) default\b/i.test(text)) score += 50;
    if (/\b(bankruptcy|chapter 11|insolvency)\b/i.test(text)) score += 50;

    settings.scoring.customSignals.forEach(signal => {
        if (text.includes(signal.term.toLowerCase())) {
            score += signal.score;
        }
    });

    if (PENALTY_REGEX.test(text)) score -= 25;

    // Source Scoring Check (Dynamic)
    const isTrusted = trustedDomains.some(d => source.includes(d.toLowerCase()));
    
    if (isTrusted) {
        score += weights.source;
    } else if (source.includes('finance') || source.includes('marketwatch')) {
        score += (weights.source / 2);
    } else {
        score += 5;
    }

    const now = Date.now();
    const itemTime = new Date(item.date || now).getTime();
    const ageHours = (now - itemTime) / (1000 * 60 * 60);
    if (ageHours < 4) score += weights.recency;
    else if (ageHours < 24) score += (weights.recency / 2);

    if (item.impactLevel === 'High') score += weights.impact;

    if (relevanceMult >= 3) score += weights.relevance;
    else if (relevanceMult >= 2) score += (weights.relevance / 2);

    if (/[0-9]%/.test(item.headline)) score += 5;
    if (/\$[0-9]/.test(item.headline)) score += 5;

    if (text.includes('opinion') || text.includes('why i') || text.includes('fool')) return -50; 

    return Math.max(0, Math.min(100, score));
};

const enrichNewsLocally = (items: NewsItem[]): NewsItem[] => {
    return items.map(item => {
        const text = (item.headline + ' ' + (item.originalSummary || '')).toUpperCase();
        const detectedTags = new Set(item.tags || []);
        const detectedAssets = new Set(item.relatedAssets || []);

        const directTickerMatches = text.match(/\$[A-Z]{2,5}\b/g);
        if (directTickerMatches) {
            directTickerMatches.forEach(t => detectedAssets.add(t.replace('$', '')));
        }

        Object.entries(ENTITY_MAP).forEach(([name, ticker]) => {
            if (text.includes(name)) {
                detectedAssets.add(ticker);
            }
        });

        SAFE_SYMBOLS.forEach(symbol => {
            const regex = new RegExp(`\\b${symbol}\\b`, 'i'); 
            if (regex.test(text)) {
                detectedAssets.add(symbol);
            }
        });

        Object.entries(CONCEPT_MAP).forEach(([keyword, metadata]) => {
            if (text.includes(keyword)) {
                if (metadata.tags) metadata.tags.forEach(t => detectedTags.add(t));
                if (metadata.tickers) metadata.tickers.forEach(t => detectedAssets.add(t));
            }
        });

        const garbageTags = ['BUSINESS', 'NEWS', 'TOP NEWS', 'GENERAL', 'MARKET', 'UNDEFINED', 'FINANCE', 'COMPANIES', 'TRADING', 'INVESTING'];
        let cleanTags = Array.from(detectedTags).filter(t => !garbageTags.includes(t.toUpperCase()));
        
        if (detectedAssets.size > 0 && cleanTags.length === 0) {
            cleanTags.push('Stocks');
        } else if (cleanTags.length === 0) {
            cleanTags.push('Market');
        }

        return {
            ...item,
            tags: cleanTags.slice(0, 4), 
            relatedAssets: Array.from(detectedAssets).slice(0, 5) // Limit to 5 badges
        };
    });
};

const deduplicateNews = (items: NewsItem[]): NewsItem[] => {
    if (items.length === 0) return [];
    const sorted = [...items].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    const uniqueItems: NewsItem[] = [];

    const getJaccardSimilarity = (str1: string, str2: string): number => {
        const clean1 = str1.toLowerCase().replace(/[^\w\s]/g, '');
        const clean2 = str2.toLowerCase().replace(/[^\w\s]/g, '');
        const set1 = new Set(clean1.split(/\s+/));
        const set2 = new Set(clean2.split(/\s+/));
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        return intersection.size / union.size;
    };

    sorted.forEach(item => {
        const itemDate = new Date(item.date || Date.now()).getTime();

        const isDuplicate = uniqueItems.some(existing => {
            const existingDate = new Date(existing.date || Date.now()).getTime();
            const timeDiffHours = Math.abs(existingDate - itemDate) / (1000 * 60 * 60);

            if (timeDiffHours > 6) return false;
            const similarity = getJaccardSimilarity(item.headline, existing.headline);
            
            if (similarity > 0.40) {
                if ((item.score || 0) > (existing.score || 0) + 10) return true; 
                return true;
            }
            return false;
        });

        if (!isDuplicate) uniqueItems.push(item);
    });

    return uniqueItems;
};

// --- PROVIDER IMPLEMENTATIONS ---

class AlphaVantageProvider implements IMarketProvider {
    id = 'alphavantage';
    name = 'Alpha Vantage';
    constructor(private key: string) {}
    supports(type: AssetType): boolean { return type === 'STOCK'; } // AV crypto is messy
    async getQuote(symbol: string): Promise<MarketStatus | null> {
        if (!this.key) return null;
        try {
            const res = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.key}`);
            const data = await res.json();
            const quote = data['Global Quote'];
            if (!quote || !quote['05. price']) return null;
            const price = parseFloat(quote['05. price']);
            const changeP = parseFloat(quote['10. change percent'].replace('%', ''));
            return {
                symbol,
                price: price.toFixed(2),
                change: `${changeP >= 0 ? '+' : ''}${changeP.toFixed(2)}%`,
                trend: calculateTrend(changeP),
                volume: quote['06. volume']
            };
        } catch { return null; }
    }
    // AV doesn't support batch, so we sequentially map
    async getQuotes(symbols: string[]): Promise<MarketStatus[]> {
        const results: MarketStatus[] = [];
        for (const s of symbols) {
            const q = await this.getQuote(s);
            if (q) results.push(q);
            await new Promise(r => setTimeout(r, 200)); // Throttling
        }
        return results;
    }
    async getHistory(): Promise<number[]> { return []; } 
    async getNews(): Promise<NewsItem[]> { return []; }
}

class FinnhubProvider implements IMarketProvider {
    id = 'finnhub';
    name = 'Finnhub';
    constructor(private key: string) {}
    supports(type: AssetType): boolean { return type === 'STOCK'; }
    async getQuote(symbol: string): Promise<MarketStatus | null> {
        if (!this.key) return null;
        try {
            const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${this.key}`);
            const data = await res.json();
            if (!data.c) return null;
            return {
                symbol,
                price: data.c.toFixed(2),
                change: `${data.dp >= 0 ? '+' : ''}${data.dp.toFixed(2)}%`,
                trend: calculateTrend(data.dp)
            };
        } catch { return null; }
    }
    // Finnhub Free Tier doesn't have batch, so we implement Smart Throttling
    async getQuotes(symbols: string[]): Promise<MarketStatus[]> {
        if (!this.key || symbols.length === 0) return [];
        const results: MarketStatus[] = [];
        const CHUNK_SIZE = 3;
        
        // Chunk requests to avoid hitting 60 req/min limit too fast
        for (let i = 0; i < symbols.length; i += CHUNK_SIZE) {
            const chunk = symbols.slice(i, i + CHUNK_SIZE);
            const promises = chunk.map(s => this.getQuote(s));
            const chunkResults = await Promise.all(promises);
            results.push(...chunkResults.filter((r): r is MarketStatus => r !== null));
            if (i + CHUNK_SIZE < symbols.length) {
                await new Promise(r => setTimeout(r, 250)); // 250ms gap
            }
        }
        return results;
    }
    async getHistory(symbol: string): Promise<number[]> {
        if (!this.key) return [];
        try {
            const to = Math.floor(Date.now() / 1000);
            const from = to - (14 * 24 * 60 * 60);
            const res = await fetch(`https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=D&from=${from}&to=${to}&token=${this.key}`);
            const data = await res.json();
            if (data.s === 'ok' && data.c) return data.c;
            return [];
        } catch { return []; }
    }
    async getNews(strategy: SearchStrategy, range: string): Promise<NewsItem[]> {
        if (!this.key) return [];
        try {
            const { from, to } = getDateRangeParams(range);
            const res = await fetch(`https://finnhub.io/api/v1/company-news?symbol=${strategy.tickers[0] || 'AAPL'}&from=${from}&to=${to}&token=${this.key}`);
            const data = await res.json();
            if (!Array.isArray(data)) return [];
            return data.slice(0, 20).map((n: any) => ({
                headline: n.headline,
                date: new Date(n.datetime * 1000).toISOString(),
                url: n.url,
                source: n.source,
                originalSummary: n.summary,
                impactLevel: 'Medium',
                sentiment: 'Neutral',
                tags: [],
                what: "", why: "", watch: "" // Filled by AI later
            }));
        } catch { return []; }
    }
}

class FMPProvider implements IMarketProvider {
    id = 'fmp';
    name = 'FMP';
    constructor(private key: string) {}
    supports(): boolean { return true; }
    async getQuote(symbol: string): Promise<MarketStatus | null> {
        if (!this.key) return null;
        try {
            const res = await fetch(`https://financialmodelingprep.com/api/v3/quote/${symbol}?apikey=${this.key}`);
            const data = await res.json();
            const q = data[0];
            if (!q) return null;
            return {
                symbol,
                name: q.name,
                price: q.price.toFixed(2),
                change: `${q.changesPercentage >= 0 ? '+' : ''}${q.changesPercentage.toFixed(2)}%`,
                trend: calculateTrend(q.changesPercentage),
                marketCap: (q.marketCap / 1e9).toFixed(2) + 'B',
                volume: (q.volume / 1e6).toFixed(1) + 'M',
                high52w: q.yearHigh,
                low52w: q.yearLow
            };
        } catch { return null; }
    }
    // FMP Supports Batch Fetch via comma separation
    async getQuotes(symbols: string[]): Promise<MarketStatus[]> {
        if (!this.key || symbols.length === 0) return [];
        try {
            // Limit per request for FMP is quite high, but lets be safe with 20
            const chunks = [];
            const results: MarketStatus[] = [];
            for (let i = 0; i < symbols.length; i += 20) {
                chunks.push(symbols.slice(i, i + 20));
            }

            for (const chunk of chunks) {
                const joined = chunk.join(',');
                const res = await fetch(`https://financialmodelingprep.com/api/v3/quote/${joined}?apikey=${this.key}`);
                const data = await res.json();
                if (Array.isArray(data)) {
                    results.push(...data.map((q: any) => ({
                        symbol: q.symbol,
                        name: q.name,
                        price: q.price.toFixed(2),
                        change: `${q.changesPercentage >= 0 ? '+' : ''}${q.changesPercentage.toFixed(2)}%`,
                        trend: calculateTrend(q.changesPercentage),
                        marketCap: (q.marketCap / 1e9).toFixed(2) + 'B',
                        volume: (q.volume / 1e6).toFixed(1) + 'M',
                        high52w: q.yearHigh,
                        low52w: q.yearLow
                    })));
                }
            }
            return results;
        } catch { return []; }
    }
    async getHistory(symbol: string): Promise<number[]> {
        if (!this.key) return [];
        try {
            const res = await fetch(`https://financialmodelingprep.com/api/v3/historical-price-full/${symbol}?timeseries=14&apikey=${this.key}`);
            const data = await res.json();
            if (data.historical) return data.historical.map((d: any) => d.close).reverse();
            return [];
        } catch { return []; }
    }
    async getNews(strategy: SearchStrategy): Promise<NewsItem[]> {
        if (!this.key) return [];
        try {
            const query = strategy.tickers.length > 0 ? `stock_news?tickers=${strategy.tickers.join(',')}` : `search?query=${strategy.query}`;
            const res = await fetch(`https://financialmodelingprep.com/api/v3/${query}&limit=20&apikey=${this.key}`);
            const data = await res.json();
            if (!Array.isArray(data)) return [];
            return data.map((n: any) => ({
                headline: n.title,
                date: n.publishedDate,
                url: n.url,
                source: n.site,
                originalSummary: n.text,
                impactLevel: 'Medium',
                sentiment: 'Neutral',
                tags: [n.symbol],
                relatedAssets: [n.symbol],
                what: "", why: "", watch: ""
            }));
        } catch { return []; }
    }
}

class TwelveDataProvider implements IMarketProvider {
    id = 'twelve';
    name = 'Twelve Data';
    constructor(private key: string) {}
    supports(): boolean { return true; }
    async getQuote(symbol: string): Promise<MarketStatus | null> {
        if (!this.key) return null;
        try {
            const res = await fetch(`https://api.twelvedata.com/quote?symbol=${symbol}&apikey=${this.key}`);
            const data = await res.json();
            if (!data.close) return null;
            const changeP = parseFloat(data.percent_change);
            return {
                symbol,
                name: data.name,
                price: parseFloat(data.close).toFixed(2),
                change: `${changeP >= 0 ? '+' : ''}${changeP.toFixed(2)}%`,
                trend: calculateTrend(changeP),
                high52w: data.fifty_two_week.high,
                low52w: data.fifty_two_week.low
            };
        } catch { return null; }
    }
    // Twelve Data supports batch
    async getQuotes(symbols: string[]): Promise<MarketStatus[]> {
        if (!this.key || symbols.length === 0) return [];
        try {
            // Twelve data limit is 8 symbols per batch on some plans, safer to check
            const chunks = [];
            const results: MarketStatus[] = [];
            for (let i = 0; i < symbols.length; i += 8) {
                chunks.push(symbols.slice(i, i + 8));
            }

            for (const chunk of chunks) {
                const joined = chunk.join(',');
                const res = await fetch(`https://api.twelvedata.com/quote?symbol=${joined}&apikey=${this.key}`);
                const data = await res.json();
                
                // Response format differs for single vs batch
                const entries = chunk.length === 1 ? { [chunk[0]]: data } : data;

                Object.values(entries).forEach((d: any) => {
                    if (d && d.close) {
                        const changeP = parseFloat(d.percent_change);
                        results.push({
                            symbol: d.symbol,
                            name: d.name,
                            price: parseFloat(d.close).toFixed(2),
                            change: `${changeP >= 0 ? '+' : ''}${changeP.toFixed(2)}%`,
                            trend: calculateTrend(changeP),
                            high52w: d.fifty_two_week?.high,
                            low52w: d.fifty_two_week?.low
                        });
                    }
                });
            }
            return results;
        } catch { return []; }
    }
    async getHistory(): Promise<number[]> { return []; }
    async getNews(): Promise<NewsItem[]> { return []; }
}

class NewsDataProvider implements IMarketProvider {
    id = 'newsdata';
    name = 'NewsData.io';
    constructor(private key: string) {}
    supports(): boolean { return true; }
    async getQuote(): Promise<MarketStatus | null> { return null; }
    async getQuotes(): Promise<MarketStatus[]> { return []; }
    async getHistory(): Promise<number[]> { return []; }
    async getNews(strategy: SearchStrategy): Promise<NewsItem[]> {
        if (!this.key) return [];
        try {
            const q = encodeURIComponent(strategy.query);
            const res = await fetch(`https://newsdata.io/api/1/news?apikey=${this.key}&q=${q}&language=en&category=business`);
            const data = await res.json();
            if (!data.results) return [];
            return data.results.map((n: any) => ({
                headline: n.title,
                date: n.pubDate,
                url: n.link,
                source: n.source_id,
                originalSummary: n.description,
                impactLevel: 'Medium',
                sentiment: 'Neutral',
                tags: n.keywords || [],
                what: "", why: "", watch: ""
            }));
        } catch { return []; }
    }
}

class NewsApiProvider implements IMarketProvider {
    id = 'newsapi';
    name = 'NewsAPI';
    constructor(private key: string) {}
    supports(): boolean { return true; }
    async getQuote(): Promise<MarketStatus | null> { return null; }
    async getQuotes(): Promise<MarketStatus[]> { return []; }
    async getHistory(): Promise<number[]> { return []; }
    async getNews(strategy: SearchStrategy, range: string): Promise<NewsItem[]> {
        if (!this.key) return [];
        try {
            const { from } = getDateRangeParams(range);
            const q = encodeURIComponent(strategy.query);
            const res = await fetch(`https://newsapi.org/v2/everything?q=${q}&from=${from}&sortBy=publishedAt&language=en&apiKey=${this.key}`);
            const data = await res.json();
            if (!data.articles) return [];
            return data.articles.map((n: any) => ({
                headline: n.title,
                date: n.publishedAt,
                url: n.url,
                source: n.source.name,
                originalSummary: n.description,
                impactLevel: 'Medium',
                sentiment: 'Neutral',
                tags: [],
                what: "", why: "", watch: ""
            }));
        } catch { return []; }
    }
}

// --- MAIN SERVICE ---

class MarketService {
    private providers: IMarketProvider[] = [];
    private initPromise: Promise<void> | null = null;
    private noiseRegex: RegExp | null = null;

    private async ensureInitialized() {
        if (this.initPromise) return this.initPromise;
        this.initPromise = (async () => {
            await configService.ensureLoaded();
            const keys = configService.keys;
            
            const available: IMarketProvider[] = [];
            if (keys.alphavantage) available.push(new AlphaVantageProvider(keys.alphavantage));
            if (keys.finnhub) available.push(new FinnhubProvider(keys.finnhub));
            if (keys.fmp) available.push(new FMPProvider(keys.fmp));
            if (keys.twelve) available.push(new TwelveDataProvider(keys.twelve));
            if (keys.newsdata) available.push(new NewsDataProvider(keys.newsdata));
            if (keys.newsapi) available.push(new NewsApiProvider(keys.newsapi));

            this.providers = available;
            logger.info('MARKET', `Providers Initialized: ${available.map(p => p.name).join(', ')}`);
        })();
        return this.initPromise;
    }

    private getActiveProviders(): IMarketProvider[] {
        const settings = settingsService.get();
        const configOrder = settings.providers; 

        const sorted = this.providers
            .filter(p => {
                const conf = configOrder.find(c => c.id === p.id);
                return conf ? conf.enabled : true; 
            })
            .sort((a, b) => {
                const confA = configOrder.find(c => c.id === a.id);
                const confB = configOrder.find(c => c.id === b.id);
                const prioA = confA ? confA.priority : 99;
                const prioB = confB ? confB.priority : 99;
                return prioA - prioB;
            });

        return sorted;
    }

    private getNoiseRegex(): RegExp {
        const settings = settingsService.get();
        if (!this.noiseRegex || this.noiseRegex.source !== settings.filters.noiseRegex) {
            try {
                this.noiseRegex = new RegExp(settings.filters.noiseRegex, 'i');
            } catch (e) {
                logger.error('MARKET', 'Invalid Regex in Settings, reverting to default', e);
                this.noiseRegex = NOISE_REGEX; 
            }
        }
        return this.noiseRegex;
    }

    private shouldUseOracle(mode: DataMode, symbol: string = ''): boolean {
        // Guard Clause: Prevent Oracle from running on ambiguous concepts
        // Oracle should only run for known tickers or if explicitly requested on indices/macro
        if (mode !== 'ORACLE' && mode !== 'HYBRID') return false;

        // If specific symbol is provided, check if it looks like a ticker
        if (symbol) {
             const clean = symbol.toUpperCase().trim();
             // Concepts like "AI", "OIL", "JOBS" should NOT trigger Oracle price lookup
             if (CONCEPT_MAP[clean] || clean.length < 2) return false;
             // Ensure it has numbers or is 2-5 chars long
             return /^[A-Z0-9.\-]{2,6}$/.test(clean);
        }

        return true;
    }

    private async executeSequential<T>(
        action: (provider: IMarketProvider) => Promise<T | null>
    ): Promise<T | null> {
        await this.ensureInitialized();
        const active = this.getActiveProviders();

        for (const provider of active) {
            try {
                const result = await action(provider);
                if (result) return result;
            } catch { continue; }
        }
        return null;
    }

    async getIndices(): Promise<MarketIndex[]> {
        const settings = settingsService.get();
        const mode = settings.dataStrategy.indices;
        
        if (this.shouldUseOracle(mode)) {
             logger.info('MARKET', 'Indices: Oracle Mode');
             const searchData = await fetchLiveMarketData('INDICES');
             if (searchData && Array.isArray(searchData)) {
                return searchData.map((d: any) => ({
                    name: d.name,
                    value: d.price,
                    change: d.change,
                    trend: (d.change?.includes('-') ? 'down' : 'up') as any,
                    symbol: 'N/A'
                }));
             }
             if (mode === 'ORACLE') return FALLBACK_INDICES;
        }

        await this.ensureInitialized();
        const results = await Promise.all(
            INDICES_MAP.map(async (idx): Promise<MarketIndex | null> => {
                const quote = await this.getAssetQuote(idx.symbol);
                if (quote) {
                    return {
                        name: idx.name,
                        symbol: idx.symbol,
                        value: quote.price,
                        change: quote.change,
                        trend: quote.trend,
                        sparkline: quote.sparkline
                    };
                }
                return null;
            })
        );
        const filtered = results.filter((i): i is MarketIndex => i !== null);
        
        if (filtered.length === 0 && mode === 'HYBRID') {
            logger.warn('MARKET', 'Indices API Failed. Engaging Oracle Protocol.');
            const searchData = await fetchLiveMarketData('INDICES');
            if (searchData && Array.isArray(searchData)) return searchData as any;
        }

        return filtered.length > 0 ? filtered : FALLBACK_INDICES;
    }

    // --- NEW BATCH FETCH METHOD ---
    async getAssetQuotes(symbols: string[]): Promise<MarketStatus[]> {
        const settings = settingsService.get();
        const mode = settings.dataStrategy.assets;
        
        // 1. Normalize
        const normalized = [...new Set(symbols.map(s => normalizeSymbol(s)))];
        if (normalized.length === 0) return [];

        await this.ensureInitialized();
        const active = this.getActiveProviders();
        
        // 2. Attempt Fetch from High Priority Provider
        // Ideally we pick the first provider that supports most assets. 
        // For simplicity, we use the first active provider and hope it supports them.
        // If not, we fallback to Oracle for gaps.
        let results: MarketStatus[] = [];
        
        for (const provider of active) {
            // Check if provider generally supports these (simple check: if any are crypto, provider must support crypto)
            const hasCrypto = normalized.some(s => s.includes('-USD'));
            if (hasCrypto && !provider.supports('CRYPTO')) continue; 

            try {
                logger.info('MARKET', `Batch Fetch via ${provider.name} [${normalized.length} items]`);
                results = await provider.getQuotes(normalized);
                if (results.length > 0) break; // Success
            } catch (e) {
                logger.warn('MARKET', `Batch Fetch failed on ${provider.name}`, e);
            }
        }

        // 3. Gap Analysis (Oracle Fallback)
        const fetchedSymbols = new Set(results.map(r => r.symbol));
        const missing = normalized.filter(s => !fetchedSymbols.has(s));

        if (missing.length > 0 && (mode === 'HYBRID' || mode === 'ORACLE')) {
            logger.info('MARKET', `Engaging Oracle for ${missing.length} missing assets: ${missing.join(', ')}`);
            
            // Parallel Oracle Fetch (Limited concurrency)
            const oraclePromises = missing.map(async (sym) => {
                try {
                    const data = await fetchLiveMarketData('ASSET_STATS', sym);
                    if (data && data.price) {
                        return {
                            symbol: sym,
                            name: sym,
                            price: data.price,
                            change: data.change || '0.00%',
                            trend: calculateTrend(parseFloat((data.change || '0').replace('%', ''))),
                            marketCap: data.marketCap,
                            volume: data.volume,
                            peRatio: data.peRatio,
                            dividendYield: data.dividendYield
                        } as MarketStatus;
                    }
                } catch { return null; }
                return null;
            });

            const oracleResults = await Promise.all(oraclePromises);
            const validOracle = oracleResults.filter((r): r is MarketStatus => r !== null);
            results.push(...validOracle);
        }

        return results;
    }

    async getAssetQuote(symbol: string): Promise<MarketStatus | null> {
        const batch = await this.getAssetQuotes([symbol]);
        if (batch.length > 0) {
            const quote = batch[0];
            // Enrich with History for Sparkline (Single Item Optimization)
            // Only fetch history if we have a valid quote
            const history = await this.executeSequential(p => p.getHistory(symbol));
            if (history) quote.sparkline = history;
            return quote;
        }
        
        // Final Fallback: Static Data
        const settings = settingsService.get();
        if (settings.dataStrategy.assets === 'HYBRID') {
            const staticData = STATIC_ASSET_METADATA[symbol.toUpperCase()];
            if (staticData) {
                return {
                    symbol: symbol,
                    name: staticData.name || symbol,
                    price: "LOADING",
                    change: "0.00%",
                    trend: "neutral",
                    ...staticData,
                    sparkline: []
                } as MarketStatus;
            }
        }
        return null;
    }

    async getNews(query: string | SearchStrategy, range: string = 'Latest', filter: NewsFilter = { strict: true }): Promise<NewsItem[]> {
        const settings = settingsService.get();
        const mode = settings.dataStrategy.news;
        
        if (this.shouldUseOracle(mode)) return []; 

        await this.ensureInitialized();
        
        let strategy: SearchStrategy;
        if (typeof query === 'string') strategy = analyzeSearchIntent(query);
        else strategy = query;
        
        const type: AssetType = strategy.intent === 'Crypto' ? 'CRYPTO' : 'STOCK';
        logger.info('MARKET', `Get News: ${strategy.query} [${range}]`);

        const { cutoff } = getDateRangeParams(range);
        const noiseRegex = this.getNoiseRegex();

        try {
            const active = this.getActiveProviders().filter(p => p.supports(type));
            
            const allPromises = active.map(p => p.getNews(strategy, range, filter));
            const resultsArray = await Promise.all(allPromises);
            const combined = resultsArray.flat();

            const cleanCombined = combined.filter(item => {
                const itemTime = new Date(item.date || 0).getTime();
                if (itemTime < cutoff) return false;
                if (!item.headline) return false;
                if (noiseRegex.test(item.headline) || noiseRegex.test(item.source || '')) return false; 
                return true;
            });

            // DETERMINE SCORING CONTEXT
            let scoreConfig: ScoreConfig = settings.scoring.topic; // Default
            if (typeof query === 'string' && query === 'market') {
                scoreConfig = settings.scoring.dashboard;
            } else if (strategy.intent === 'Specific') {
                scoreConfig = settings.scoring.ticker;
            }

            let enriched = enrichNewsLocally(cleanCombined);

            enriched.forEach(item => {
                // Determine Relevance Multiplier
                const relMult = calculateRelevance(item, strategy);
                item.relevanceScore = relMult;

                if (!item.score) {
                    // PASS THE NEW WEIGHTS + RELEVANCE MULTIPLIER
                    item.score = calculateMacroScore(item, scoreConfig.weights, relMult); 
                }
            });

            let finalNews = deduplicateNews(enriched);

            if (filter.strict) {
                const threshold = scoreConfig.minScoreThreshold; 
                const trustedDomains = settings.filters.trustedDomains || [];
                
                finalNews = finalNews.filter(item => {
                    const score = item.score || 0;
                    const isRelevant = (item.relevanceScore || 0) >= 2; 
                    
                    const src = (item.source || '').toLowerCase();
                    const isTrusted = trustedDomains.some(d => src.includes(d.toLowerCase()));
                    
                    // Allow if Trusted OR (Relevant AND Score > Threshold) OR (High Score)
                    return isTrusted || (isRelevant && score >= threshold) || score >= (threshold + 10);
                });
            }

            finalNews.sort((a, b) => {
                // Priority Sort: Score first, then Date
                const scoreA = a.score || 0;
                const scoreB = b.score || 0;
                if (Math.abs(scoreA - scoreB) > 10) return scoreB - scoreA;
                return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
            });

            if (finalNews.length === 0) throw new Error("No qualified news found");
            return finalNews;

        } catch (e) {
            logger.warn('MARKET', "Fetch Failed. Using Fallback.");
            return enrichNewsLocally(FALLBACK_NEWS.map(item => ({ ...item, isStale: true })));
        }
    }

    async getMacroData(): Promise<MacroItem[]> {
        const settings = settingsService.get();
        const mode = settings.dataStrategy.macro;

        if (this.shouldUseOracle(mode)) {
             const liveMacro = await fetchLiveMarketData('MACRO');
             if (liveMacro && Array.isArray(liveMacro)) return liveMacro;
             return FALLBACK_MACRO;
        }

        await this.ensureInitialized();
        const active = this.getActiveProviders();
        
        // Try to find a provider that can give quotes for ^TNX
        const quoteProvider = active.find(p => p.id === 'fmp' || p.id === 'twelve');
        
        try {
            if (quoteProvider) {
                const tnx = await quoteProvider.getQuote('^TNX');
                if (tnx) {
                    return [
                        { label: 'Fed Rate', value: '4.50%', trend: 'neutral' },
                        { label: 'CPI (YoY)', value: '2.6%', trend: 'up' },
                        { label: 'Unemployment', value: '4.1%', trend: 'neutral' },
                        { label: '10Y Yield', value: `${tnx.price}%`, trend: tnx.trend }
                    ];
                }
            }
            throw new Error("Provider unavailable");
        } catch {
            if (mode === 'HYBRID') {
                const liveMacro = await fetchLiveMarketData('MACRO');
                if (liveMacro && Array.isArray(liveMacro)) return liveMacro;
            }
            return FALLBACK_MACRO;
        }
    }

    async getFearAndGreed(): Promise<FearAndGreed[]> {
        const settings = settingsService.get();
        const mode = settings.dataStrategy.fearGreed;

        if (mode === 'ORACLE' || mode === 'HYBRID') {
            const liveFG = await fetchLiveMarketData('FEAR_GREED');
            if (liveFG && liveFG.score) {
                 return [
                    { market: 'Stock', score: liveFG.score, label: liveFG.label || 'Neutral' },
                    { market: 'Crypto', score: Math.min(100, Math.round(liveFG.score * 1.1)), label: liveFG.label || 'Greed' } 
                ];
            }
        }

        if (mode !== 'ORACLE') {
            await this.ensureInitialized();
            const spx = await this.getAssetQuote('^GSPC');
            
            if (spx && spx.change !== '0.00%') {
                const change = parseFloat(spx.change.replace('%', ''));
                let stockScore = 50 + (change * 20);
                stockScore = Math.max(0, Math.min(100, stockScore));

                let stockLabel: any = 'Neutral';
                if (stockScore < 25) stockLabel = 'Extreme Fear';
                else if (stockScore < 45) stockLabel = 'Fear';
                else if (stockScore < 55) stockLabel = 'Neutral';
                else if (stockScore < 75) stockLabel = 'Greed';
                else stockLabel = 'Extreme Greed';

                return [
                    { market: 'Stock', score: Math.round(stockScore), label: stockLabel },
                    { market: 'Crypto', score: Math.round(stockScore * 1.1), label: stockLabel } 
                ];
            }
        }

        return FALLBACK_FEAR_GREED;
    }
}

export const marketService = new MarketService();
