'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, ArrowUpRight } from 'lucide-react';
import type { Book } from '@/lib/books';
import { formatEuro, getMinBookPrice } from '@/lib/catalog';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

interface BookTiltCardProps {
  book: Book;
  onOpenSample: (book: Book) => void;
}

export function BookTiltCard({ book, onOpenSample }: BookTiltCardProps) {
  const { locale, t } = useApp();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, glareX: 50, glareY: 50, active: false });
  const [imgError, setImgError] = useState(false);

  const minPrice = getMinBookPrice(book);
  const title = pickLocalized(book.title, locale);
  const categoryLabel = t.categories[book.category].label;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      glareX: Math.round(px * 100),
      glareY: Math.round(py * 100),
      active: true,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, glareX: 50, glareY: 50, active: false });
  }

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white/80 p-5 backdrop-blur-md transition-shadow duration-200 hover:shadow-lg dark:border-white/10 dark:bg-slate-900/70">
      <div>
        {/* 3D Tilt Book Cover Stage */}
        <Link
          href={`/books/${book.slug}`}
          className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B5A]"
          aria-label={`${title} — ${t.catalog.viewDetails}`}
        >
          <div
            className="book-scene relative flex aspect-[4/4.4] items-center justify-center rounded-xl bg-slate-100/90 p-5 dark:bg-slate-950/60"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div
              className="tilt-card relative aspect-[3/4] w-[68%] overflow-hidden rounded-r-[5px] rounded-l-[2px] shadow-xl transition-transform duration-200 ease-out"
              style={{
                transform: tilt.active
                  ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
                  : 'rotateX(0deg) rotateY(-8deg)',
                backgroundColor: book.spineColor,
              }}
            >
              {book.coverImage && !imgError ? (
                <>
                  <Image
                    src={book.coverImage}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 60vw, 240px"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/35" />
                  <div className="absolute inset-0 flex flex-col justify-between p-3.5 text-white">
                    <span className="text-[10px] font-medium text-white/85">
                      {t.meta.siteName}
                    </span>
                    <div>
                      <p className="font-serif text-sm font-semibold leading-snug text-white">
                        {title}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div
                  className="flex h-full w-full flex-col justify-between border border-white/15 p-4"
                  style={{
                    backgroundColor: book.spineColor,
                    color: book.spineTextColor,
                  }}
                >
                  <span className="text-[10px] opacity-80">{t.meta.siteName}</span>
                  <div className="my-auto border-y border-white/25 py-3">
                    <span className="block text-[9px] opacity-75">{categoryLabel}</span>
                    <span className="mt-1 block font-serif text-sm font-semibold leading-snug">
                      {title}
                    </span>
                  </div>
                  <span className="font-mono text-[9px] opacity-70">{book.year}</span>
                </div>
              )}

              {/* Spine crease + dynamic hover sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/35 via-white/10 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                style={{
                  opacity: tilt.active ? 1 : 0,
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.26), transparent 60%)`,
                }}
              />
            </div>
          </div>
        </Link>

        {/* Clean Unboxed Metadata */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-medium text-[#1B3B5A] dark:text-sky-300">
            {categoryLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{book.year}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {book.pages} {t.catalog.pagesUnit}
          </span>
        </div>

        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
          <Link
            href={`/books/${book.slug}`}
            className="hover:text-[#1B3B5A] transition-colors dark:hover:text-sky-300"
          >
            {title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {pickLocalized(book.shortHook, locale)}
        </p>
      </div>

      {/* Baseline-Aligned Price & Actions */}
      <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-white/10">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {t.catalog.fromPrice}{' '}
            <span className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatEuro(minPrice, locale)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenSample(book)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300/90 px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#1B3B5A] dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalog.quickSample}</span>
            </button>
            <Link
              href={`/books/${book.slug}`}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#1B3B5A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap shrink-0"
            >
              <span>{t.catalog.viewDetails}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
