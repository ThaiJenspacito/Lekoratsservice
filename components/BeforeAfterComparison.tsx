'use client';

import React, { useState } from 'react';
import { BEFORE_AFTER_SAMPLES } from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

type ComparisonMode = 'split' | 'redline' | 'polished';

export function BeforeAfterComparison() {
  const { locale, t } = useApp();
  const [activeSampleId, setActiveSampleId] = useState(BEFORE_AFTER_SAMPLES[0].id);
  const [mode, setMode] = useState<ComparisonMode>('split');

  const sample =
    BEFORE_AFTER_SAMPLES.find((s) => s.id === activeSampleId) ??
    BEFORE_AFTER_SAMPLES[0];

  return (
    <section className="border-t border-slate-200/80 bg-slate-100/60 py-16 sm:py-24 dark:border-white/10 dark:bg-slate-900/35">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
            {t.comparison.kicker}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
            {t.comparison.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {t.comparison.subtitle}
          </p>
        </div>

        {/* Genre & View Mode Controls */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label={t.comparison.title}
            className="flex flex-wrap items-center gap-1.5"
          >
            {BEFORE_AFTER_SAMPLES.map((item) => {
              const selected = item.id === sample.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveSampleId(item.id)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'border border-slate-200 bg-white/80 text-slate-700 hover:text-slate-950 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {pickLocalized(item.genreLabel, locale)}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Comparison view mode"
            className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-slate-200/90 bg-white/80 p-1 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/80"
          >
            {(['split', 'redline', 'polished'] as ComparisonMode[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mode === m
                    ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {t.comparison.modes[m]}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Comparison Canvas */}
        <div className="glass-surface mt-5 rounded-2xl p-6 sm:p-8">
          {mode === 'split' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-5 dark:border-white/10 dark:bg-slate-950/60">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.comparison.beforeLabel}
                </p>
                <p className="mt-3 font-serif text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
                  {pickLocalized(sample.before, locale)}
                </p>
              </div>
              <div className="rounded-xl border border-[#1B3B5A]/25 bg-white p-5 dark:border-sky-400/25 dark:bg-slate-900/90">
                <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                  {t.comparison.afterLabel}
                </p>
                <p className="mt-3 font-serif text-base leading-relaxed text-slate-950 sm:text-lg dark:text-slate-50">
                  {pickLocalized(sample.after, locale)}
                </p>
              </div>
            </div>
          )}

          {mode === 'redline' && (
            <div className="rounded-xl border border-slate-200/80 bg-white/95 p-6 dark:border-white/10 dark:bg-slate-950/80">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.comparison.modes.redline}
              </p>
              <p className="mt-4 font-serif text-base leading-[1.9] text-slate-900 sm:text-lg dark:text-slate-100">
                {pickLocalized(sample.redlineSegments, locale).map((seg, idx) => {
                  if (seg.type === 'removed') {
                    return (
                      <del
                        key={idx}
                        className="rounded bg-rose-100/90 px-1 text-rose-900 line-through decoration-rose-700/80 dark:bg-rose-950/70 dark:text-rose-200"
                      >
                        {seg.text}
                      </del>
                    );
                  }
                  if (seg.type === 'added') {
                    return (
                      <ins
                        key={idx}
                        className="rounded bg-emerald-100/90 px-1 text-emerald-950 no-underline dark:bg-emerald-950/70 dark:text-emerald-200"
                      >
                        {seg.text}
                      </ins>
                    );
                  }
                  return <span key={idx}>{seg.text}</span>;
                })}
              </p>
            </div>
          )}

          {mode === 'polished' && (
            <div className="rounded-xl border border-[#1B3B5A]/25 bg-white p-6 dark:border-sky-400/25 dark:bg-slate-950/80">
              <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                {t.comparison.afterLabel}
              </p>
              <p className="mt-4 font-serif text-lg leading-relaxed text-slate-950 sm:text-xl dark:text-slate-50">
                {pickLocalized(sample.after, locale)}
              </p>
            </div>
          )}

          {/* Editorial Margin Rationale */}
          <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.comparison.notesHeading}
            </h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {pickLocalized(sample.notes, locale).map((note, idx) => (
                <li
                  key={idx}
                  className="text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                >
                  <span className="mr-1.5 font-mono text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                    0{idx + 1}.
                  </span>
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
