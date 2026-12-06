'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, CheckCircle2, ExternalLink, Send } from 'lucide-react';
import { EXTERNAL_LINKS, FAQ_ITEMS } from '@/lib/books';
import { getContentLocale, getIntlLocale, pickLocalized } from '@/lib/i18n/config';
import {
  parseBookingQuery,
  validateInquiryForm,
  type InquiryFormValues,
  type InquiryValidationErrors,
} from '@/lib/pricing';
import type { InquiryServiceId, ManuscriptLanguage } from '@/lib/i18n/types';
import { useApp } from './Providers';

interface ContactInquiryFormProps {
  initialValues: InquiryFormValues;
}

function ContactInquiryForm({ initialValues }: ContactInquiryFormProps) {
  const { locale, t } = useApp();
  const [values, setValues] = useState<InquiryFormValues>(initialValues);
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submittedData, setSubmittedData] = useState<InquiryFormValues | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validateInquiryForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // TODO: Connect inquiry form submission to a production Next.js API Route (/api/inquiry) or email/CRM backend
    setSubmittedData({ ...values });
  }

  if (submittedData) {
    return (
      <div role="status" className="space-y-5 py-4">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
              {t.contact.form.successTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.contact.form.successBody}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-5 text-sm dark:border-white/10 dark:bg-slate-950/70">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.contact.form.summaryReference}
          </p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">{t.contact.form.nameLabel}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {submittedData.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.contact.form.emailLabel}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {submittedData.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.contact.form.tierLabel}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {submittedData.tier === 'cover'
                  ? t.services.coverDesign.name
                  : submittedData.tier === 'course'
                    ? t.services.courses.name
                    : submittedData.tier === 'audiobook'
                      ? t.services.audiobooks.name
                      : submittedData.tier === 'ai_skill'
                        ? t.services.platformSkills.eyebrow
                        : t.services.tiers[submittedData.tier].name}
              </dd>
            </div>
            {submittedData.wordCount.trim().length > 0 && (
              <div>
                <dt className="text-xs text-slate-500">{t.contact.form.wordCountLabel}</dt>
                <dd className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {Number(submittedData.wordCount).toLocaleString(
                    getIntlLocale(locale)
                  )}{' '}
                  {t.calculator.wordsUnit}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmittedData(null);
            setValues((prev) => ({ ...prev, message: '' }));
          }}
          className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/20 dark:text-slate-100 dark:hover:bg-white/10"
        >
          {t.contact.form.resetButton}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="inquiry-name"
            className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.contact.form.nameLabel}
          </label>
          <input
            id="inquiry-name"
            type="text"
            required
            value={values.name}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder={t.contact.form.namePlaceholder}
            aria-invalid={Boolean(errors.name)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white/95 px-3.5 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
          />
          {errors.name && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
              {t.contact.form.errors[errors.name]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-email"
            className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.contact.form.emailLabel}
          </label>
          <input
            id="inquiry-email"
            type="email"
            required
            value={values.email}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, email: e.target.value }));
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder={t.contact.form.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white/95 px-3.5 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
          />
          {errors.email && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
              {t.contact.form.errors[errors.email]}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="inquiry-tier"
            className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.contact.form.tierLabel}
          </label>
          <select
            id="inquiry-tier"
            value={values.tier}
            onChange={(e) => {
              const nextTier = e.target.value as InquiryServiceId;
              const isOptionalWords =
                nextTier === 'cover' ||
                nextTier === 'course' ||
                nextTier === 'audiobook' ||
                nextTier === 'ai_skill';
              setValues((prev) => ({
                ...prev,
                tier: nextTier,
                wordCount: isOptionalWords ? '' : prev.wordCount || '20000',
              }));
              if (isOptionalWords && errors.wordCount) {
                setErrors((prev) => ({ ...prev, wordCount: undefined }));
              }
            }}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white/95 px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
          >
            <option value="basic">{t.services.tiers.basic.name}</option>
            <option value="standard">{t.services.tiers.standard.name}</option>
            <option value="premium">{t.services.tiers.premium.name}</option>
            <option value="cover">{t.services.coverDesign.name}</option>
            <option value="course">{t.services.courses.name}</option>
            <option value="audiobook">{t.services.audiobooks.name}</option>
            <option value="ai_skill">{t.services.platformSkills.eyebrow}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="inquiry-words"
            className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.contact.form.wordCountLabel}
          </label>
          <input
            id="inquiry-words"
            type="number"
            min={250}
            max={300000}
            value={values.wordCount}
            placeholder={
              values.tier === 'cover' ||
              values.tier === 'course' ||
              values.tier === 'audiobook' ||
              values.tier === 'ai_skill'
                ? t.contact.form.wordCountOptionalHint
                : undefined
            }
            onChange={(e) => {
              setValues((prev) => ({ ...prev, wordCount: e.target.value }));
              if (errors.wordCount)
                setErrors((prev) => ({ ...prev, wordCount: undefined }));
            }}
            aria-invalid={Boolean(errors.wordCount)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white/95 px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
          />
          {errors.wordCount && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
              {t.contact.form.errors[errors.wordCount]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-lang"
            className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.contact.form.languageLabel}
          </label>
          <select
            id="inquiry-lang"
            value={values.language}
            onChange={(e) =>
              setValues((prev) => ({
                ...prev,
                language: e.target.value as ManuscriptLanguage,
              }))
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white/95 px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
          >
            <option value="de">{t.calculator.languages.de}</option>
            <option value="en">{t.calculator.languages.en}</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiry-message"
          className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
        >
          {t.contact.form.messageLabel}
        </label>
        <textarea
          id="inquiry-message"
          rows={4}
          required
          value={values.message}
          onChange={(e) => {
            setValues((prev) => ({ ...prev, message: e.target.value }));
            if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
          }}
          placeholder={t.contact.form.messagePlaceholder}
          aria-invalid={Boolean(errors.message)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white/95 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
        />
        {errors.message && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
            {t.contact.form.errors[errors.message]}
          </p>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
        <input
          type="checkbox"
          checked={values.requestNda}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, requestNda: e.target.checked }))
          }
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#1B3B5A] dark:accent-sky-400"
        />
        <span>{t.contact.form.ndaCheckbox}</span>
      </label>

      <button
        type="submit"
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] sm:w-auto dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{t.contact.form.submitButton}</span>
      </button>
    </form>
  );
}

