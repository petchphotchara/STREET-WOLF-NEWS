
import { logger } from "./logger";

// Mocking Firebase modules to resolve build errors as per "user will handle this later" instruction.
// All real Firebase imports are commented out or removed.

// Export mutable variables as Mocks
export let app: any = null;
export let auth: any = null;
export let db: any = null;
export let googleProvider: any = null;

/**
 * Initializes Firebase (Mock). 
 * Can be called multiple times; will only init if keys are present and not already initialized.
 */
export const initializeFirebase = () => {
    logger.info('FIREBASE', 'Firebase Mock Active');
    return true;
};
