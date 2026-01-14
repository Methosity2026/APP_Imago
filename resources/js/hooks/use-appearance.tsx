import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';

// Helper to get the current user ID from cookies
const getUserId = (): string | null => {
    if (typeof document === 'undefined') {
        return null;
    }
    const match = document.cookie.match(/(?:^|; )aid=([^;]*)/);
    return match ? match[1] : null;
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
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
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

export function initializeTheme() {
    const storageKey = getStorageKey();
    const savedAppearance = (localStorage.getItem(storageKey) as Appearance) || 'system';

    applyTheme(savedAppearance);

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

        applyTheme(mode);
    }, []);

    useEffect(() => {
        const storageKey = getStorageKey();
        const savedAppearance = localStorage.getItem(storageKey) as Appearance | null;
        updateAppearance(savedAppearance || 'system');

        return () => mediaQuery()?.removeEventListener('change', handleSystemThemeChange);
    }, [updateAppearance]);

    return { appearance, updateAppearance } as const;
}
