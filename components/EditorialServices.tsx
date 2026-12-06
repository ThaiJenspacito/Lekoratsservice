'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Check,
  CreditCard,
  ExternalLink,
  ArrowRight,
  Palette,
  Users,
  GraduationCap,
  Mic,
  Headphones,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { EXTERNAL_LINKS } from '@/lib/books';
import { getContentLocale } from '@/lib/i18n/config';
import {
  AUDIOBOOK_PACKAGES,
  COURSE_PACKAGES,
  COVER_PACKAGES,
  PERSONAL_MENTORING_ADDON_EUR,
  PRICING_TIERS,
} from '@/lib/pricing';
import type {
  AudiobookPackageId,
  CourseFormatId,
  CoverPackageId,
  ServiceTierId,
} from '@/lib/i18n/types';
import { PlatformSkillsSection } from './PlatformSkillsSection';
import { useApp } from './Providers';

const TIER_IDS: ServiceTierId[] = ['basic', 'standard', 'premium'];
const COVER_SCOPE_IDS: CoverPackageId[] = ['ebook', 'printBundle', 'fullEdition'];
const COURSE_FORMAT_IDS: CourseFormatId[] = ['selfEdit', 'proCourse', 'mentoredCohort'];
const AUDIOBOOK_SCOPE_IDS: AudiobookPackageId[] = ['sample', 'novella', 'fullBook'];
type VoiceSampleKey = 'fiction' | 'nonfiction' | 'children';
const VOICE_SAMPLE_KEYS: VoiceSampleKey[] = ['fiction', 'nonfiction', 'children'];
const WAVEFORM_BARS = [28, 52, 74, 44, 88, 66, 38, 82, 95, 58, 42, 76, 64, 48, 84, 54, 34, 70, 60, 40];

const COVER_SHOWCASE_SAMPLES = [
  {
    src: '/images/cover_elbmundung.jpg',
    titleDe: 'Die Stille der Elbmündung',
    titleEn: 'The Silence of the Elbe Estuary',
    genreDe: 'Belletristik',
    genreEn: 'Literary Fiction',
  },
  {
    src: '/images/cover_malbuch_kinder.jpg',
    titleDe: 'Waldspuren & Zahlenzauber',
    titleEn: 'Forest Tracks & Number Magic',
    genreDe: 'Malbuch für Kinder',
    genreEn: 'Children’s Coloring',
  },
  {
    src: '/images/cover_comic_erwachsene.jpg',
    titleDe: 'Letzte Linie: Quai Vier',
    titleEn: 'Last Line: Pier Four',
    genreDe: 'Comic für Erwachsene',
    genreEn: 'Adult Comic',
  },
];

