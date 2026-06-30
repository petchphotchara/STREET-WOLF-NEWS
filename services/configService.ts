
import { logger } from './logger';

/**
 * THE KEYMASTER
 * Manages API keys from process.env or fallback API.env file.
 */

interface ApiConfig {
    finnhub: string;
    fmp: string;
    newsdata: string;
    alphavantage: string;
    newsapi: string;
    twelve: string;
    coingecko: string;
    gemini: string;
}

class ConfigService {
    private config: ApiConfig = {
        finnhub: '',
        fmp: '',
        newsdata: '',
        alphavantage: '',
        newsapi: '',
        twelve: '',
        coingecko: '',
        gemini: ''
    };
    
    private isLoaded = false;
    private loadPromise: Promise<void> | null = null;

    async ensureLoaded() {
        if (this.isLoaded) return;
        if (this.loadPromise) return this.loadPromise;

        this.loadPromise = this.loadConfig();
        await this.loadPromise;
    }

    private async loadConfig() {
        // Safe Env Getter
        const getEnv = (key: string) => {
            try { return process.env[key] || ''; } catch { return ''; }
        };

        // LOAD KEYS FROM ENVIRONMENT VARIABLES
        // Using exact names provided by user
        this.config = {
            finnhub: getEnv('REACT_APP_FINNHUB_KEY'),
            fmp: getEnv('REACT_APP_FMP_KEY'),
            newsdata: getEnv('REACT_APP_NEWSDATA_KEY'),
            alphavantage: getEnv('REACT_APP_ALPHA_KEY'),
            newsapi: getEnv('REACT_APP_NEWSAPI_KEY'),
            twelve: getEnv('REACT_APP_TWELVE_KEY'),
            
            // Gemini is special, platform uses API_KEY but we check user var too
            gemini: getEnv('REACT_APP_GEMINI_API_KEY') || getEnv('API_KEY'),
            
            // Extras
            coingecko: getEnv('REACT_APP_COINGECKO_KEY')
        };

        // Fallback: Try fetching API.env manually if keys are missing
        // We always try to load it now to catch Firebase keys that might be there
        try {
            logger.debug('SYSTEM', 'Check API.env');
            const response = await fetch('/API.env');
            if (response.ok) {
                const text = await response.text();
                this.parseEnvFile(text);
                logger.info('SYSTEM', 'Local Config Loaded');
            }
        } catch (e) {
            // Silent fail
        }
        
        // Audit keys (without revealing them)
        const activeKeys = Object.entries(this.config)
            .filter(([_, v]) => !!v)
            .map(([k]) => k.toUpperCase());
            
        logger.info('SYSTEM', `Config Ready. Providers: ${activeKeys.join(', ')}`);
        this.isLoaded = true;
    }

    private parseEnvFile(text: string) {
        const lines = text.split('\n');
        for (const line of lines) {
            const clean = line.trim();
            if (!clean || clean.startsWith('#')) continue;
            
            const [key, ...values] = clean.split('=');
            const val = values.join('=').trim().replace(/['"]/g, ''); 
            
            // Store API Keys
            if (key.includes('FINNHUB')) this.config.finnhub = val;
            if (key.includes('FMP')) this.config.fmp = val;
            if (key.includes('NEWSDATA')) this.config.newsdata = val;
            if (key.includes('ALPHA')) this.config.alphavantage = val;
            if (key.includes('NEWSAPI')) this.config.newsapi = val;
            if (key.includes('TWELVE')) this.config.twelve = val;
            if (key.includes('GEMINI')) this.config.gemini = val;
            
            // Inject Firebase keys directly into process.env for firebase.ts to pick up
            // This allows the app to read them even if not built at compile time
            if (key.startsWith('REACT_APP_FIREBASE')) {
                try {
                    process.env[key] = val;
                } catch(e) {
                    // Ignore if process.env is read-only
                }
            }
        }
    }

    get keys() {
        return this.config;
    }
}

export const configService = new ConfigService();