export function FaqAndContact() {
  const { locale, t, inquiryPrefill } = useApp();
  const searchParams = useSearchParams();
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const searchString = searchParams.toString();

  const { formKey, initialValues } = useMemo(() => {
    const queryParsed = searchString ? parseBookingQuery(searchString) : null;
    const isDe = getContentLocale(locale) === 'de';
    const resolvedTier: InquiryServiceId =
      inquiryPrefill?.tier ?? queryParsed?.tier ?? 'standard';
    const isOptionalWords =
      resolvedTier === 'cover' ||
      resolvedTier === 'course' ||
      resolvedTier === 'audiobook' ||
      resolvedTier === 'ai_skill';
    const resolvedWords =
      inquiryPrefill?.wordCount ??
      queryParsed?.wordCount ??
      (isOptionalWords ? '' : 20000);

    const queryNotes: string[] = [];
    if (queryParsed?.express) {
      queryNotes.push(isDe ? 'Express-Bearbeitung' : 'Express turnaround');
    }
    if (queryParsed?.includeCover) {
      queryNotes.push(
        isDe
          ? 'inkl. Buchcover-Erstellung (Print & E-Book Kombi)'
          : 'incl. Book Cover Design (Print & E-Book bundle)'
      );
    }
    if (queryParsed?.includeMentoring) {
      queryNotes.push(
        isDe
          ? 'inkl. Extra Persönliche 1:1-Betreuung'
          : 'incl. Personal 1:1 Accompaniment Extra'
      );
    }

    const base: InquiryFormValues = {
      name: '',
      email: '',
      tier: resolvedTier,
      wordCount: String(resolvedWords),
      language: inquiryPrefill?.language ?? queryParsed?.language ?? 'en',
      message:
        inquiryPrefill?.note ??
        (queryNotes.length > 0
          ? isDe
            ? `Kalkulator-Auswahl: ${queryNotes.join(', ')}.`
            : `Calculator selection: ${queryNotes.join(', ')}.`
          : ''),
      requestNda: true,
    };

    const key = `${inquiryPrefill?.timestamp ?? 0}-${searchString}`;
    return { formKey: key, initialValues: base };
  }, [inquiryPrefill, searchString, locale]);

  return (
    <section className="border-t border-slate-200/80 bg-slate-100/60 py-16 sm:py-24 dark:border-white/10 dark:bg-slate-900/35">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* FAQ Accordion */}
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
            {t.faq.kicker}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
            {t.faq.title}
          </h2>

          <div className="mt-8 divide-y divide-slate-200/90 rounded-2xl border border-slate-200/90 bg-white/80 backdrop-blur-md dark:divide-white/10 dark:border-white/10 dark:bg-slate-900/70">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition-colors hover:text-[#1B3B5A] focus-visible:outline-2 focus-visible:outline-[#1B3B5A] sm:px-6 sm:text-base dark:text-slate-100 dark:hover:text-sky-300"
                  >
                    <span>{pickLocalized(item.question, locale)}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6 dark:text-slate-300">
                      {pickLocalized(item.answer, locale)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact & Fiverr Booking Section */}
        <div
          id="contact"
          className="mt-20 grid gap-8 border-t border-slate-200/80 pt-16 lg:grid-cols-12 dark:border-white/10"
        >
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                {t.contact.kicker}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
                {t.contact.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="glass-surface mt-8 rounded-2xl p-6">
              <h3 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                {t.contact.fiverrCardTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.contact.fiverrCardBody}
              </p>

              {/* TODO: Replace with live Fiverr profile URL in lib/books.ts */}
              <a
                href={EXTERNAL_LINKS.fiverrProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <span>{t.contact.fiverrButton}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <p className="mt-4 border-t border-slate-200/80 pt-4 text-xs leading-relaxed text-slate-500 dark:border-white/10 dark:text-slate-400">
                {t.contact.directCardNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-surface rounded-2xl p-6 sm:p-8">
              <ContactInquiryForm key={formKey} initialValues={initialValues} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