export function EditorialServices() {
  const { locale, t, prefillInquiry, openStripeCheckout } = useApp();
  const contentLocale = getContentLocale(locale);
  const [selectedCoverScope, setSelectedCoverScope] =
    useState<CoverPackageId>('printBundle');
  const [selectedCourseFormat, setSelectedCourseFormat] =
    useState<CourseFormatId>('proCourse');
  const [selectedAudiobookScope, setSelectedAudiobookScope] =
    useState<AudiobookPackageId>('novella');
  const [activeVoiceKey, setActiveVoiceKey] = useState<VoiceSampleKey>('fiction');
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);

  function handleSelectPackage(tier: ServiceTierId) {
    prefillInquiry({ tier, language: contentLocale });
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleRequestMentoringExtra() {
    const note =
      contentLocale === 'de'
        ? `Anfrage Lektorat inkl. Extra „Persönliche 1:1-Betreuung“ (+€${PERSONAL_MENTORING_ADDON_EUR} pauschal: Kick-off-Gespräch, Zwischenbesprechung, Abschluss-Call und direkte Rückfragen).`
        : `Editing inquiry incl. Personal 1:1 Accompaniment Extra (+€${PERSONAL_MENTORING_ADDON_EUR} flat: kick-off call, mid-project check-in, closing review call, and direct messaging).`;

    prefillInquiry({
      tier: 'standard',
      language: contentLocale,
      note,
    });
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleRequestCoverDesign() {
    const scopeConfig = COVER_PACKAGES[selectedCoverScope];
    const scopeCopy = t.services.coverDesign.scopes[selectedCoverScope];
    const note =
      contentLocale === 'de'
        ? `Anfrage Buchcover-Erstellung: ${scopeCopy.label} (Festpreis €${scopeConfig.priceEur}, ca. ${scopeConfig.deliveryDays} Werktage) — ${scopeCopy.summary}.`
        : `Book Cover Design inquiry: ${scopeCopy.label} (fixed fee €${scopeConfig.priceEur}, approx. ${scopeConfig.deliveryDays} business days) — ${scopeCopy.summary}.`;

    prefillInquiry({
      tier: 'cover',
      language: contentLocale,
      note,
    });
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleRequestCourse() {
    const courseConfig = COURSE_PACKAGES[selectedCourseFormat];
    const courseCopy = t.services.courses.formats[selectedCourseFormat];
    const note =
      contentLocale === 'de'
        ? `Anfrage Lehrgang zum Lektorat: ${courseCopy.label} (€${courseConfig.priceEur}, ${courseConfig.weeks} ${t.services.courses.durationUnit}) — ${courseCopy.summary}.`
        : `Editing Course inquiry: ${courseCopy.label} (€${courseConfig.priceEur}, ${courseConfig.weeks} ${t.services.courses.durationUnit}) — ${courseCopy.summary}.`;

    prefillInquiry({
      tier: 'course',
      language: contentLocale,
      note,
    });
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleRequestAudiobook() {
    const audioConfig = AUDIOBOOK_PACKAGES[selectedAudiobookScope];
    const audioCopy = t.services.audiobooks.scopes[selectedAudiobookScope];
    const note =
      contentLocale === 'de'
        ? `Anfrage Audiobook-Produktion (100 % echte Stimme): ${audioCopy.label} (€${audioConfig.priceEur}, ${audioCopy.runtime}) — ${audioCopy.summary}.`
        : `Audiobook Production inquiry (100% real human voice): ${audioCopy.label} (€${audioConfig.priceEur}, ${audioCopy.runtime}) — ${audioCopy.summary}.`;

    prefillInquiry({
      tier: 'audiobook',
      language: contentLocale,
      note,
    });
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  const activeCoverConfig = COVER_PACKAGES[selectedCoverScope];
  const activeCoverScopeCopy = t.services.coverDesign.scopes[selectedCoverScope];
  const activeCourseConfig = COURSE_PACKAGES[selectedCourseFormat];
  const activeCourseFormatCopy = t.services.courses.formats[selectedCourseFormat];
  const activeAudiobookConfig = AUDIOBOOK_PACKAGES[selectedAudiobookScope];
  const activeAudiobookScopeCopy = t.services.audiobooks.scopes[selectedAudiobookScope];
  const activeVoiceSample = t.services.audiobooks.sampleVoices[activeVoiceKey];

  return (
    <section
      id="services"
      className="border-t border-slate-200/80 bg-slate-100/60 py-16 sm:py-24 dark:border-white/10 dark:bg-slate-900/35"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
            {t.services.kicker}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
            {t.services.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {t.services.subtitle}
          </p>
        </div>

        {/* 3 Word-Count Editorial Tiers */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {TIER_IDS.map((tierId) => {
            const copy = t.services.tiers[tierId];
            const pricing = PRICING_TIERS[tierId];
            const isRecommended = tierId === 'standard';

            return (
              <article
                key={tierId}
                className={`glass-surface relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 ${
                  isRecommended
                    ? 'ring-2 ring-[#1B3B5A] dark:ring-sky-400/70'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-medium">
                      {copy.index}.
                    </span>
                    <span className="font-medium text-[#1B3B5A] dark:text-sky-300">
                      {isRecommended
                        ? `${t.services.recommendedLabel} · ${copy.delivery}`
                        : `${t.services.deliveryLabel}: ${copy.delivery}`}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                    {copy.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {copy.tagline}
                  </p>

                  <div className="mt-5 flex items-baseline gap-2 border-y border-slate-200/80 py-4 dark:border-white/10">
                    <span className="font-mono text-3xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                      €{pricing.ratePer1000WordsEur}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {t.services.perThousandWords}
                    </span>
                  </div>

                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    {copy.idealFor}
                  </p>

                  <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {copy.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-2.5 pt-4">
                  <button
                    type="button"
                    onClick={() => handleSelectPackage(tierId)}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] whitespace-nowrap ${
                      isRecommended
                        ? 'bg-[#1B3B5A] text-white hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white'
                        : 'border border-slate-300 bg-white/80 text-slate-900 hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{t.services.selectPackageCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {/* TODO: Replace with live Fiverr gig URL in lib/books.ts */}
                  <a
                    href={EXTERNAL_LINKS.fiverrGigs[tierId]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white whitespace-nowrap"
                  >
                    <span>{t.services.fiverrCta}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Optional Extra: Personal 1:1 Editorial Accompaniment */}
        <aside
          id="personal-mentoring"
          data-testid="personal-mentoring-extra"
          className="glass-surface mt-6 rounded-2xl border border-[#1B3B5A]/30 p-6 sm:p-7 dark:border-sky-400/35"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1B3B5A] dark:text-sky-300">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.services.personalMentoring.eyebrow}</span>
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {t.services.personalMentoring.priceLabel}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-xl font-semibold text-slate-950 sm:text-2xl dark:text-slate-50">
                {t.services.personalMentoring.name}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.services.personalMentoring.description}
              </p>

              <ul className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-3 dark:text-slate-200">
                {t.services.personalMentoring.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex min-w-0 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                data-testid="request-mentoring-extra-btn"
                onClick={handleRequestMentoringExtra}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#1B3B5A] bg-white/90 px-4 py-2.5 text-center text-sm font-semibold leading-snug text-[#1B3B5A] transition-colors hover:bg-[#1B3B5A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] lg:w-auto dark:border-sky-300/60 dark:bg-slate-950/70 dark:text-sky-200 dark:hover:bg-sky-300 dark:hover:text-slate-950"
              >
                <span>{t.services.personalMentoring.cta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        {/* 04. Book Cover Design Offering */}
        <article
          id="cover-design"
          data-testid="book-cover-service-card"
          className="glass-surface mt-8 grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
        >
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1B3B5A] dark:text-sky-300">
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t.services.coverDesign.index}. {t.services.coverDesign.eyebrow}
                </span>
              </span>
              <span className="font-medium text-[#1B3B5A] dark:text-sky-300">
                {t.services.deliveryLabel}: {t.services.coverDesign.delivery}
              </span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
              {t.services.coverDesign.name}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.services.coverDesign.tagline}
            </p>

            {/* Selectable Cover Scope Selector */}
            <div className="mt-5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.services.coverDesign.selectScopeLabel}
              </span>
              <div
                role="radiogroup"
                aria-label={t.services.coverDesign.selectScopeLabel}
                className="mt-2 grid gap-2 sm:grid-cols-3"
              >
                {COVER_SCOPE_IDS.map((scopeId) => {
                  const selected = selectedCoverScope === scopeId;
                  const cfg = COVER_PACKAGES[scopeId];
                  const scopeLabel = t.services.coverDesign.scopes[scopeId].label;
                  return (
                    <button
                      key={scopeId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedCoverScope(scopeId)}
                      className={`flex min-h-[48px] flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                          : 'border-slate-200 bg-white/80 text-slate-800 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-white/30'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-snug">
                        {scopeLabel}
                      </span>
                      <span
                        className={`mt-1 font-mono text-xs tabular-nums ${
                          selected
                            ? 'text-white/90 dark:text-slate-800'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        €{cfg.priceEur}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Scope Price & Description */}
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-y border-slate-200/80 py-4 dark:border-white/10">
              <div className="flex items-baseline gap-2.5">
                <span
                  data-testid="cover-design-price"
                  className="font-mono text-3xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
                >
                  €{activeCoverConfig.priceEur}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {t.services.coverDesign.fixedPriceNote}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                ~{activeCoverConfig.deliveryDays} {t.calculator.daysUnit}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeCoverScopeCopy.summary}
            </p>

            <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {t.services.coverDesign.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="pay-cover-stripe-btn"
                onClick={() =>
                  openStripeCheckout({
                    kind: 'cover',
                    coverScope: selectedCoverScope,
                    locale,
                    returnPath: '/',
                  })
                }
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>{t.stripe.bookAndPayCta}</span>
              </button>

              <button
                type="button"
                data-testid="request-cover-design-btn"
                onClick={handleRequestCoverDesign}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-4 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{t.services.coverDesign.requestCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {/* TODO: Replace with live Fiverr Book Cover gig URL in lib/books.ts */}
              <a
                href={EXTERNAL_LINKS.fiverrGigs.cover}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{t.services.coverDesign.fiverrCta}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#1B3B5A] dark:text-sky-300">
              {t.services.coverDesign.bundleHint}
            </p>
          </div>

          {/* Right Curated Cover Jacket Showcase */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-5 dark:border-white/10 dark:bg-slate-950/70">
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {COVER_SHOWCASE_SAMPLES.map((sample, idx) => (
                  <div
                    key={sample.src}
                    className={`flex flex-col ${idx === 1 ? '-translate-y-2' : ''}`}
                  >
                    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-r-md rounded-l-[2px] border border-slate-900/10 shadow-md dark:border-white/15">
                      <Image
                        src={sample.src}
                        alt={contentLocale === 'de' ? sample.titleDe : sample.titleEn}
                        fill
                        sizes="(max-width: 1024px) 28vw, 150px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/35 via-white/15 to-transparent"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <span className="absolute right-2 bottom-2 left-2 line-clamp-2 font-serif text-[10px] font-semibold leading-tight text-white sm:text-[11px]">
                        {contentLocale === 'de' ? sample.titleDe : sample.titleEn}
                      </span>
                    </div>
                    <span className="mt-2 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {contentLocale === 'de' ? sample.genreDe : sample.genreEn}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-slate-200/80 pt-3 text-xs leading-relaxed text-slate-500 dark:border-white/10 dark:text-slate-400">
                {t.services.coverDesign.showcaseCaption}
              </p>
            </div>
          </div>
        </article>

        {/* 05. Editing Courses Offering */}
        <article
          id="courses"
          data-testid="editing-courses-card"
          className="glass-surface mt-8 grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12 lg:items-start"
        >
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1B3B5A] dark:text-sky-300">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t.services.courses.index}. {t.services.courses.eyebrow}
                </span>
              </span>
              <span className="font-mono font-medium text-[#1B3B5A] tabular-nums dark:text-sky-300">
                {activeCourseConfig.weeks} {t.services.courses.durationUnit}
              </span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
              {t.services.courses.name}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.services.courses.tagline}
            </p>

            {/* Selectable Course Format Selector */}
            <div className="mt-5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.services.courses.selectFormatLabel}
              </span>
              <div
                role="radiogroup"
                aria-label={t.services.courses.selectFormatLabel}
                className="mt-2 grid gap-2 sm:grid-cols-3"
              >
                {COURSE_FORMAT_IDS.map((formatId) => {
                  const selected = selectedCourseFormat === formatId;
                  const cfg = COURSE_PACKAGES[formatId];
                  const fmtLabel = t.services.courses.formats[formatId].label;
                  return (
                    <button
                      key={formatId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedCourseFormat(formatId)}
                      className={`flex min-h-[52px] flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                          : 'border-slate-200 bg-white/80 text-slate-800 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-white/30'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-snug">
                        {fmtLabel}
                      </span>
                      <span
                        className={`mt-1 font-mono text-xs tabular-nums ${
                          selected
                            ? 'text-white/90 dark:text-slate-800'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        €{cfg.priceEur} · {cfg.weeks} {t.services.courses.durationUnit}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Course Price & Format Detail */}
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-y border-slate-200/80 py-4 dark:border-white/10">
              <div className="flex items-baseline gap-2.5">
                <span
                  data-testid="course-price-output"
                  className="font-mono text-3xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
                >
                  €{activeCourseConfig.priceEur}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {t.services.courses.fixedPriceNote}
                </span>
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {activeCourseFormatCopy.formatDetail}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeCourseFormatCopy.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="pay-course-stripe-btn"
                onClick={() =>
                  openStripeCheckout({
                    kind: 'course',
                    courseFormat: selectedCourseFormat,
                    locale,
                    returnPath: '/',
                  })
                }
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>{t.stripe.bookAndPayCta}</span>
              </button>

              <button
                type="button"
                data-testid="request-course-btn"
                onClick={handleRequestCourse}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-4 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{t.services.courses.requestCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.services.courses.certificateNote}
              </span>
            </div>
          </div>

          {/* Right Curriculum Highlights */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-5 sm:p-6 dark:border-white/10 dark:bg-slate-950/70">
              <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                {t.services.courses.curriculumHeading}
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {t.services.courses.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        {/* 06. Audiobooks with Professional Real Human Voice */}
        <article
          id="audiobooks"
          data-testid="audiobook-service-card"
          className="glass-surface mt-8 grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12 lg:items-start"
        >
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1B3B5A] dark:text-sky-300">
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t.services.audiobooks.index}. {t.services.audiobooks.eyebrow}
                </span>
              </span>
              <span className="font-medium text-[#1B3B5A] dark:text-sky-300">
                {t.services.deliveryLabel}: {t.services.audiobooks.delivery}
              </span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
              {t.services.audiobooks.name}
            </h3>

            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.services.audiobooks.realVoiceBadge}</span>
            </p>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.services.audiobooks.tagline}
            </p>

            {/* Selectable Audiobook Production Scope */}
            <div className="mt-5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.services.audiobooks.selectScopeLabel}
              </span>
              <div
                role="radiogroup"
                aria-label={t.services.audiobooks.selectScopeLabel}
                className="mt-2 grid gap-2 sm:grid-cols-3"
              >
                {AUDIOBOOK_SCOPE_IDS.map((scopeId) => {
                  const selected = selectedAudiobookScope === scopeId;
                  const cfg = AUDIOBOOK_PACKAGES[scopeId];
                  const scopeInfo = t.services.audiobooks.scopes[scopeId];
                  return (
                    <button
                      key={scopeId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedAudiobookScope(scopeId)}
                      className={`flex min-h-[54px] flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                          : 'border-slate-200 bg-white/80 text-slate-800 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-white/30'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-snug">
                        {scopeInfo.label}
                      </span>
                      <span
                        className={`mt-1 font-mono text-xs tabular-nums ${
                          selected
                            ? 'text-white/90 dark:text-slate-800'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        €{cfg.priceEur} · {scopeInfo.runtime}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Audiobook Fee & Turnaround */}
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-y border-slate-200/80 py-4 dark:border-white/10">
              <div className="flex items-baseline gap-2.5">
                <span
                  data-testid="audiobook-price-output"
                  className="font-mono text-3xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
                >
                  €{activeAudiobookConfig.priceEur}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {t.services.audiobooks.fixedPriceNote}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                ~{activeAudiobookConfig.deliveryDays} {t.calculator.daysUnit}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeAudiobookScopeCopy.summary}
            </p>

            <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {t.services.audiobooks.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="pay-audiobook-stripe-btn"
                onClick={() =>
                  openStripeCheckout({
                    kind: 'audiobook',
                    audiobookScope: selectedAudiobookScope,
                    locale,
                    returnPath: '/',
                  })
                }
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>{t.stripe.bookAndPayCta}</span>
              </button>

              <button
                type="button"
                data-testid="request-audiobook-btn"
                onClick={handleRequestAudiobook}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-4 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{t.services.audiobooks.requestCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {/* TODO: Replace with live Fiverr Audiobook gig URL in lib/books.ts */}
              <a
                href={EXTERNAL_LINKS.fiverrGigs.audiobook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{t.services.audiobooks.fiverrCta}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#1B3B5A] dark:text-sky-300">
              {t.services.audiobooks.studioGuarantee}
            </p>
          </div>

          {/* Right Column: Studio Real-Voice Sample Profiles & Acoustic Specs */}
          <div className="min-w-0 space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-5 sm:p-6 dark:border-white/10 dark:bg-slate-950/70">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                  {t.services.audiobooks.samplePreviewHeading}
                </p>
                <Volume2
                  className="h-4 w-4 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
              </div>

              <div
                role="tablist"
                aria-label={t.services.audiobooks.samplePreviewHeading}
                className="mt-3 flex flex-wrap gap-1.5"
              >
                {VOICE_SAMPLE_KEYS.map((voiceKey) => {
                  const isActive = activeVoiceKey === voiceKey;
                  return (
                    <button
                      key={voiceKey}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveVoiceKey(voiceKey);
                        setIsPreviewingVoice(false);
                      }}
                      className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-white/15 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {t.services.audiobooks.sampleVoices[voiceKey].label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-white/95 p-4 dark:border-white/10 dark:bg-slate-900/85">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {activeVoiceSample.tone}
                </p>
                <blockquote className="mt-2.5 font-serif text-sm italic leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeVoiceSample.excerpt}
                </blockquote>

                {/* Studio Acoustic Waveform & Preview Cue */}
                <div className="mt-4 flex items-center gap-3 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsPreviewingVoice((prev) => !prev)}
                    aria-pressed={isPreviewingVoice}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    {isPreviewingVoice ? (
                      <>
                        <Square className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.services.audiobooks.samplePauseLabel}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.services.audiobooks.samplePlayLabel}</span>
                      </>
                    )}
                  </button>

                  <div
                    aria-hidden="true"
                    className="flex h-8 flex-1 items-center gap-[3px] overflow-hidden"
                  >
                    {WAVEFORM_BARS.map((heightPct, i) => (
                      <span
                        key={i}
                        style={{ height: `${heightPct}%` }}
                        className={`w-1 rounded-full transition-colors duration-300 ${
                          isPreviewingVoice
                            ? i % 2 === 0
                              ? 'bg-[#1B3B5A] motion-safe:animate-pulse dark:bg-sky-300'
                              : 'bg-sky-600/70 dark:bg-sky-400/70'
                            : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>

                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {activeVoiceSample.duration}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {t.services.audiobooks.samplePreviewCaption}
              </p>

              {/* Broadcast Studio Specs */}
              <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-white/10">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {t.services.audiobooks.studioSpecsHeading}
                </p>
                <dl className="mt-3 space-y-2.5 text-xs">
                  {t.services.audiobooks.studioSpecs.map((spec, idx) => (
                    <div key={idx} className="flex flex-col gap-0.5">
                      <dt className="text-slate-500 dark:text-slate-400">{spec.label}</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </article>

        {/* 07. Platform Skills, Super-Prompts & AI Services (Placed directly under Services) */}
        <PlatformSkillsSection />

        <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
          {t.services.fiverrNote}
        </p>
      </div>
    </section>
  );
}
