
import { ref, get, set, child } from "firebase/database";
import { db } from "./firebase";
import { MarketReport, NewsFilter } from "../types";

const CACHE_VERSION = "v1";
const EXPIRY_DAYS = 30;
const TIMEOUT_MS = 3000; // 3 seconds max wait for cache

class CacheService {
    /**
     * Generates a Unique ID (Hash) for the search parameters.
     * Logic: Topic + Range + Strict/Flex Mode + current Hour (to act as rough TTL for very hot news)
     * Actually, for the Vault we want longer persistence, so we won't include Hour in the ID, 
     * but we store 'createdAt' to manage expiry.
     */
    private generateHash(topic: string, range: string, filter: NewsFilter): string {
        // Sanitize topic to be safe for keys
        const cleanTopic = topic.toUpperCase().replace(/[^A-Z0-9]/g, '');
        const mode = filter.strict ? 'STRICT' : 'FLEX';
        // e.g. "NVDA_LATEST_STRICT_v1"
        return `${cleanTopic}_${range.toUpperCase()}_${mode}_${CACHE_VERSION}`;
    }

    /**
     * Retrieves a report from the Vault (Firebase).
     * Returns null if missing, expired, or error.
     */
    async getReport(topic: string, range: string, filter: NewsFilter): Promise<MarketReport | null> {
        if (!db) return null; // Firebase not init

        const reportId = this.generateHash(topic, range, filter);
        const dbRef = ref(db);

        try {
            // Anti-Freeze: Race against a timeout
            const snapshotPromise = get(child(dbRef, `reports/${reportId}`));
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), TIMEOUT_MS));

            const snapshot: any = await Promise.race([snapshotPromise, timeoutPromise]);

            if (snapshot.exists()) {
                const entry = snapshot.val();
                
                // Check Expiry (Lazy Delete)
                const now = Date.now();
                if (now > entry.expiresAt) {
                    console.log(`[Vault] Report ${reportId} expired. Fetching fresh.`);
                    return null; // Treat as miss
                }

                console.log(`[Vault] HIT: ${reportId}`);
                return entry.data as MarketReport;
            } else {
                console.log(`[Vault] MISS: ${reportId}`);
                return null;
            }
        } catch (error) {
            console.warn("[Vault] Cache lookup failed (Offline or Timeout). Proceeding to Live.", error);
            return null;
        }
    }

    /**
     * Saves a fresh report to the Vault.
     */
    async saveReport(topic: string, range: string, filter: NewsFilter, report: MarketReport): Promise<void> {
        if (!db) return;

        const reportId = this.generateHash(topic, range, filter);
        const now = Date.now();
        const expiresAt = now + (EXPIRY_DAYS * 24 * 60 * 60 * 1000); // +30 Days

        const entry = {
            id: reportId,
            data: report,
            createdAt: now,
            expiresAt: expiresAt,
            hits: 1 // We could increment this transactionally if we wanted analytics
        };

        try {
            await set(ref(db, `reports/${reportId}`), entry);
            console.log(`[Vault] SAVED: ${reportId}`);
        } catch (error) {
            console.error("[Vault] Save failed", error);
        }
    }
}

export const cacheService = new CacheService();
