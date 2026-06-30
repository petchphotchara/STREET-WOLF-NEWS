

export interface NewsItem {
  id?: string;
  headline: string;
  impactLevel: 'High' | 'Medium' | 'Low';
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  tags: string[];
  what: string;
  why: string;
  watch: string;
  date: string;
  url: string;
  source?: string;
  relatedAssets?: string[];
  fetchedAt?: number; // For expiry logic
  originalSummary?: string; // For API raw data
  isOfficial?: boolean; // If true, source is Investor Relations/Press Release
  isStale?: boolean; // If true, data is from fallback/offline mode
  
  // Scoring Engine Metadata
  score?: number; // The "Macro" Score (0-100)
  relevanceScore?: number; // The "Gravity" Score (3=Direct, 2=Sector, 1=Macro)
  scoreBreakdown?: {
      catalyst: number;
      source: number;
      quant: number;
      gravity: number;
      cluster: boolean;
  };
}

export interface MarketStatus {
  symbol: string;
  name?: string;
  price: string;
  change: string; // Percentage change (e.g. "+1.2%")
  changeValue?: string; // Absolute value change (e.g. "+3.45")
  trend: 'up' | 'down' | 'neutral';
  volume?: string;
  marketCap?: string;
  high52w?: string;
  low52w?: string;
  logo?: string;
  domain?: string; // For reliable logo fetching
  peRatio?: string;
  dividendYield?: string;
  sparkline?: number[]; // Array of historical close prices (last 7-14 days)
}

export interface MacroItem {
  label: string;
  value: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface MarketReport {
  topic: string;
  summary: string;
  marketStatus?: MarketStatus;
  items: NewsItem[];
  warning?: string;
  suggestions?: string[];
}

export interface MarketIndex {
  name: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  symbol?: string;
  sparkline?: number[]; // Array of historical close prices
}

export interface FearAndGreed {
  score: number; // 0-100
  label: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  market: 'Stock' | 'Crypto';
}

export interface DashboardData {
  indices: MarketIndex[];
  fearGreed: FearAndGreed[];
  macro: MacroItem[];
  topNews: NewsItem[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type SearchShortcut = '\\stock' | '\\crypto' | '\\TH' | '\\US';

export interface SearchParams {
  topic: string;
  duration: string;
}

export interface Watchlist {
  id: string;
  name: string;
  symbols: string[];
  color?: string;
}

export interface AssetData {
  symbol: string;
  name: string;
  price: string;
  logo: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  domain?: string;
}

export interface NewsFilter {
    strict: boolean;  // If true, filter by Score > 60 OR Tier 1 Source
}

export interface SearchStrategy {
    query: string;
    tickers: string[];
    intent: 'General' | 'Specific' | 'Sector' | 'Crypto';
    expandedKeywords?: string[]; // For smart expansion
}

// Market Service Specific Types
export type MarketProviderName = 'Finnhub' | 'FMP' | 'AlphaVantage' | 'CoinGecko' | 'NewsAPI' | 'NewsData' | 'TwelveData';

export interface ApiConfig {
    finnhubKey?: string;
    fmpKey?: string;
    coingeckoKey?: string;
}

// --- NEW TYPES FOR EXPANSION ENGINE ---

export interface SearchExpansion {
    isAmbiguous: boolean;
    ambiguityReason?: string;
    options?: AmbiguityOption[];
    tickers: string[];
    keywords: string[];
    sector?: string;
}

export interface AmbiguityOption {
    label: string;
    type: 'Stock' | 'Sector' | 'Concept';
    value: string; // The refined query to run
    description?: string;
}

export interface StatusLog {
    id: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'ai';
    timestamp: number;
}

// --- SYSTEM CONFIGURATION TYPES ---

export interface ProviderSetting {
    id: 'alphavantage' | 'finnhub' | 'fmp' | 'newsdata' | 'newsapi' | 'twelve';
    name: string;
    enabled: boolean;
    priority: number; // Lower is higher priority
    limitDesc: string; // Static description of limits
}

export interface ScoringWeights {
    // Content Types
    earnings: number;
    mergers: number;
    macro: number;
    partnership: number;
    layoffs: number;
    regulatory: number; // FDA, Lawsuits, SEC
    upgrade: number;    // Analyst Ratings
    
    // Quality Metrics (New)
    source: number;     // Trust Level
    recency: number;    // Freshness
    impact: number;     // Headline Impact
    relevance: number;  // Keyword Match Strength
}

export interface ScoreConfig {
    minScoreThreshold: number;
    weights: ScoringWeights;
}

export interface CustomSignal {
    term: string;
    score: number;
}

export type DataMode = 'HYBRID' | 'ORACLE' | 'API';

export interface DataStrategy {
    indices: DataMode;    // Left Panel: Major Indices
    news: DataMode;       // Dashboard & Search: News Content
    assets: DataMode;     // Tickers: Price & Stats
    macro: DataMode;      // Left Panel: Macro Data
    fearGreed: DataMode;  // Left Panel: Sentiment
}

export interface CacheStrategy {
    prices: number; // Minutes
    news: number;   // Minutes
    macro: number;  // Hours
}

export interface SystemSettings {
    dataStrategy: DataStrategy; 
    providers: ProviderSetting[];
    scoring: {
        dashboard: ScoreConfig;
        topic: ScoreConfig;
        ticker: ScoreConfig;
        customSignals: CustomSignal[];
    };
    filters: {
        noiseRegex: string; // Editable string for Regex
        trustedDomains: string[]; // List of domains that get bonus points
    };
    system: {
        cacheStrategy: CacheStrategy;
        newsFetchLimit: number; // New Batch Size Control
        debugMode: boolean; // Show raw JSON
    };
}