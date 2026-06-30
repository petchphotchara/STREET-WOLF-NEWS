
import { NewsItem, MarketIndex, MarketStatus, FearAndGreed, MacroItem } from '../types';

// --- STATIC METADATA FILLER ---
// Used when the API (like Finnhub) returns Price but missing Cap/Volume/Domain
export const STATIC_ASSET_METADATA: Record<string, Partial<MarketStatus>> = {
    'NVDA': { name: 'NVIDIA Corp', marketCap: '3.52T', volume: '45.2M', domain: 'nvidia.com' },
    'AAPL': { name: 'Apple Inc', marketCap: '3.45T', volume: '38.1M', domain: 'apple.com' },
    'MSFT': { name: 'Microsoft Corp', marketCap: '3.12T', volume: '18.5M', domain: 'microsoft.com' },
    'GOOGL': { name: 'Alphabet Inc', marketCap: '2.10T', volume: '22.3M', domain: 'abc.xyz' },
    'GOOG': { name: 'Alphabet Inc', marketCap: '2.10T', volume: '22.3M', domain: 'abc.xyz' },
    'AMZN': { name: 'Amazon.com', marketCap: '2.25T', volume: '32.1M', domain: 'amazon.com' },
    'META': { name: 'Meta Platforms', marketCap: '1.45T', volume: '12.8M', domain: 'meta.com' },
    'TSLA': { name: 'Tesla Inc', marketCap: '1.10T', volume: '95.4M', domain: 'tesla.com' },
    'TSM': { name: 'Taiwan Semi', marketCap: '980B', volume: '15.2M', domain: 'tsmc.com' },
    'AVGO': { name: 'Broadcom Inc', marketCap: '820B', volume: '2.1M', domain: 'broadcom.com' },
    'ORCL': { name: 'Oracle Corp', marketCap: '520B', volume: '8.5M', domain: 'oracle.com' },
    'AMD': { name: 'Adv Micro Dev', marketCap: '260B', volume: '45.1M', domain: 'amd.com' },
    'NFLX': { name: 'Netflix Inc', marketCap: '380B', volume: '3.2M', domain: 'netflix.com' },
    'INTC': { name: 'Intel Corp', marketCap: '98B', volume: '35.4M', domain: 'intel.com' },
    'IBM': { name: 'IBM', marketCap: '210B', volume: '3.8M', domain: 'ibm.com' },
    'CRM': { name: 'Salesforce', marketCap: '310B', volume: '5.1M', domain: 'salesforce.com' },
    'ADBE': { name: 'Adobe Inc', marketCap: '240B', volume: '2.9M', domain: 'adobe.com' },
    'QCOM': { name: 'Qualcomm', marketCap: '185B', volume: '6.7M', domain: 'qualcomm.com' },
    'CSCO': { name: 'Cisco Systems', marketCap: '220B', volume: '14.2M', domain: 'cisco.com' },
    'TXN': { name: 'Texas Inst', marketCap: '190B', volume: '4.5M', domain: 'ti.com' },
    'BTC-USD': { name: 'Bitcoin', marketCap: '1.95T', volume: '45B', domain: 'bitcoin.org' },
    'ETH-USD': { name: 'Ethereum', marketCap: '420B', volume: '18B', domain: 'ethereum.org' },
    'SOL-USD': { name: 'Solana', marketCap: '85B', volume: '4.2B', domain: 'solana.com' },
    'COIN': { name: 'Coinbase', marketCap: '65B', volume: '5.5M', domain: 'coinbase.com' },
    'HOOD': { name: 'Robinhood', marketCap: '28B', volume: '8.2M', domain: 'robinhood.com' },
    'PLTR': { name: 'Palantir', marketCap: '145B', volume: '55.2M', domain: 'palantir.com' },
    'F': { name: 'Ford Motor', marketCap: '42B', volume: '35.1M', domain: 'ford.com' },
    'GM': { name: 'General Motors', marketCap: '52B', volume: '12.5M', domain: 'gm.com' },
    'JPM': { name: 'JPMorgan', marketCap: '620B', volume: '9.2M', domain: 'jpmorganchase.com' },
    'BAC': { name: 'Bank of America', marketCap: '310B', volume: '32.1M', domain: 'bankofamerica.com' },
    'WMT': { name: 'Walmart', marketCap: '650B', volume: '14.2M', domain: 'walmart.com' },
    'PG': { name: 'Procter & Gamble', marketCap: '405B', volume: '5.8M', domain: 'pg.com' },
    'JNJ': { name: 'Johnson & Johnson', marketCap: '390B', volume: '6.5M', domain: 'jnj.com' },
    'XOM': { name: 'Exxon Mobil', marketCap: '520B', volume: '15.2M', domain: 'exxonmobil.com' },
    'CVX': { name: 'Chevron', marketCap: '280B', volume: '7.8M', domain: 'chevron.com' },
    'UNH': { name: 'UnitedHealth', marketCap: '540B', volume: '3.1M', domain: 'unitedhealthgroup.com' },
    'V': { name: 'Visa Inc', marketCap: '580B', volume: '4.5M', domain: 'visa.com' },
    'MA': { name: 'Mastercard', marketCap: '460B', volume: '3.2M', domain: 'mastercard.com' },
    'HD': { name: 'Home Depot', marketCap: '410B', volume: '3.8M', domain: 'homedepot.com' },
    'PEP': { name: 'PepsiCo', marketCap: '235B', volume: '4.1M', domain: 'pepsico.com' },
    'KO': { name: 'Coca-Cola', marketCap: '310B', volume: '11.2M', domain: 'coca-colacompany.com' },
    'LLY': { name: 'Eli Lilly', marketCap: '920B', volume: '2.5M', domain: 'lilly.com' },
    'DIS': { name: 'Disney', marketCap: '175B', volume: '8.5M', domain: 'disney.com' },
    'MCD': { name: 'McDonalds', marketCap: '210B', volume: '2.8M', domain: 'mcdonalds.com' },
    'NKE': { name: 'Nike', marketCap: '120B', volume: '5.5M', domain: 'nike.com' },
    'SBUX': { name: 'Starbucks', marketCap: '110B', volume: '6.2M', domain: 'starbucks.com' },
};

