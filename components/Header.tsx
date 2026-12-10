'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, Moon, ShoppingBag, Sun, Wallet, X } from 'lucide-react';
import {
  creditsToEuro,
  formatDeCredits,
  formatDeEuro,
} from '@/lib/automated-lektorat';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useApp } from './Providers';
import type { BookCategoryId } from '@/lib/i18n/types';

const emptySubscribe = () => () => {};

const CATEGORY_ORDER: BookCategoryId[] = [
  'belletristik',
  'sachbuch',
  'ratgeber',
  'kurzgeschichten',
  'malbuecher',
  'comics',
];

export function Header() {
  const {
    t,
    theme,
    toggleTheme,
    cartSummary,
    openCart,
    walletCredits,
    openWalletTopUpModal,
  } = useApp();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const displayCartCount = isHydrated ? cartSummary.itemCount : 0;
  const walletEuroLabel = formatDeEuro(creditsToEuro(walletCredits));
  const walletCreditsLabel = formatDeCredits(walletCredits);
  const [booksMenuOpen, setBooksMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setBooksMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setBooksMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="glass-nav sticky top-0 z-40 transition-colors">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-1.5 px-3 sm:px-6 md:gap-4 lg:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href="/"
          className="font-serif text-sm sm:text-xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-[#1B3B5A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B5A] dark:text-slate-100 dark:hover:text-sky-300 whitespace-nowrap shrink-0"
        >
          {t.meta.siteName}
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setBooksMenuOpen((prev) => !prev)}
              aria-expanded={booksMenuOpen}
              aria-haspopup="menu"
              className="inline-flex min-h-[40px] items-center gap-1 text-slate-700 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B5A] dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <span>{t.nav.books}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  booksMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {booksMenuOpen && (
              <div
                role="menu"
                className="glass-surface absolute left-0 top-full mt-2 w-[34rem] rounded-xl p-3 shadow-xl"
              >
                <div className="divide-y divide-slate-200/70 dark:divide-white/10">
                  <div className="grid grid-cols-2 gap-1 pb-2">
                    {CATEGORY_ORDER.map((categoryId) => (
                      <Link
                        key={categoryId}
                        role="menuitem"
                        href={`/books?category=${categoryId}`}
                        onClick={() => setBooksMenuOpen(false)}
                        className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-900/5 focus-visible:outline-2 focus-visible:outline-[#1B3B5A] dark:hover:bg-white/10"
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {t.categories[categoryId].label}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {t.categories[categoryId].description}
                        </p>
                      </Link>
                    ))}
                  </div>
                  <div className="pt-2">
                    <Link
                      role="menuitem"
                      href="/books"
                      onClick={() => setBooksMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-semibold text-[#1B3B5A] transition-colors hover:bg-slate-900/5 dark:text-sky-300 dark:hover:bg-white/10"
                    >
                      {t.nav.allBooks} →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/#lektorat-kalkulator"
            data-testid="header-lektorat-hub-link"
            className="min-h-[40px] inline-flex items-center hover:text-slate-950 hover:underline hover:underline-offset-4 transition-colors dark:hover:text-white whitespace-nowrap shrink-0"
          >
            Kalkulator
          </Link>
          <Link
            href="/journal"
            data-testid="header-journal-link"
            className="min-h-[40px] inline-flex items-center hover:text-slate-950 hover:underline hover:underline-offset-4 transition-colors dark:hover:text-white whitespace-nowrap shrink-0"
          >
            Journal
          </Link>
          <Link
            href="/shop"
            data-testid="header-shop-link"
            className="min-h-[40px] inline-flex items-center hover:text-slate-950 hover:underline hover:underline-offset-4 transition-colors dark:hover:text-white whitespace-nowrap shrink-0"
          >
            {t.nav.shop}
          </Link>
          <Link
            href="/#services"
            className="min-h-[40px] inline-flex items-center hover:text-slate-950 hover:underline hover:underline-offset-4 transition-colors dark:hover:text-white whitespace-nowrap shrink-0"
          >
            {t.nav.editing}
          </Link>
          <Link
            href="/dashboard"
            data-testid="header-dashboard-link"
            className="min-h-[40px] inline-flex items-center font-semibold text-[#1B3B5A] hover:underline hover:underline-offset-4 transition-colors dark:text-sky-300 whitespace-nowrap shrink-0"
          >
            {t.dashboard.navLabel}
          </Link>
        </nav>

        {/* Zone 3: Simulated User Wallet + Compact Language/Theme/Cart Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openWalletTopUpModal(0)}
            data-testid="navbar-wallet-btn"
            aria-label={`Nutzer-Wallet: ${walletCreditsLabel} Credits (${walletEuroLabel})`}
            className="inline-flex h-9 sm:h-10 items-center gap-1 sm:gap-1.5 rounded-lg border border-slate-300/90 bg-white/85 px-1.5 sm:px-3 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Wallet className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300 shrink-0" aria-hidden="true" />
            <span
              data-testid="navbar-wallet-credits"
              className="font-mono tabular-nums text-[#1B3B5A] dark:text-sky-300"
            >
              {walletCreditsLabel} <span className="hidden sm:inline">Credits</span>
              <span className="sm:hidden">Cr.</span>
            </span>
            <span
              data-testid="navbar-wallet-euro"
              className="hidden lg:inline font-mono text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400"
            >
              ({walletEuroLabel})
            </span>
          </button>

          <LanguageSwitcher />

          <button
            type="button"
            onClick={openCart}
            aria-label={`${t.shop.openBagCta} (${displayCartCount})`}
            data-testid="header-cart-btn"
            className="relative inline-flex h-9 sm:h-10 min-w-[34px] sm:min-w-[38px] items-center justify-center gap-1 rounded-lg border border-slate-300/80 bg-white/70 px-1.5 sm:px-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {displayCartCount > 0 && (
              <span
                data-testid="header-cart-count"
                className="font-mono text-xs font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300"
              >
                {displayCartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'light' ? t.nav.switchThemeToDark : t.nav.switchThemeToLight
            }
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300/80 bg-white/70 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/#contact"
            className="hidden xl:inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#1B3B5A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap shrink-0"
          >
            {t.nav.requestEditing}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="inline-flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg border border-slate-300/80 bg-white/70 text-slate-800 md:hidden dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-100 shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-slate-200/80 bg-white/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden dark:border-white/10 dark:bg-slate-950/95"
        >
          <div className="space-y-1">
            <Link
              href="/#lektorat-kalkulator"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-semibold text-[#1B3B5A] hover:bg-slate-100 dark:text-sky-300 dark:hover:bg-white/10"
            >
              <span>Lektorat-Kalkulator &amp; Guthaben</span>
              <span className="font-mono text-xs tabular-nums">
                {walletCreditsLabel} Cr. ({walletEuroLabel})
              </span>
            </Link>

            <Link
              href="/journal"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-semibold text-[#1B3B5A] hover:bg-slate-100 dark:text-sky-300 dark:hover:bg-white/10"
            >
              <span>Mein Lektorats-Journal</span>
            </Link>

            <Link
              href="/books"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-semibold text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10"
            >
              <span>{t.nav.allBooks}</span>
            </Link>

            <div className="grid grid-cols-2 gap-1.5 px-2 pb-2 pt-1">
              {CATEGORY_ORDER.map((categoryId) => (
                <Link
                  key={categoryId}
                  href={`/books?category=${categoryId}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg border border-slate-200/80 px-3 text-sm text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  {t.categories[categoryId].label}
                </Link>
              ))}
            </div>

            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {t.nav.shop}
            </Link>
            <Link
              href="/#services"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {t.nav.editing}
            </Link>
            <Link
              href="/#about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {t.nav.about}
            </Link>
            <Link
              href="/#references"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {t.nav.references}
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-semibold text-[#1B3B5A] hover:bg-slate-100 dark:text-sky-300 dark:hover:bg-white/10"
            >
              {t.dashboard.navLabel}
            </Link>

            <div className="pt-2">
              <Link
                href="/#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#1B3B5A] px-4 text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-950"
              >
                {t.nav.requestEditing}
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
