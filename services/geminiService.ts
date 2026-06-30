
import { GoogleGenAI, Chat, Type, Schema, GenerateContentParameters } from "@google/genai";
import { NewsItem, AssetData, MarketStatus, MarketReport, SearchExpansion } from "../types";
import { marketService } from "./marketService";
import { logger } from "./logger";

const getApiKey = () => {
    try {
        return process.env.API_KEY || process.env.REACT_APP_GEMINI_API_KEY;
    } catch {
        return undefined;
    }
};

const ai = new GoogleGenAI({ apiKey: getApiKey() || "demo_mode_key" });

const generateWithRetry = async (params: GenerateContentParameters, retries = 2): Promise<any> => {
    try {
        return await ai.models.generateContent(params);
    } catch (e: any) {
        if (retries > 0) {
            await new Promise(r => setTimeout(r, 2000));
            return generateWithRetry(params, retries - 1);
        }
        throw e;
    }
};

/**
 * THE LIVE DATA SCRAPER: Uses Google Search Grounding to fetch specific numbers.
 * Acts as the ultimate fallback when APIs fail.
 */
export const fetchLiveMarketData = async (
    queryType: 'INDICES' | 'FEAR_GREED' | 'MACRO' | 'ASSET_STATS', 
    context: string = ''
): Promise<any> => {
    logger.info('GEMINI', `Live Search: ${queryType} ${context}`);
    
    let prompt = "";
    let schema: Schema;

    switch(queryType) {
        case 'INDICES':
            prompt = `Find the current price and percentage change for: S&P 500, Nasdaq Composite, Dow Jones Industrial Average, Gold Futures, and Bitcoin USD.`;
            schema = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        price: { type: Type.STRING },
                        change: { type: Type.STRING }
                    },
                    required: ["name", "price", "change"]
                }
            };
            break;
        case 'FEAR_GREED':
            prompt = `Find the CURRENT Fear and Greed Index score (0-100) and label (e.g. Extreme Greed) from feargreedmeter.com or CNN.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    score: { type: Type.NUMBER },
                    label: { type: Type.STRING }
                },
                required: ["score", "label"]
            };
            break;
        case 'MACRO':
            prompt = `Find the current US Federal Funds Rate, US CPI (Year over Year) inflation rate, US Unemployment Rate, and US 10 Year Treasury Yield.`;
            schema = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        label: { type: Type.STRING },
                        value: { type: Type.STRING }
                    },
                    required: ["label", "value"]
                }
            };
            break;
        case 'ASSET_STATS':
            prompt = `Find the current Market Cap, Volume (average or today), PE Ratio, and Dividend Yield for ${context}. Use T/B/M suffixes.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    marketCap: { type: Type.STRING },
                    volume: { type: Type.STRING },
                    peRatio: { type: Type.STRING },
                    dividendYield: { type: Type.STRING },
                    price: { type: Type.STRING },
                    change: { type: Type.STRING }
                },
                required: ["marketCap"]
            };
            break;
        default:
            return null;
    }

    try {
        const response = await generateWithRetry({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: 'application/json',
                responseSchema: schema
            }
        });
        
        const data = JSON.parse(response.text || '{}');
        logger.info('GEMINI', `Live Search Success: ${queryType}`);
        return data;
    } catch (e) {
        logger.warn('GEMINI', `Live Search Failed for ${queryType}`, e);
        return null;
    }
};

/**
 * THE ANALYST AGENT: Expands concepts into actionable targets.
 * Returns tickers, keywords, or ambiguity flags.
 */
