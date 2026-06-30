
import { useState, useEffect } from 'react';
// Firebase imports removed to resolve build errors
import { logger } from '../services/logger';

// Mock User Interface to replace firebase/auth User
export interface User {
    uid: string;
    displayName: string | null;
    email: string | null;
    emailVerified: boolean;
    isAnonymous: boolean;
    photoURL: string | null;
}

// Synthetic User for Guest/Demo Mode
const GUEST_USER: User = {
    uid: 'ghost-operative',
    displayName: 'Ghost Operative',
    email: 'guest@streetwolf.ai',
    emailVerified: true,
    isAnonymous: true,
    photoURL: ''
};

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const initAuth = async () => {
            // 1. Check for Guest Mode Flag in Local Storage
            const isGuest = localStorage.getItem('streetWolf_guest_mode');
            
            if (isGuest) {
                logger.info('AUTH', 'Guest Session Restored');
                setUser(GUEST_USER);
            }
            // Mock: Stop loading immediately, no auth listener
            setLoading(false);
        };

        initAuth();
    }, []);

    const loginGoogle = async () => {
        setLoading(true);
        setError(null);
        try {
            logger.warn('AUTH', 'Google Login Disabled (Mock)');
            throw new Error("Firebase Disabled");
        } catch (err: any) {
            logger.error('AUTH', 'Login Failed', err);
            setError(err.message || "Connection Refused");
            setLoading(false);
        }
    };

    const loginGuest = async () => {
        setLoading(true);
        setError(null);
        logger.info('AUTH', 'Guest Login Start');
        // Simulate a brief "handshake" delay for UX
        setTimeout(() => {
            localStorage.setItem('streetWolf_guest_mode', 'true');
            setUser(GUEST_USER);
            setLoading(false);
        }, 800);
    };

    const logout = async () => {
        setLoading(true);
        logger.info('AUTH', 'Logging Out');
        try {
            // Clear Guest Flag
            localStorage.removeItem('streetWolf_guest_mode');
            setUser(null);
        } catch (err) {
            logger.error('AUTH', 'Logout Error', err);
        } finally {
            setLoading(false);
        }
    };

    return { user, loading, error, loginGoogle, loginGuest, logout };
};
