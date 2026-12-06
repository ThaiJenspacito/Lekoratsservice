'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/types';
import { useApp } from './Providers';

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption =
    LANGUAGE_OPTIONS.find((item) => item.code === locale) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function handleSelect(code: Locale) {
    setLocale(code);
    setOpen(false);
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        data-testid="language-switcher-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.nav.languageLabel}: ${activeOption.nativeName}`}
        className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1 sm:gap-1.5 rounded-lg border border-slate-300/80 bg-white/80 px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-slate-800 backdrop-blur-md transition-colors hover:bg-white hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
      >
        <Globe className="hidden sm:inline-block h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300" aria-hidden="true" />
        <span className="font-mono tracking-wide">{activeOption.shortLabel}</span>
        <ChevronDown
          className={`h-3 w-3 sm:h-3.5 sm:w-3.5 text-slate-500 transition-transform duration-150 dark:text-slate-400 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.nav.languageLabel}
          data-testid="language-switcher-menu"
          className="glass-surface absolute right-0 top-full z-50 mt-2 w-64 rounded-xl p-2 shadow-xl sm:w-72"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.nav.languageLabel}
          </p>
          <div className="grid grid-cols-2 gap-1">
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = option.code === locale;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-testid={`lang-option-${option.code}`}
                  onClick={() => handleSelect(option.code)}
                  className={`flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#1B3B5A] ${
                    selected
                      ? 'bg-[#1B3B5A] font-semibold text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <span className="min-w-0 truncate">
                    <span className="block truncate">{option.nativeName}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span
                      className={`font-mono text-[10px] ${
                        selected
                          ? 'text-white/80 dark:text-slate-700'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {option.shortLabel}
                    </span>
                    {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