export const expandSearchQuery = async (query: string): Promise<SearchExpansion> => {
    logger.info('GEMINI', `Expanding: "${query}"`);
    
    const prompt = `
    Role: Senior Market Analyst.
    Task: Disambiguate and Expand the user search query: "${query}".
    
    Logic:
    1. **Ambiguity Check**: Is "${query}" unclear? (e.g. "Ford" -> Car Company vs Tom Ford vs Gerald Ford).
       - If YES, set isAmbiguous: true and provide options.
       - If the user types a specific ticker (e.g. "AAPL", "NVDA") or a clear company name, isAmbiguous: false.
    
    2. **Expansion**: If clear, identify the financial ecosystem.
       - Tickers: List top 3-5 related stock/crypto symbols. (e.g. "Green Energy" -> ["TAN", "ICLN", "NEE", "ENPH"]).
       - Keywords: List 3 search terms for news APIs (e.g. "Solar Power", "Renewables").
       - Sector: Broad sector name.
    `;

    const schema: Schema = {
        type: Type.OBJECT,
        properties: {
            isAmbiguous: { type: Type.BOOLEAN },
            ambiguityReason: { type: Type.STRING, nullable: true },
            options: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        label: { type: Type.STRING },
                        type: { type: Type.STRING }, // Stock, Sector, Concept
                        value: { type: Type.STRING },
                        description: { type: Type.STRING }
                    },
                    required: ["label", "type", "value"]
                },
                nullable: true
            },
            tickers: { type: Type.ARRAY, items: { type: Type.STRING } },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            sector: { type: Type.STRING, nullable: true }
        },
        required: ["isAmbiguous", "tickers", "keywords"]
    };

    try {
        const response = await generateWithRetry({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { 
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });

        const data = JSON.parse(response.text || '{}');

        return {
            isAmbiguous: data.isAmbiguous || false,
            ambiguityReason: data.ambiguityReason,
            options: data.options || [],
            tickers: data.tickers || [],
            keywords: data.keywords || [],
            sector: data.sector
        };
    } catch (e) {
        logger.error('GEMINI', "Expansion Failed", e);
        // Fallback: Treat as simple keyword
        return { isAmbiguous: false, tickers: [], keywords: [query] };
    }
};

/**
 * THE TRIPLE-DIP FIX: Bundled Analysis
 */
export const generateComprehensiveReport = async (
    topic: string,
    marketData: MarketStatus | null,
    rawNews: NewsItem[]
): Promise<{ items: NewsItem[], summary: string, warning?: string }> => {
    
    if (rawNews.length === 0) {
        return { 
            items: [], 
            summary: "No chatter on the floor today. Market is silent.",
        };
    }

    logger.info('GEMINI', `Analyzing ${rawNews.length} items`);

    const candidates = rawNews.slice(0, 25);
    
    const inputForAnalysis = candidates.map((n, i) => ({ 
        id: i, 
        headline: n.headline, 
        source: n.source,
        date: n.date,
        snippet: n.originalSummary ? n.originalSummary.substring(0, 250) : n.headline 
    }));

    const priceCtx = marketData 
        ? `Asset: ${marketData.symbol}. Price: ${marketData.price}. Change: ${marketData.change}. Trend: ${marketData.trend}.` 
        : 'General Market Analysis.';

    const prompt = `
    Role: Wall Street Veteran & Data Analyst.
    Task: Filter, Select, and Analyze market news.
    
    CONTEXT:
    Topic: ${topic}
    ${priceCtx}

    RAW INTEL (${candidates.length} items):
    ${JSON.stringify(inputForAnalysis)}

    INSTRUCTIONS:
    1. **SELECTION**: Select the Top 6-8 items total.
    2. **ANALYSIS**: For the selected items ONLY, generate the enriched JSON.
       - "headline": Rewrite to be punchy/trader-focused.
       - "what": SUMMARIZE the core event/fact.
       - "why": Market implication.
       - "watch": Specific actionable setup.
    3. **SUMMARY**: Write "brosBottomLine" - a cynical, slang-heavy Wall St summary.
    4. **REASON**: Write "moveReason" - Specific reason why the price is moving today.
    `;

    const schema: Schema = {
        type: Type.OBJECT,
        properties: {
            items: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.INTEGER },
                        headline: { type: Type.STRING },
                        what: { type: Type.STRING },
                        why: { type: Type.STRING },
                        watch: { type: Type.STRING },
                        impactLevel: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                        sentiment: { type: Type.STRING, enum: ["Bullish", "Bearish", "Neutral"] },
                        tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                        relatedAssets: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["id", "headline", "what", "why", "watch", "impactLevel", "sentiment"]
                }
            },
            brosBottomLine: { type: Type.STRING },
            moveReason: { type: Type.STRING, nullable: true }
        },
        required: ["items", "brosBottomLine"]
    };

    try {
        const response = await generateWithRetry({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { 
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });

        const result = JSON.parse(response.text || '{}');

        const enrichedItems: NewsItem[] = (result.items || []).map((aiItem: any) => {
            let original = candidates[aiItem.id];
            
            // Fallback match if ID fails (rare with structured output but good safety)
            if (!original) {
               original = candidates.find(c => c.headline.includes(aiItem.headline.substring(0, 10))) || candidates[0];
            }

            return {
                ...original, 
                headline: aiItem.headline || original.headline,
                what: aiItem.what || original.headline,
                why: aiItem.why || "Market reaction monitoring.",
                watch: aiItem.watch || "Price action.",
                impactLevel: aiItem.impactLevel || original.impactLevel,
                sentiment: aiItem.sentiment || original.sentiment,
                tags: aiItem.tags || original.tags || [topic],
                relatedAssets: aiItem.relatedAssets || original.relatedAssets
            };
        });

        let fullSummary = result.brosBottomLine || "Market is choppy. Stay liquid.";
        if (result.moveReason && result.moveReason.length > 5) {
            fullSummary = `${result.moveReason} ${fullSummary}`;
        }
        
        logger.info('GEMINI', `Report Ready. ${enrichedItems.length} items.`);

        return {
            items: enrichedItems,
            summary: fullSummary
        };

    } catch (e) {
        logger.error('GEMINI', "Analysis Failed", e);
        return {
            items: candidates.slice(0, 5).map(c => ({
                ...c,
                what: c.originalSummary || c.headline,
                why: "Analysis unavailable.",
                watch: "Monitor manually."
            })),
            summary: "AI Link Disrupted. Showing raw feeds.",
            warning: "Neural link unstable. Displaying raw data."
        };
    }
};

