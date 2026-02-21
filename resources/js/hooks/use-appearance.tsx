import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';

// Helper to get cookie value
const getCookie = (name: string): string | null => {
    if (typeof document === 'undefined') {
        return null;
    }
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
};

// Helper to get the current user ID from cookies
const getUserId = (): string | null => {
    return getCookie('aid');
};

// Build the localStorage key (user-specific if logged in)
const getStorageKey = (): string => {
    const userId = getUserId();
    return userId ? `appearance_${userId}` : 'appearance';
};

const prefersDark = () => {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === 'undefined') {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    const secureFlag = window.location.protocol === 'https:' ? ';Secure' : '';
    document.cookie = `${name}=${value};path=/;max-age=${maxAge}${secureFlag};SameSite=Lax`;
};

const applyTheme = (appearance: Appearance) => {
    const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark());

    document.documentElement.classList.toggle('dark', isDark);
};

const mediaQuery = () => {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.matchMedia('(prefers-color-scheme: dark)');
};

const handleSystemThemeChange = () => {
    const storageKey = getStorageKey();
    const currentAppearance = localStorage.getItem(storageKey) as Appearance;
    applyTheme(currentAppearance || 'system');
};

/**
 * Get initial appearance from API cookie (set during login) or localStorage
 * DisplayMode from Imago API: 1 = Light, 2 = Dark
 */
const getInitialAppearance = (): Appearance => {
    const storageKey = getStorageKey();
    
    // First check localStorage (user may have changed it since login)
    const savedAppearance = localStorage.getItem(storageKey) as Appearance | null;
    if (savedAppearance) {
        return savedAppearance;
    }
    
    // Check for API display mode cookie (set during login)
    const displayModeCookie = getCookie('adisplaymode');
    if (displayModeCookie) {
        // DisplayMode: 1 = Light, 2 = Dark
        return displayModeCookie === '2' ? 'dark' : 'light';
    }
    
    // Default to system
    return 'system';
};

export function initializeTheme() {
    const appearance = getInitialAppearance();
    applyTheme(appearance);

    // Store in localStorage so future calls use this value
    const storageKey = getStorageKey();
    if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, appearance);
    }

    // Add the event listener for system theme changes...
    mediaQuery()?.addEventListener('change', handleSystemThemeChange);
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>('system');

    const updateAppearance = useCallback((mode: Appearance) => {
        const storageKey = getStorageKey();
        
        setAppearance(mode);

        // Store in localStorage for client-side persistence (user-specific)
        localStorage.setItem(storageKey, mode);

        // Store in cookie for SSR (still global, but localStorage takes priority)
        setCookie('appearance', mode);

        // Also update the API display mode cookie for consistency
        // DisplayMode: 1 = Light, 2 = Dark
        const displayMode = mode === 'dark' ? '2' : '1';
        setCookie('adisplaymode', displayMode);

        applyTheme(mode);
    }, []);

    useEffect(() => {
        const initialAppearance = getInitialAppearance();
        updateAppearance(initialAppearance);

        return () => mediaQuery()?.removeEventListener('change', handleSystemThemeChange);
    }, [updateAppearance]);

    return { appearance, updateAppearance } as const;
}
