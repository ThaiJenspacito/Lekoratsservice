'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, CreditCard } from 'lucide-react';
import { getContentLocale, getIntlLocale } from '@/lib/i18n/config';
import {
  buildBookingHref,
  calculateEditorialEstimate,
  clampWordCount,
} from '@/lib/pricing';
import type { ManuscriptLanguage, ServiceTierId } from '@/lib/i18n/types';
import { useApp } from './Providers';

const TIERS: ServiceTierId[] = ['basic', 'standard', 'premium'];
const WORD_PRESETS = [5000, 15000, 35000, 60000, 90000];

export function WordCountCalculator() {
  const { locale, t, prefillInquiry, openStripeCheckout } = useApp();
  const [wordCount, setWordCount] = useState<number>(20000);
  const [tier, setTier] = useState<ServiceTierId>('standard');
  const [manuscriptLang, setManuscriptLang] = useState<ManuscriptLanguage>('en');
  const [express, setExpress] = useState<boolean>(false);
  const [includeCover, setIncludeCover] = useState<boolean>(false);
  const [includeMentoring, setIncludeMentoring] = useState<boolean>(false);
  const [transferred, setTransferred] = useState<boolean>(false);

  const estimate = useMemo(
    () =>
      calculateEditorialEstimate({
        wordCount,
        tier,
        language: manuscriptLang,
        express,
        includeCover,
        includeMentoring,
      }),
    [wordCount, tier, manuscriptLang, express, includeCover, includeMentoring]
  );

  const bookingHref = useMemo(
    () =>
      buildBookingHref(
        {
          wordCount,
          tier,
          language: manuscriptLang,
          express,
          includeCover,
          includeMentoring,
        },
        estimate
      ),
    [wordCount, tier, manuscriptLang, express, includeCover, includeMentoring, estimate]
  );

  function handleWordInputChange(raw: string) {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    setWordCount(Math.max(0, Math.min(200000, Math.round(parsed))));
    setTransferred(false);
  }

  function handleBookNowClick() {
    const safeWords = clampWordCount(wordCount);
    const tierName = t.services.tiers[tier].name;
    const isDe = getContentLocale(locale) === 'de';
    const summaryNote = isDe
      ? `Kalkulator-Auswahl: ${tierName}, ca. ${safeWords.toLocaleString('de-DE')} Wörter (${estimate.normPages} Normseiten), ${manuscriptLang.toUpperCase()}${express ? ', Express-Bearbeitung' : ''}${includeCover ? ', inkl. Buchcover-Erstellung (Print & E-Book Kombi)' : ''}${includeMentoring ? ', inkl. Extra Persönliche 1:1-Betreuung' : ''}, Richtwert €${estimate.minPriceEur}–€${estimate.maxPriceEur}.`
      : `Calculator selection: ${tierName}, approx. ${safeWords.toLocaleString('en-US')} words (${estimate.normPages} standard pages), ${manuscriptLang.toUpperCase()}${express ? ', Express turnaround' : ''}${includeCover ? ', incl. Book Cover Design (Print & E-Book bundle)' : ''}${includeMentoring ? ', incl. Personal 1:1 Accompaniment Extra' : ''}, estimate €${estimate.minPriceEur}–€${estimate.maxPriceEur}.`;

    prefillInquiry({
      tier,
      wordCount: safeWords,
      language: manuscriptLang,
      note: summaryNote,
    });
    setTransferred(true);
  }

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(getIntlLocale(locale)),
    [locale]
  );

  return (
    <section id="calculator" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
            {t.calculator.kicker}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
            {t.calculator.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {t.calculator.subtitle}
          </p>
        </div>

        <div className="glass-surface mt-8 grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-7 lg:col-span-7">
            {/* Word Count Slider + Input */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor="word-count-input"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {t.calculator.wordCountLabel}
                </label>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {t.calculator.normPagesLabel}{' '}
                  <strong className="font-mono text-slate-800 dark:text-slate-200">
                    {numberFormatter.format(estimate.normPages)}
                  </strong>{' '}
                  {t.catalog.pagesUnit}
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  id="word-count-slider"
                  aria-label={t.calculator.wordCountLabel}
                  type="range"
                  min={500}
                  max={120000}
                  step={500}
                  value={Math.min(120000, Math.max(500, wordCount))}
                  onChange={(e) => {
                    setWordCount(Number(e.target.value));
                    setTransferred(false);
                  }}
                  className="h-2 w-full cursor-pointer accent-[#1B3B5A] dark:accent-sky-400"
                />

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    id="word-count-input"
                    type="number"
                    min={500}
                    max={200000}
                    step={500}
                    value={wordCount}
                    onChange={(e) => handleWordInputChange(e.target.value)}
                    onBlur={() => setWordCount(clampWordCount(wordCount))}
                    className="min-h-[44px] w-28 rounded-lg border border-slate-300 bg-white/90 px-3 text-right font-mono text-sm font-semibold tabular-nums text-slate-950 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t.calculator.wordsUnit}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {WORD_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setWordCount(preset);
                      setTransferred(false);
                    }}
                    className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono text-xs tabular-nums transition-colors ${
                      wordCount === preset
                        ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {numberFormatter.format(preset)}
                  </button>
                ))}
              </div>
            </div>

            {/* Service Tier Toggle (Proofreading / Copy Editing / Developmental Editing) */}
            <div>
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.calculator.tierLabel}
              </span>
              <div
                role="radiogroup"
                aria-label={t.calculator.tierLabel}
                className="mt-2.5 grid gap-2 sm:grid-cols-3"
              >
                {TIERS.map((tierId) => {
                  const selected = tier === tierId;
                  return (
                    <button
                      key={tierId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setTier(tierId);
                        setTransferred(false);
                      }}
                      className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                          : 'border-slate-200 bg-white/75 text-slate-800 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-white/30'
                      }`}
                    >
                      <span className="block leading-snug">
                        {t.services.tiers[tierId].name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language & Express Row */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-language"
                  className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {t.calculator.languageLabel}
                </label>
                <select
                  id="calc-language"
                  value={manuscriptLang}
                  onChange={(e) => {
                    setManuscriptLang(e.target.value as ManuscriptLanguage);
                    setTransferred(false);
                  }}
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white/90 px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
                >
                  <option value="de">{t.calculator.languages.de}</option>
                  <option value="en">{t.calculator.languages.en}</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/70 px-3.5 py-2.5 dark:border-white/15 dark:bg-slate-950/60">
                  <div>
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {t.calculator.expressLabel}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      {t.calculator.expressHint}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={express}
                    onChange={(e) => {
                      setExpress(e.target.checked);
                      setTransferred(false);
                    }}
                    className="h-5 w-5 accent-[#1B3B5A] dark:accent-sky-400"
                  />
                </label>
              </div>
            </div>

            {/* Optional Add-Ons: Book Cover Design + Personal 1:1 Mentoring */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/70 px-3.5 py-2.5 dark:border-white/15 dark:bg-slate-950/60">
                <div>
                  <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {t.calculator.coverAddonLabel}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {t.calculator.coverAddonHint}
                  </span>
                </div>
                <input
                  type="checkbox"
                  data-testid="calculator-cover-toggle"
                  checked={includeCover}
                  onChange={(e) => {
                    setIncludeCover(e.target.checked);
                    setTransferred(false);
                  }}
                  className="h-5 w-5 shrink-0 accent-[#1B3B5A] dark:accent-sky-400"
                />
              </label>

              <label className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/70 px-3.5 py-2.5 dark:border-white/15 dark:bg-slate-950/60">
                <div>
                  <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {t.calculator.mentoringAddonLabel}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {t.calculator.mentoringAddonHint}
                  </span>
                </div>
                <input
                  type="checkbox"
                  data-testid="calculator-mentoring-toggle"
                  checked={includeMentoring}
                  onChange={(e) => {
                    setIncludeMentoring(e.target.checked);
                    setTransferred(false);
                  }}
                  className="h-5 w-5 shrink-0 accent-[#1B3B5A] dark:accent-sky-400"
                />
              </label>
            </div>
          </div>

          {/* Live Output Estimate Panel */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/90 p-6 lg:col-span-5 dark:border-white/10 dark:bg-slate-950/75">
            <div>
              <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                {t.calculator.estimateHeading}
              </p>

              <div className="mt-5">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t.calculator.priceRangeLabel}
                </span>
                <div
                  data-testid="calculator-price-output"
                  className="mt-1 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-950 sm:text-4xl dark:text-slate-50"
                >
                  €{numberFormatter.format(estimate.minPriceEur)} – €
                  {numberFormatter.format(estimate.maxPriceEur)}
                </div>
              </div>

              {estimate.discountPercent > 0 && (
                <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {t.calculator.volumeDiscountApplied.replace(
                    '{percent}',
                    String(estimate.discountPercent)
                  )}
                </p>
              )}

              {estimate.coverAddonEur > 0 && (
                <p className="mt-1.5 text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                  {t.calculator.coverAddonApplied}
                </p>
              )}

              {estimate.mentoringAddonEur > 0 && (
                <p className="mt-1.5 text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                  {t.calculator.mentoringAddonApplied}
                </p>
              )}

              <div className="mt-6 space-y-3.5 border-t border-slate-200/80 pt-5 dark:border-white/10">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t.calculator.deliveryTimeLabel}
                  </span>
                  <span
                    data-testid="calculator-days-output"
                    className="font-mono text-sm font-semibold tabular-nums whitespace-nowrap text-slate-900 sm:text-base dark:text-slate-100"
                  >
                    {estimate.minDays}–{estimate.maxDays} {t.calculator.daysUnit}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t.calculator.tierLabel}
                  </span>
                  <span className="text-sm font-semibold text-right text-slate-900 dark:text-slate-100">
                    {t.services.tiers[tier].name}
                  </span>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.calculator.disclaimer}
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                data-testid="calculator-pay-stripe-btn"
                onClick={() =>
                  openStripeCheckout({
                    kind: 'editorial',
                    serviceTier: tier,
                    wordCount: clampWordCount(wordCount),
                    language: manuscriptLang,
                    express,
                    includeCover,
                    includeMentoring,
                    locale,
                    returnPath: '/',
                  })
                }
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>{t.stripe.bookAndPayCta}</span>
              </button>

              <Link
                href={bookingHref}
                onClick={handleBookNowClick}
                data-testid="calculator-book-now"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-5 py-2.5 text-center text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {transferred ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t.calculator.transferredFeedback}</span>
                  </>
                ) : (
                  <>
                    <span>{t.calculator.transferCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
