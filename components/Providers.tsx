'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import { DEFAULT_LOCALE } from '@/lib/i18n/config';
import { dictionaries } from '@/lib/i18n/dictionaries';
import type {
  Dictionary,
  InquiryServiceId,
  Locale,
  ManuscriptLanguage,
} from '@/lib/i18n/types';
import type { StripeCheckoutRequest } from '@/lib/stripe-checkout';
import { FirebaseProvider } from './FirebaseProvider';
import { StripeCheckoutModal } from './StripeCheckoutModal';

export type ThemeMode = 'light' | 'dark';

export interface InquiryPrefill {
  tier?: InquiryServiceId;
  wordCount?: number;
  language?: ManuscriptLanguage;
  note?: string;
  timestamp: number;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
  theme: ThemeMode;
  toggleTheme: () => void;
  inquiryPrefill: InquiryPrefill | null;
  prefillInquiry: (data: Omit<InquiryPrefill, 'timestamp'>) => void;
  openStripeCheckout: (request: StripeCheckoutRequest) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LOCALE_COOKIE_NAME = 'richard-pastor-locale';
const THEME_STORAGE_KEY = 'richard-pastor-theme';

let currentTheme: ThemeMode = 'light';
let hasHydratedTheme = false;

const themeListeners = new Set<() => void>();

function emitThemeChange() {
  themeListeners.forEach((listener) => listener());
}

function hydrateThemeFromStorage() {
  if (hasHydratedTheme || typeof window === 'undefined') return;
  hasHydratedTheme = true;
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (
      (savedTheme === 'dark' || savedTheme === 'light') &&
      savedTheme !== currentTheme
    ) {
      currentTheme = savedTheme;
      emitThemeChange();
    }
  } catch {
    // Ignore storage access errors
  }
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  const handleStorage = () => {
    hasHydratedTheme = false;
    hydrateThemeFromStorage();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    themeListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function getThemeSnapshot(): ThemeMode {
  return currentTheme;
}

export function Providers({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    () => 'light' as ThemeMode
  );
  const [inquiryPrefill, setInquiryPrefill] = useState<InquiryPrefill | null>(null);
  const [stripeRequest, setStripeRequest] = useState<StripeCheckoutRequest | null>(
    null
  );

  useEffect(() => {
    hydrateThemeFromStorage();
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    try {
      document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie write errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = currentTheme === 'light' ? 'dark' : 'light';
    currentTheme = next;
    hasHydratedTheme = true;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    emitThemeChange();
  }, []);

  const prefillInquiry = useCallback((data: Omit<InquiryPrefill, 'timestamp'>) => {
    setInquiryPrefill({ ...data, timestamp: Date.now() });
  }, []);

  const openStripeCheckout = useCallback((request: StripeCheckoutRequest) => {
    setStripeRequest(request);
  }, []);

  const closeStripeCheckout = useCallback(() => {
    setStripeRequest(null);
  }, []);

  const value: AppContextValue = {
    locale,
    setLocale,
    t: dictionaries[locale],
    theme,
    toggleTheme,
    inquiryPrefill,
    prefillInquiry,
    openStripeCheckout,
  };

  return (
    <FirebaseProvider>
      <AppContext.Provider value={value}>
        {children}
        <StripeCheckoutModal
          request={stripeRequest}
          onClose={closeStripeCheckout}
        />
      </AppContext.Provider>
    </FirebaseProvider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside Providers');
  }
  return ctx;
}
