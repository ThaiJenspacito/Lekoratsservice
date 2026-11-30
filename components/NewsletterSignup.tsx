'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import type { NewsletterTopicId } from '@/lib/i18n/types';
import {
  ALLOWED_NEWSLETTER_TOPICS,
  validateNewsletterInput,
  type NewsletterValidationErrorKey,
} from '@/lib/newsletter';
import { useApp } from './Providers';

interface SubmittedSubscription {
  email: string;
  firstName: string;
  topics: NewsletterTopicId[];
}

export function NewsletterSignup() {
  const { locale, t } = useApp();
  const n = t.newsletter;

  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState<NewsletterTopicId[]>([
    'bookReleases',
    'editingWorkshops',
  ]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<'email' | 'topics' | 'consent' | 'server', string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSubscription | null>(null);

  const toggleTopic = (topicId: NewsletterTopicId) => {
    setTopics((prev) =>
      prev.includes(topicId)
        ? prev.filter((item) => item !== topicId)
        : [...prev, topicId]
    );
    setErrors((prev) => ({ ...prev, topics: undefined, server: undefined }));
  };

  const mapErrorMessage = (key: NewsletterValidationErrorKey): string =>
    n.errors[key];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = validateNewsletterInput({
      email,
      firstName,
      topics,
      consent,
    });

    if (!validation.valid || !validation.normalized) {
      setErrors({
        email: validation.errors.email
          ? mapErrorMessage(validation.errors.email)
          : undefined,
        topics: validation.errors.topics
          ? mapErrorMessage(validation.errors.topics)
          : undefined,
        consent: validation.errors.consent
          ? mapErrorMessage(validation.errors.consent)
          : undefined,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: validation.normalized.email,
          firstName: validation.normalized.firstName,
          topics: validation.normalized.topics,
          consent: true,
          locale,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        errors?: Partial<
          Record<'email' | 'topics' | 'consent', NewsletterValidationErrorKey>
        >;
        subscription?: SubmittedSubscription;
      };

      if (!response.ok || !data.ok || !data.subscription) {
        if (data.errors) {
          setErrors({
            email: data.errors.email
              ? mapErrorMessage(data.errors.email)
              : undefined,
            topics: data.errors.topics
              ? mapErrorMessage(data.errors.topics)
              : undefined,
            consent: data.errors.consent
              ? mapErrorMessage(data.errors.consent)
              : undefined,
          });
        } else {
          setErrors({ server: n.errors.serverError });
        }
        return;
      }

      setSubmitted({
        email: data.subscription.email,
        firstName: data.subscription.firstName,
        topics: data.subscription.topics,
      });
    } catch {
      setErrors({ server: n.errors.serverError });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setEmail('');
    setFirstName('');
    setTopics(['bookReleases', 'editingWorkshops']);
    setConsent(false);
    setErrors({});
  };

  return (
    <section
      id="newsletter"
      data-testid="newsletter-signup-section"
      aria-labelledby="newsletter-heading"
      className="py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="glass-surface rounded-2xl p-6 sm:p-10">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Overview Column */}
            <div className="lg:col-span-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{n.kicker}</span>
              </p>

              <h2
                id="newsletter-heading"
                className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50"
              >
                {n.title}
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {n.subtitle}
              </p>

              <ul className="mt-6 space-y-3 border-t border-slate-200/80 pt-5 dark:border-white/10">
                {n.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-xs font-medium text-slate-500 dark:text-slate-400">
                {n.cadenceNote}
              </p>
            </div>

            {/* Signup Form / Confirmation Column */}
            <div className="lg:col-span-7">
              {submitted ? (
                <div
                  data-testid="newsletter-success"
                  role="status"
                  className="rounded-2xl border border-emerald-300/70 bg-white/90 p-6 sm:p-8 dark:border-emerald-500/30 dark:bg-slate-950/75"
                >
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <h3 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                        {n.successTitle}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {n.successBody}
                      </p>

                      <dl className="mt-5 grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/90 p-4 text-xs sm:grid-cols-2 dark:border-white/10 dark:bg-slate-900/70">
                        <div>
                          <dt className="text-slate-500 dark:text-slate-400">
                            {n.emailLabel}
                          </dt>
                          <dd className="mt-1 break-all font-mono font-medium text-slate-900 dark:text-slate-100">
                            {submitted.email}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500 dark:text-slate-400">
                            {n.selectedTopicsLabel}
                          </dt>
                          <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                            {submitted.topics
                              .map((id) => n.topics[id].label)
                              .join(' · ')}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="mt-5 inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                      >
                        {n.resetButton}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  data-testid="newsletter-form"
                  className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 sm:p-7 dark:border-white/10 dark:bg-slate-950/65"
                >
                  {/* Topic Selection */}
                  <fieldset>
                    <legend className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {n.topicsLabel}
                    </legend>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {ALLOWED_NEWSLETTER_TOPICS.map((topicId) => {
                        const checked = topics.includes(topicId);
                        const copy = n.topics[topicId];
                        const Icon =
                          topicId === 'bookReleases' ? BookOpen : GraduationCap;
                        return (
                          <label
                            key={topicId}
                            className={`flex min-h-[56px] cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                              checked
                                ? 'border-[#1B3B5A] bg-[#1B3B5A]/[0.06] dark:border-sky-400/70 dark:bg-sky-400/10'
                                : 'border-slate-200 bg-white/80 hover:border-slate-300 dark:border-white/10 dark:bg-slate-900/50 dark:hover:border-white/20'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleTopic(topicId)}
                              data-testid={`newsletter-topic-${topicId}`}
                              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#1B3B5A] dark:accent-sky-400"
                            />
                            <div className="min-w-0">
                              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-950 dark:text-slate-100">
                                <Icon
                                  className="h-3.5 w-3.5 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                                  aria-hidden="true"
                                />
                                <span>{copy.label}</span>
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                {copy.description}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    {errors.topics && (
                      <p
                        role="alert"
                        className="mt-2 text-xs font-medium text-rose-700 dark:text-rose-400"
                      >
                        {errors.topics}
                      </p>
                    )}
                  </fieldset>

                  {/* Name & Email Inputs */}
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="newsletter-first-name"
                        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {n.firstNameLabel}
                      </label>
                      <input
                        id="newsletter-first-name"
                        type="text"
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder={n.firstNamePlaceholder}
                        data-testid="newsletter-name-input"
                        className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#1B3B5A] focus:outline-none dark:border-white/15 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="newsletter-email"
                        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {n.emailLabel} *
                      </label>
                      <input
                        id="newsletter-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            email: undefined,
                            server: undefined,
                          }));
                        }}
                        placeholder={n.emailPlaceholder}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'newsletter-email-error' : undefined
                        }
                        data-testid="newsletter-email-input"
                        className={`mt-1.5 min-h-[46px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                          errors.email
                            ? 'border-rose-500 focus:border-rose-600 dark:border-rose-400'
                            : 'border-slate-300 focus:border-[#1B3B5A] dark:border-white/15 dark:focus:border-sky-400'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="newsletter-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Consent Checkbox */}
                  <div className="mt-5">
                    <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          setConsent(e.target.checked);
                          setErrors((prev) => ({
                            ...prev,
                            consent: undefined,
                            server: undefined,
                          }));
                        }}
                        data-testid="newsletter-consent-checkbox"
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#1B3B5A] dark:accent-sky-400"
                      />
                      <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {n.consentLabel}
                      </span>
                    </label>
                    {errors.consent && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400"
                      >
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  {errors.server && (
                    <p
                      role="alert"
                      className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200"
                    >
                      {errors.server}
                    </p>
                  )}

                  {/* Submit & Privacy Assurance */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      data-testid="newsletter-submit-btn"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                    >
                      <span>
                        {isSubmitting ? n.submittingLabel : n.submitCta}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                        aria-hidden="true"
                      />
                      <span>{n.privacyNote}</span>
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