/**
 * Analyzes news items (Wrapper for compatibility).
 * Used by Dashboard for initial load.
 */
export const analyzeMarketIntel = async (
    news: NewsItem[],
    topic: string
): Promise<NewsItem[]> => {
    // Reuse the bundled logic
    const report = await generateComprehensiveReport(topic, null, news);
    return report.items;
};

export const createChatSession = (contextString?: string): Chat => {
  const baseInstruction = `You are "The Market Alpha," a Wall Street veteran. You speak in cynical, high-level financial slang but offer deep, actionable technical and fundamental analysis. You are concise.`;
  
  const fullInstruction = contextString 
    ? `${baseInstruction}\n\nCURRENT REPORT CONTEXT:\n${contextString}` 
    : baseInstruction;

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: { systemInstruction: fullInstruction }
  });
};

export const lookupTicker = async (query: string): Promise<AssetData | null> => {
    try {
        const prompt = `Identify financial asset for: "${query}". Return symbol and name.`;
        const schema: Schema = {
            type: Type.OBJECT,
            properties: {
                symbol: { type: Type.STRING },
                name: { type: Type.STRING }
            },
            required: ["symbol", "name"]
        };

        const response = await generateWithRetry({ 
            model: 'gemini-2.5-flash', 
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema
            }
        });
        
        const data = JSON.parse(response.text || '{}');
        
        if (data.symbol) {
            const quote = await marketService.getAssetQuote(data.symbol);
            if (quote) {
                return {
                    symbol: quote.symbol,
                    name: quote.name || data.name,
                    price: quote.price,
                    change: quote.change,
                    trend: quote.trend,
                    logo: quote.logo || '',
                    domain: quote.domain
                };
            }
        }
        return null;
    } catch { return null; }
};

export const fetchAssetDetails = async (symbols: string[]): Promise<AssetData[]> => {
    // NEW OPTIMIZED BATCH FETCHING
    // No more loop! Passes strict array to marketService
    const results = await marketService.getAssetQuotes(symbols);

    return results.map(r => ({
        symbol: r.symbol,
        name: r.name || r.symbol,
        price: r.price,
        change: r.change,
        trend: r.trend,
        logo: r.logo || '',
        domain: r.domain
    }));
};
