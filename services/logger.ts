
type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
type LogCategory = 'AUTH' | 'MARKET' | 'GEMINI' | 'SYSTEM' | 'FIREBASE' | 'CACHE' | 'SEARCH';

class LoggerService {
    private isEnabled = true;

    // Cyberpunk-themed console styles for the "Backyard" view
    private styles = {
        AUTH: 'background: #f59e0b; color: black; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Amber
        MARKET: 'background: #3b82f6; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Blue
        GEMINI: 'background: #a855f7; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Purple
        SYSTEM: 'background: #10b981; color: black; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Emerald
        FIREBASE: 'background: #f97316; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Orange
        CACHE: 'background: #64748b; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Slate
        SEARCH: 'background: #06b6d4; color: black; padding: 2px 6px; border-radius: 4px; font-weight: bold;', // Cyan
    };

    /**
     * Standard info log. Visible in the backyard.
     */
    info(category: LogCategory, message: string, data?: any) {
        if (!this.isEnabled) return;
        const style = this.styles[category] || 'color: gray';
        console.log(`%c[${category}]%c ${message}`, style, 'color: inherit; font-family: monospace; font-size: 11px;', data || '');
    }

    /**
     * Warning log. Highlights potential issues without breaking flow.
     */
    warn(category: LogCategory, message: string, data?: any) {
        if (!this.isEnabled) return;
        const style = this.styles[category] || 'color: gray';
        console.warn(`%c[${category}]%c ⚠️ ${message}`, style, 'color: #eab308; font-weight: bold;', data || '');
    }

    /**
     * Error log. Critical failures.
     */
    error(category: LogCategory, message: string, error?: any) {
        if (!this.isEnabled) return;
        const style = this.styles[category] || 'color: gray';
        console.error(`%c[${category}]%c 🛑 ${message}`, style, 'color: #ef4444; font-weight: bold;', error || '');
    }

    /**
     * Debug log. Collapsed by default to reduce noise.
     */
    debug(category: LogCategory, message: string, data?: any) {
        if (!this.isEnabled) return;
        console.groupCollapsed(`%c[${category}] 🔧 ${message}`, 'color: gray; font-size: 10px;');
        console.log(data);
        console.groupEnd();
    }
}

export const logger = new LoggerService();
