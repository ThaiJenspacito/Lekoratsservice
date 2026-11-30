'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { BOOKS } from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import { Book3D } from './Book3D';
import { useApp } from './Providers';

export function HeroSection() {
  const { locale, t } = useApp();
  const featuredBook = BOOKS[0];

  return (
    <section className="editorial-grid-bg relative overflow-x-clip border-b border-slate-200/80 pt-10 pb-14 sm:pt-14 sm:pb-20 dark:border-white/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col justify-center lg:col-span-7"
          >
            <p className="text-xs font-medium tracking-wide text-[#1B3B5A] dark:text-sky-300">
              {t.hero.kicker}
            </p>

            <h1 className="mt-4 max-w-2xl font-serif text-[clamp(2.25rem,4vw,3.65rem)] font-semibold leading-[1.1] tracking-tight text-slate-950 [text-wrap:balance] dark:text-slate-50">
              {t.hero.headline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {t.hero.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/#calculator"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap shrink-0"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/#books"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-900 backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{t.hero.secondaryCta}</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Interactive 3D Book Showcase Column (No backdrop-blur over WebGL) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col items-center justify-between rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm sm:p-6 lg:col-span-5 dark:border-white/10 dark:bg-slate-900/90"
          >
            <div className="flex w-full items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">{t.hero.featuredBookCaption}</span>
              <span className="font-mono tabular-nums shrink-0">{featuredBook.year}</span>
            </div>

            <div className="my-2 flex w-full min-w-0 flex-col items-center justify-center">
              <Book3D book={featuredBook} size="hero" showAngleControls />
            </div>

            <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
              <div className="min-w-0 flex-1">
                <p className="font-serif text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  {pickLocalized(featuredBook.title, locale)}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {featuredBook.pages} {t.catalog.pagesUnit} · {featuredBook.publisher}
                </p>
              </div>
              <Link
                href={`/books/${featuredBook.slug}`}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <span>{t.hero.inspectBook}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Trust & Editorial Metrics Row */}
        <div className="mt-12 grid grid-cols-2 gap-4 border-t border-slate-200/90 pt-8 sm:grid-cols-4 sm:gap-6 dark:border-white/10">
          {t.hero.metrics.map((metric, idx) => (
            <div key={idx} className="space-y-1">
              <div className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-950 sm:text-3xl dark:text-slate-50">
                {metric.value}
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
