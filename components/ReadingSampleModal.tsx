'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, X, ArrowRight } from 'lucide-react';
import type { Book } from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

interface ReadingSampleModalProps {
  book: Book | null;
  onClose: () => void;
  showDetailLink?: boolean;
}

export function ReadingSampleModal({
  book,
  onClose,
  showDetailLink = true,
}: ReadingSampleModalProps) {
  const { locale, t } = useApp();
  const [fontScale, setFontScale] = useState<'base' | 'lg' | 'xl'>('lg');

  useEffect(() => {
    if (!book) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [book, onClose]);

  if (!book) return null;

  const fontSizeClass =
    fontScale === 'base'
      ? 'text-[15px] leading-relaxed'
      : fontScale === 'lg'
        ? 'text-base sm:text-[17px] leading-[1.85]'
        : 'text-lg sm:text-xl leading-[1.9]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-sample-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-surface relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-950/95">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
          <div>
            <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
              {t.sampleModal.eyebrow}
            </p>
            <h2
              id="reading-sample-title"
              className="mt-1 font-serif text-xl font-semibold text-slate-900 dark:text-slate-100"
            >
              {pickLocalized(book.title, locale)}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setFontScale((prev) => (prev === 'xl' ? 'lg' : 'base'))
              }
              aria-label={t.sampleModal.fontSizeSmaller}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                setFontScale((prev) => (prev === 'base' ? 'lg' : 'xl'))
              }
              aria-label={t.sampleModal.fontSizeLarger}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.sampleModal.close}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Reading Pane */}
        <div className="overflow-y-auto px-6 py-7 sm:px-10 sm:py-9">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {pickLocalized(book.sampleChapterTitle, locale)}
          </p>
          <div
            className={`mt-5 space-y-5 font-serif text-slate-800 dark:text-slate-200 ${fontSizeClass}`}
          >
            {pickLocalized(book.sampleParagraphs, locale).map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-6 py-4 dark:border-white/10">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {book.publisher} · {book.year}
          </span>
          <div className="flex items-center gap-3">
            {showDetailLink && (
              <Link
                href={`/books/${book.slug}`}
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
              >
                <span>{t.sampleModal.orderNow}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
