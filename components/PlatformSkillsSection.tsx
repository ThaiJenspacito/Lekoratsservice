'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CreditCard,
  Eye,
  EyeOff,
  Layers,
} from 'lucide-react';
import { getContentLocale } from '@/lib/i18n/config';
import type {
  PlatformPricingTierId,
  PlatformSkillCategoryId,
  PlatformSkillId,
} from '@/lib/i18n/types';
import {
  PLATFORM_PRICING_TIERS,
  PRICING_TIER_ORDER,
  SKILL_CATEGORY_ORDER,
  filterPlatformSkills,
  type PlatformSkillSpec,
} from '@/lib/skills';
import { useApp } from './Providers';

export function PlatformSkillsSection() {
  const { locale, t, prefillInquiry, openStripeCheckout } = useApp();
  const contentLocale = getContentLocale(locale);
  const skillsCopy = t.services.platformSkills;

  const [selectedCategory, setSelectedCategory] = useState<
    PlatformSkillCategoryId | 'all'
  >('all');
  const [showMindMap, setShowMindMap] = useState(false);

  const visibleSkills = filterPlatformSkills(selectedCategory);

  function handleInquireSkill(skill: PlatformSkillSpec) {
    const itemCopy = skillsCopy.items[skill.id];
    const catCopy = skillsCopy.categories[skill.category];
    const tierCopy = skillsCopy.pricingTiers[skill.recommendedPricingTier];
    const note =
      contentLocale === 'de'
        ? `Anfrage Plattform-Skill [${skill.index}] „${itemCopy.title}“ (${catCopy.label}) · ${skill.tokenCapacity.toLocaleString('de-DE')} Tokens · ${skill.analysisPasses} Analysedurchläufe · Empfohlenes Modell: ${tierCopy.label} (${tierCopy.priceLabel}).`
        : `Platform Skill Inquiry [${skill.index}] “${itemCopy.title}” (${catCopy.label}) · ${skill.tokenCapacity.toLocaleString('en-US')} tokens · ${skill.analysisPasses} analysis passes · Recommended tier: ${tierCopy.label} (${tierCopy.priceLabel}).`;

    prefillInquiry({
      tier: 'ai_skill',
      language: contentLocale,
      note,
    });
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleBookSkillStripe(
    pricingTier: PlatformPricingTierId,
    skillId?: PlatformSkillId
  ) {
    openStripeCheckout({
      kind: 'platform_skill',
      pricingTier,
      skillId,
      locale,
      returnPath: '/',
    });
  }

  return (
    <article
      id="platform-skills"
      data-testid="platform-skills-section"
      className="glass-surface mt-8 rounded-2xl p-6 sm:p-8"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/10">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1B3B5A] dark:text-sky-300">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {skillsCopy.index}. {skillsCopy.eyebrow}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              {skillsCopy.tokenCapacityLabel}
            </span>
          </div>

          <h3 className="mt-2.5 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl [text-wrap:balance] dark:text-slate-50">
            {skillsCopy.title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {skillsCopy.subtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="toggle-mindmap-btn"
          aria-expanded={showMindMap}
          onClick={() => setShowMindMap((prev) => !prev)}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          {showMindMap ? (
            <>
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{skillsCopy.mindMapToggleHide}</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{skillsCopy.mindMapToggleShow}</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsible NotebookLM Architecture Mind Map */}
      {showMindMap && (
        <div
          data-testid="skills-mindmap-preview"
          className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/95 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-950/80"
        >
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white p-2 dark:border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/aistudio/NotebookLM_Mind_Map_6a99a504.png"
              alt={skillsCopy.mindMapCaption}
              loading="eager"
              referrerPolicy="no-referrer"
              className="mx-auto max-h-[540px] w-full object-contain"
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {skillsCopy.mindMapCaption}
          </p>
        </div>
      )}

      {/* Interactive Category Filter Segmented Control */}
      <div className="mt-6">
        <div
          role="tablist"
          aria-label={skillsCopy.eyebrow}
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            data-testid="skill-filter-all"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[42px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                : 'border border-slate-200 bg-white/85 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-white/30'
            }`}
          >
            {skillsCopy.allCategoriesFilter}
          </button>

          {SKILL_CATEGORY_ORDER.map((categoryId) => {
            const active = selectedCategory === categoryId;
            const cat = skillsCopy.categories[categoryId];
            return (
              <button
                key={categoryId}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`skill-filter-${categoryId}`}
                onClick={() => setSelectedCategory(categoryId)}
                className={`min-h-[42px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'border border-slate-200 bg-white/85 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-white/30'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {selectedCategory !== 'all' && (
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {skillsCopy.categories[selectedCategory].tagline}
          </p>
        )}
      </div>

      {/* Skills Grid */}
      <div
        data-testid="platform-skills-grid"
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {visibleSkills.map((skill) => {
          const itemCopy = skillsCopy.items[skill.id];
          const categoryCopy = skillsCopy.categories[skill.category];

          return (
            <div
              key={skill.id}
              data-testid={`platform-skill-card-${skill.id}`}
              className="flex flex-col justify-between rounded-xl border border-slate-200/85 bg-white/85 p-5 transition-colors hover:border-slate-300 dark:border-white/10 dark:bg-slate-950/65 dark:hover:border-white/25"
            >
              <div>
                {/* Clean unboxed metadata with typographic separators */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-[#1B3B5A] tabular-nums dark:text-sky-300">
                    {skill.index}.
                  </span>
                  <span>{categoryCopy.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {skill.analysisPasses} {skillsCopy.passesUnit}
                  </span>
                </div>

                <h4 className="mt-2 font-serif text-lg font-semibold leading-snug text-slate-950 dark:text-slate-50">
                  {itemCopy.title}
                </h4>

                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {itemCopy.summary}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {itemCopy.deliverable}
                  </span>
                  <span className="font-mono font-semibold text-slate-950 tabular-nums dark:text-slate-100">
                    €{skill.defaultPriceEur}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    data-testid={`book-skill-stripe-${skill.id}`}
                    onClick={() =>
                      handleBookSkillStripe(skill.recommendedPricingTier, skill.id)
                    }
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                  >
                    <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {skillsCopy.bookSkillStripeCta} (€{skill.defaultPriceEur})
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid={`inquire-skill-${skill.id}`}
                    onClick={() => handleInquireSkill(skill)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <span>{skillsCopy.selectSkillCta}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quota & Pricing Tiers + Technical Architecture Bar */}
      <div className="mt-8 grid gap-6 border-t border-slate-200/80 pt-8 lg:grid-cols-12 dark:border-white/10">
        {/* Left 7 Cols: 3 Quota / Monetization Models from Mind Map */}
        <div className="lg:col-span-7">
          <h4 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
            {skillsCopy.pricingHeading}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {skillsCopy.pricingSubtitle}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {PRICING_TIER_ORDER.map((tierId) => {
              const tierSpec = PLATFORM_PRICING_TIERS[tierId];
              const tierCopy = skillsCopy.pricingTiers[tierId];
              return (
                <div
                  key={tierId}
                  data-testid={`skill-pricing-tier-${tierId}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/85 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-slate-950/70"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {tierCopy.label}
                    </p>
                    <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300">
                      {tierId === 'singleUpload'
                        ? `€${tierSpec.minPriceEur}–€${tierSpec.maxPriceEur}`
                        : `€${tierSpec.priceEur}`}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {tierCopy.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid={`pay-skill-tier-${tierId}`}
                    onClick={() => handleBookSkillStripe(tierId)}
                    className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                  >
                    <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tierCopy.cta}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {skillsCopy.autoTopupNote}
          </p>
        </div>

        {/* Right 5 Cols: Technical Architecture & Edge */}
        <div className="lg:col-span-5">
          <div className="h-full rounded-xl border border-slate-200/85 bg-slate-50/90 p-5 dark:border-white/10 dark:bg-slate-950/70">
            <h4 className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
              {skillsCopy.architectureHeading}
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {skillsCopy.architectureBullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