export const FALLBACK_NEWS: NewsItem[] = [
    {
        headline: "Global Markets Rally as Fed Signals Rate Cut Cycle",
        date: "2025-02-28T14:30:00Z",
        url: "https://www.google.com/search?q=federal+reserve+rate+cut",
        source: "MarketWire (Archive)",
        impactLevel: 'High',
        sentiment: 'Bullish',
        what: "Federal Reserve hints at potential rate cuts in upcoming meetings as inflation cools.",
        why: "Lower rates typically boost equity valuations and reduce borrowing costs for growth stocks.",
        watch: "Watch small-cap indices (IWM) for outsized reactions.",
        tags: ["Macro", "Fed", "Rates"],
        relatedAssets: ["SPY", "QQQ", "IWM"]
    },
    {
        headline: "NVIDIA Shatters Earnings Expectations on AI Demand",
        date: "2025-02-27T21:15:00Z",
        url: "https://www.google.com/search?q=nvidia+earnings",
        source: "TechDaily (Archive)",
        impactLevel: 'High',
        sentiment: 'Bullish',
        what: "Chipmaker reports 200% YoY growth in data center revenue, fueled by sovereign AI spending.",
        why: "Confirms the AI infrastructure supercycle is still in early innings.",
        watch: "Look for breakouts in sympathy plays like AMD and SMCI.",
        tags: ["Tech", "AI", "Semis"],
        relatedAssets: ["NVDA", "AMD", "SMCI"]
    },
    {
        headline: "Bitcoin Reclaims $98,000 Level Amid Institutional Inflows",
        date: "2025-02-26T11:00:00Z",
        url: "https://www.google.com/search?q=bitcoin+price",
        source: "CryptoDesk (Archive)",
        impactLevel: 'High',
        sentiment: 'Bullish',
        what: "Bitcoin surges past key resistance as ETF inflows reach record weekly highs.",
        why: "Institutional adoption continues to drive price discovery in digital assets.",
        watch: "Monitor $100k psychological barrier.",
        tags: ["Crypto", "Bitcoin"],
        relatedAssets: ["BTC-USD", "ETH-USD", "COIN"]
    },
    {
        headline: "Oil Prices Dip Below $75 as Global Demand Softens",
        date: "2025-02-25T16:45:00Z",
        url: "https://www.google.com/search?q=oil+prices",
        source: "EnergyReport (Archive)",
        impactLevel: 'Medium',
        sentiment: 'Bearish',
        what: "Crude futures slide on weak manufacturing data from China and Europe.",
        why: "Lower energy costs are deflationary but signal potential global economic slowdown.",
        watch: "Energy sector (XLE) may underperform.",
        tags: ["Energy", "Oil", "Geopolitics"],
        relatedAssets: ["USO", "XLE"]
    },
    {
        headline: "Consumer Spending Remains Robust Despite Credit Tightening",
        date: "2025-02-24T08:30:00Z",
        url: "https://www.google.com/search?q=consumer+spending",
        source: "EconStream (Archive)",
        impactLevel: 'Medium',
        sentiment: 'Neutral',
        what: "Retail sales beat consensus, driven by strong services spending.",
        why: "Resilient consumer suggests soft landing is achievable.",
        watch: "Consumer Discretionary (XLY).",
        tags: ["Economy", "Consumer"],
        relatedAssets: ["XLY", "AMZN", "WMT"]
    }
];

export const FALLBACK_INDICES: MarketIndex[] = [
    { name: 'S&P 500', value: '6,105.50', change: '+0.45%', trend: 'up', symbol: '^GSPC' },
    { name: 'Nasdaq', value: '19,250.80', change: '+0.82%', trend: 'up', symbol: '^IXIC' },
    { name: 'Dow Jones', value: '43,904.05', change: '-0.12%', trend: 'down', symbol: '^DJI' },
    { name: 'Gold', value: '2,850.50', change: '+0.30%', trend: 'up', symbol: 'GC=F' },
    { name: 'Bitcoin', value: '98,450.00', change: '+1.25%', trend: 'up', symbol: 'BTC-USD' }
];

// UPDATED TO MATCH FEARGREEDMETER.COM (TRUSTED SOURCE)
// Currently mirroring "Extreme Greed" levels
export const FALLBACK_FEAR_GREED: FearAndGreed[] = [
    { score: 76, label: 'Extreme Greed', market: 'Stock' },
    { score: 78, label: 'Extreme Greed', market: 'Crypto' }
];

export const FALLBACK_MACRO: MacroItem[] = [
    { label: 'Fed Rate', value: '4.25%', trend: 'neutral' },
    { label: 'CPI (YoY)', value: '2.4%', trend: 'down' },
    { label: 'Unemployment', value: '4.2%', trend: 'up' },
    { label: '10Y Yield', value: '4.15%', trend: 'down' }
];
