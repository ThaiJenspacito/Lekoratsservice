'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
import {
  PRICING_CONFIG,
  getCreditPackageById,
  type CreditPackageId,
} from '@/lib/automated-lektorat';
import {
  addCartItem,
  calculateCartSummary,
  removeCartItem,
  sanitizeCartItems,
  updateCartItemQuantity,
  type CartItem,
  type CartSummary,
} from '@/lib/shop';
import type { StripeCheckoutRequest } from '@/lib/stripe-checkout';
import { FirebaseProvider } from './FirebaseProvider';
import { ShopCartDrawer } from './ShopCartDrawer';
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
  cartItems: CartItem[];
  cartSummary: CartSummary;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  walletCredits: number;
  selectedCreditPackageId: CreditPackageId;
  setSelectedCreditPackageId: (packageId: CreditPackageId) => void;
  autoReloadUnder50: boolean;
  setAutoReloadUnder50: (enabled: boolean) => void;
  topUpWalletByPackage: (packageId: CreditPackageId) => {
    addedCredits: number;
    newBalance: number;
    packageTitle: string;
  };
  spendWalletCredits: (creditsToDeduct: number) => {
    ok: boolean;
    newBalance: number;
    autoReloadTriggered: boolean;
    autoReloadAddedCredits: number;
  };
  resetWalletToDemo: () => void;
  walletTopUpModalOpen: boolean;
  walletDeficitCredits: number;
  openWalletTopUpModal: (deficitCredits?: number) => void;
  closeWalletTopUpModal: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LOCALE_COOKIE_NAME = 'richard-pastor-locale';
const THEME_STORAGE_KEY = 'richard-pastor-theme';
const CART_STORAGE_KEY = 'richard-pastor-shop-cart';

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

const EMPTY_CART: CartItem[] = [];
let currentCart: CartItem[] = EMPTY_CART;
let hasHydratedCart = false;

const cartListeners = new Set<() => void>();

function emitCartChange() {
  cartListeners.forEach((listener) => listener());
}

function persistCart(nextCart: CartItem[]) {
  currentCart = nextCart;
  hasHydratedCart = true;
  if (typeof window !== 'undefined') {
    try {
      if (nextCart.length === 0) {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
      }
    } catch {
      // Ignore storage write errors
    }
  }
  emitCartChange();
}

function hydrateCartFromStorage() {
  if (hasHydratedCart || typeof window === 'undefined') return;
  hasHydratedCart = true;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as unknown;
    const sanitized = sanitizeCartItems(parsed);
    if (sanitized.length > 0) {
      currentCart = sanitized;
      emitCartChange();
    }
  } catch {
    // Ignore invalid storage payload
  }
}

function subscribeCart(listener: () => void) {
  cartListeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      hasHydratedCart = false;
      currentCart = EMPTY_CART;
      hydrateCartFromStorage();
      emitCartChange();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    cartListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function getCartSnapshot(): CartItem[] {
  return currentCart;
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
  const cartItems = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    () => EMPTY_CART
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [inquiryPrefill, setInquiryPrefill] = useState<InquiryPrefill | null>(null);
  const [stripeRequest, setStripeRequest] = useState<StripeCheckoutRequest | null>(
    null
  );
  const [walletCredits, setWalletCredits] = useState<number>(
    PRICING_CONFIG.initialWalletCredits
  );
  const [selectedCreditPackageId, setSelectedCreditPackageId] =
    useState<CreditPackageId>('roman-werkstatt');
  const [autoReloadUnder50, setAutoReloadUnder50] = useState<boolean>(false);
  const [walletTopUpModalOpen, setWalletTopUpModalOpen] =
    useState<boolean>(false);
  const [walletDeficitCredits, setWalletDeficitCredits] = useState<number>(0);

  useEffect(() => {
    hydrateThemeFromStorage();
    hydrateCartFromStorage();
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

  const openCart = useCallback(() => {
    setCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setCartOpen(false);
  }, []);

  const addToCart = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      persistCart(addCartItem(currentCart, productId, variantId, quantity));
    },
    []
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      persistCart(updateCartItemQuantity(currentCart, productId, variantId, quantity));
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    persistCart(removeCartItem(currentCart, productId, variantId));
  }, []);

  const clearCart = useCallback(() => {
    persistCart(EMPTY_CART);
  }, []);

  const topUpWalletByPackage = useCallback(
    (packageId: CreditPackageId) => {
      const pkg =
        getCreditPackageById(packageId) ??
        getCreditPackageById('kapitel-pruefstand')!;
      setSelectedCreditPackageId(pkg.id);
      const nextBalance = walletCredits + pkg.credits;
      setWalletCredits(nextBalance);
      return {
        addedCredits: pkg.credits,
        newBalance: nextBalance,
        packageTitle: pkg.title,
      };
    },
    [walletCredits]
  );

  const spendWalletCredits = useCallback(
    (creditsToDeduct: number) => {
      const safeDeduct = Math.max(0, Math.ceil(creditsToDeduct));
      if (walletCredits < safeDeduct) {
        return {
          ok: false,
          newBalance: walletCredits,
          autoReloadTriggered: false,
          autoReloadAddedCredits: 0,
        };
      }
      let nextBalance = walletCredits - safeDeduct;
      let autoReloadTriggered = false;
      let autoReloadAddedCredits = 0;

      if (
        autoReloadUnder50 &&
        nextBalance < PRICING_CONFIG.autoReloadThresholdCredits
      ) {
        const reloadPkg =
          getCreditPackageById(selectedCreditPackageId) ??
          getCreditPackageById(PRICING_CONFIG.autoReloadDefaultPackageId)!;
        autoReloadAddedCredits = reloadPkg.credits;
        nextBalance += reloadPkg.credits;
        autoReloadTriggered = true;
      }

      setWalletCredits(nextBalance);
      return {
        ok: true,
        newBalance: nextBalance,
        autoReloadTriggered,
        autoReloadAddedCredits,
      };
    },
    [walletCredits, autoReloadUnder50, selectedCreditPackageId]
  );

  const resetWalletToDemo = useCallback(() => {
    setWalletCredits(PRICING_CONFIG.initialWalletCredits);
  }, []);

  const openWalletTopUpModal = useCallback((deficitCredits = 0) => {
    setWalletDeficitCredits(Math.max(0, Math.ceil(deficitCredits)));
    setWalletTopUpModalOpen(true);
  }, []);

  const closeWalletTopUpModal = useCallback(() => {
    setWalletTopUpModalOpen(false);
  }, []);

  const cartSummary = useMemo(() => calculateCartSummary(cartItems), [cartItems]);

  const value: AppContextValue = {
    locale,
    setLocale,
    t: dictionaries[locale],
    theme,
    toggleTheme,
    inquiryPrefill,
    prefillInquiry,
    openStripeCheckout,
    cartItems,
    cartSummary,
    cartOpen,
    openCart,
    closeCart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    walletCredits,
    selectedCreditPackageId,
    setSelectedCreditPackageId,
    autoReloadUnder50,
    setAutoReloadUnder50,
    topUpWalletByPackage,
    spendWalletCredits,
    resetWalletToDemo,
    walletTopUpModalOpen,
    walletDeficitCredits,
    openWalletTopUpModal,
    closeWalletTopUpModal,
  };

  return (
    <FirebaseProvider>
      <AppContext.Provider value={value}>
        {children}
        <ShopCartDrawer />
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
