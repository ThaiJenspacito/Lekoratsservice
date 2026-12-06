'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { EXTERNAL_LINKS } from '@/lib/books';
import { LANGUAGE_OPTIONS } from '@/lib/i18n/config';
import { useApp } from './Providers';
import type { BookCategoryId } from '@/lib/i18n/types';

const CATEGORIES: BookCategoryId[] = [
  'belletristik',
  'sachbuch',
  'ratgeber',
  'kurzgeschichten',
  'malbuecher',
  'comics',
];

export function Footer() {
  const { locale, setLocale, t } = useApp();

  return (
    <footer className="border-t border-slate-200/90 bg-white/70 py-14 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link
              href="/"
              className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100"
            >
              {t.meta.siteName}
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.footer.tagline}
            </p>
            <div
              role="group"
              aria-label={t.nav.languageLabel}
              className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => setLocale(option.code)}
                  aria-pressed={locale === option.code}
                  className={
                    locale === option.code
                      ? 'font-semibold text-[#1B3B5A] underline underline-offset-4 dark:text-sky-300'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }
                >
                  {option.nativeName}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.footer.navigationHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/#lektorat-kalkulator" className="font-semibold text-[#1B3B5A] hover:underline dark:text-sky-300">
                  Lektorat-Kalkulator & Guthaben
                </Link>
              </li>
              <li>
                <Link href="/books" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.allBooks}
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.editing}
                </Link>
              </li>
              <li>
                <Link href="/#cover-design" className="hover:text-slate-950 dark:hover:text-white">
                  {t.services.coverDesign.name}
                </Link>
              </li>
              <li>
                <Link href="/#courses" className="hover:text-slate-950 dark:hover:text-white">
                  {t.services.courses.name}
                </Link>
              </li>
              <li>
                <Link href="/#audiobooks" className="hover:text-slate-950 dark:hover:text-white">
                  {t.services.audiobooks.name}
                </Link>
              </li>
              <li>
                <Link href="/#calculator" className="hover:text-slate-950 dark:hover:text-white">
                  {t.calculator.title}
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="font-medium text-[#1B3B5A] hover:underline dark:text-sky-300">
                  {t.dashboard.navLabel}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.footer.categoriesHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {CATEGORIES.map((categoryId) => (
                <li key={categoryId}>
                  <Link
                    href={`/books?category=${categoryId}`}
                    className="hover:text-slate-950 dark:hover:text-white"
                  >
                    {t.categories[categoryId].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.footer.contactHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/#contact" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.requestEditing}
                </Link>
              </li>
              <li>
                <a
                  href={EXTERNAL_LINKS.fiverrProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                >
                  <span>Fiverr Freelance</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={EXTERNAL_LINKS.googleBusinessProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                >
                  <span>{t.media.googleViewProfileCta}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={EXTERNAL_LINKS.youtubeChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                >
                  <span>YouTube ({t.media.youtubeHandle})</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {EXTERNAL_LINKS.email}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-slate-400">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-5">
            <Link href="/#contact" className="hover:text-slate-900 dark:hover:text-white">
              {t.footer.imprint}
            </Link>
            <Link href="/#about" className="hover:text-slate-900 dark:hover:text-white">
              {t.footer.privacy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
