'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { BOOKS, type Book } from '@/lib/books';
import {
  buildCatalogSearchParams,
  filterAndSortBooks,
  parseCatalogParams,
  type CatalogSort,
} from '@/lib/catalog';
import type { BookCategoryId } from '@/lib/i18n/types';
import { BookTiltCard } from './BookTiltCard';
import { ReadingSampleModal } from './ReadingSampleModal';
import { useApp } from './Providers';

interface BookCatalogProps {
  syncUrl?: boolean;
  showFullCatalogLink?: boolean;
}

const CATEGORIES: Array<BookCategoryId | 'all'> = [
  'all',
  'belletristik',
  'sachbuch',
  'ratgeber',
  'kurzgeschichten',
  'malbuecher',
  'comics',
];

export function BookCatalog({
  syncUrl = true,
  showFullCatalogLink = false,
}: BookCatalogProps) {
  const { locale, t } = useApp();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialState = useMemo(
    () =>
      parseCatalogParams({
        category: searchParams.get('category') ?? undefined,
        q: searchParams.get('q') ?? undefined,
        sort: searchParams.get('sort') ?? undefined,
      }),
    [searchParams]
  );

  const [localCategory, setLocalCategory] = useState<BookCategoryId | 'all'>(
    initialState.category
  );
  const [localQuery, setLocalQuery] = useState(initialState.query);
  const [localSort, setLocalSort] = useState<CatalogSort>(initialState.sort);
  const [sampleBook, setSampleBook] = useState<Book | null>(null);

  // Sync URL state when on `/books` or when syncUrl is enabled
  const activeCategory = syncUrl ? initialState.category : localCategory;
  const activeQuery = syncUrl ? initialState.query : localQuery;
  const activeSort = syncUrl ? initialState.sort : localSort;

  function updateFilters(next: {
    category?: BookCategoryId | 'all';
    query?: string;
    sort?: CatalogSort;
  }) {
    const merged = {
      category: next.category ?? activeCategory,
      query: next.query ?? activeQuery,
      sort: next.sort ?? activeSort,
    };

    setLocalCategory(merged.category);
    setLocalQuery(merged.query);
    setLocalSort(merged.sort);

    if (syncUrl && typeof window !== 'undefined') {
      const qs = buildCatalogSearchParams(merged);
      window.history.replaceState(null, '', `${pathname}${qs}`);
    }
  }

  const visibleBooks = useMemo(
    () =>
      filterAndSortBooks(
        BOOKS,
        { category: activeCategory, query: activeQuery, sort: activeSort },
        locale
      ),
    [activeCategory, activeQuery, activeSort, locale]
  );

  const countText =
    visibleBooks.length === 1
      ? t.catalog.resultCountSingular
      : t.catalog.resultCountPlural.replace('{count}', String(visibleBooks.length));

  return (
    <section id="books" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
              {t.catalog.kicker}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
              {t.catalog.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t.catalog.subtitle}
            </p>
          </div>

          {showFullCatalogLink && (
            <Link
              href="/books"
              className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-[#1B3B5A] hover:underline hover:underline-offset-4 dark:text-sky-300 whitespace-nowrap shrink-0"
            >
              <span>{t.catalog.viewAllLink}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Glassmorphism Filter & Search Bar */}
        <div className="glass-surface mt-8 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label={t.catalog.title}
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORIES.map((categoryId) => {
                const selected = activeCategory === categoryId;
                const label =
                  categoryId === 'all'
                    ? t.catalog.allCategories
                    : t.categories[categoryId].label;

                return (
                  <button
                    key={categoryId}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => updateFilters({ category: categoryId })}
                    className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                        : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 hover:text-slate-950 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64">
                <label htmlFor="catalog-search" className="sr-only">
                  {t.catalog.searchLabel}
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search"
                  type="search"
                  value={activeQuery}
                  onChange={(e) => updateFilters({ query: e.target.value })}
                  placeholder={t.catalog.searchPlaceholder}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300/90 bg-white/90 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div className="relative flex items-center">
                <label htmlFor="catalog-sort" className="sr-only">
                  {t.catalog.sortLabel}
                </label>
                <SlidersHorizontal
                  className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="catalog-sort"
                  value={activeSort}
                  onChange={(e) =>
                    updateFilters({ sort: e.target.value as CatalogSort })
                  }
                  className="min-h-[44px] w-full rounded-lg border border-slate-300/90 bg-white/90 pl-9 pr-8 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 sm:w-auto dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
                >
                  <option value="newest">{t.catalog.sortOptions.newest}</option>
                  <option value="popular">{t.catalog.sortOptions.popular}</option>
                  <option value="title">{t.catalog.sortOptions.title}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
            <span className="tabular-nums">{countText}</span>
            {(activeCategory !== 'all' || activeQuery.trim().length > 0) && (
              <button
                type="button"
                onClick={() => updateFilters({ category: 'all', query: '', sort: 'newest' })}
                className="font-semibold text-[#1B3B5A] hover:underline dark:text-sky-300"
              >
                {t.catalog.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Book Grid or Empty State */}
        {visibleBooks.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBooks.map((book) => (
              <BookTiltCard
                key={book.id}
                book={book}
                onOpenSample={(selectedBook) => setSampleBook(selectedBook)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-surface mt-8 rounded-2xl px-6 py-12 text-center">
            <h3 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
              {t.catalog.emptyTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {t.catalog.emptyBody}
            </p>
            <button
              type="button"
              onClick={() => updateFilters({ category: 'all', query: '', sort: 'newest' })}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
            >
              {t.catalog.resetFilters}
            </button>
          </div>
        )}
      </div>

      <ReadingSampleModal
        book={sampleBook}
        onClose={() => setSampleBook(null)}
      />
    </section>
  );
}
