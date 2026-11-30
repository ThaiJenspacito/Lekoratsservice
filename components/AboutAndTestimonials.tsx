'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Play,
  ShieldCheck,
  Star,
  Youtube,
} from 'lucide-react';
import {
  EXTERNAL_LINKS,
  GOOGLE_REVIEWS,
  TESTIMONIALS,
  YOUTUBE_VIDEOS,
} from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

export function AboutAndTestimonials() {
  const { locale, t } = useApp();
  const [portraitError, setPortraitError] = useState(false);

  return (
    <section id="about" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Author & Editor Bio Split */}
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-200 dark:border-white/10 dark:bg-slate-800">
              {!portraitError ? (
                <Image
                  src="/images/author_portrait_richard.jpg"
                  alt={`${t.meta.siteName} — ${t.about.kicker}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 440px"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1B3B5A] p-8 text-center font-serif text-2xl text-white">
                  {t.meta.siteName}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                {t.about.kicker}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
                {t.about.title}
              </h2>
              <p className="mt-5 text-base font-medium leading-relaxed text-slate-800 sm:text-lg dark:text-slate-200">
                {t.about.bioLead}
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {t.about.bioBody}
              </p>

              <dl className="mt-7 grid gap-4 border-t border-slate-200/80 pt-6 sm:grid-cols-2 dark:border-white/10">
                {t.about.credentials.map((item, idx) => (
                  <div key={idx}>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="glass-surface mt-8 rounded-xl p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.about.ndaHeading}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.about.ndaBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Attributable Testimonials */}
        <div
          id="references"
          className="mt-20 border-t border-slate-200/80 pt-16 dark:border-white/10"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
              {t.about.testimonialsKicker}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
              {t.about.testimonialsTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="glass-surface flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                    {pickLocalized(item.projectType, locale)}
                  </p>
                  <blockquote className="mt-3 font-serif text-base leading-relaxed text-slate-900 dark:text-slate-100">
                    „{pickLocalized(item.quote, locale)}“
                  </blockquote>
                </div>

                <figcaption className="mt-6 border-t border-slate-200/80 pt-4 dark:border-white/10">
                  <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {pickLocalized(item.role, locale)}
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {pickLocalized(item.outcome, locale)}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Google Business Profile Entry & Verified Google Reviews */}
          <div
            id="google-reviews"
            data-testid="google-reviews-panel"
            className="mt-16 border-t border-slate-200/80 pt-14 dark:border-white/10"
          >
            <div className="glass-surface rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-6 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-center dark:border-white/10">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
                      {t.media.googleKicker}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.media.googleVerifiedLabel}</span>
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
                    {t.media.googleProfileName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {t.media.googleProfileCategory}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300" aria-hidden="true" />
                      <span>{t.media.googleProfileAddress}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300" aria-hidden="true" />
                      <span>{t.media.googleProfileHours}</span>
                    </span>
                  </div>
                </div>

                {/* Rating Summary & Google Listing CTAs */}
                <div className="flex flex-col items-start gap-3 lg:items-end">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-3xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                      4.9
                    </span>
                    <div>
                      <div className="flex items-center gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                        {[0, 1, 2, 3, 4].map((starIdx) => (
                          <Star
                            key={starIdx}
                            className="h-4 w-4 fill-amber-400 text-amber-500"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {t.media.googleRatingSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* TODO: Replace with live Google Business Profile URL in lib/books.ts */}
                    <a
                      href={EXTERNAL_LINKS.googleBusinessProfile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                    >
                      <span>{t.media.googleViewProfileCta}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    {/* TODO: Replace with live Google Write Review URL in lib/books.ts */}
                    <a
                      href={EXTERNAL_LINKS.googleWriteReview}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      <span>{t.media.googleWriteReviewCta}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.media.googleSubtitle}
              </p>

              {/* Verified Google Reviews Grid */}
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {GOOGLE_REVIEWS.map((review) => (
                  <article
                    key={review.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white/90 p-5 dark:border-white/10 dark:bg-slate-950/70"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: review.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {pickLocalized(review.relativeDate, locale)}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        „{pickLocalized(review.text, locale)}“
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-200/70 pt-3 dark:border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-950 dark:text-slate-100">
                          {review.author}
                        </span>
                        <span className="text-[11px] font-medium text-[#1B3B5A] dark:text-sky-300">
                          {t.media.googleReviewSource}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {pickLocalized(review.badge, locale)} · {pickLocalized(review.serviceTag, locale)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* YouTube Channel & Video Showcase */}
          <div
            id="youtube"
            data-testid="youtube-channel-panel"
            className="mt-10"
          >
            <div className="glass-surface rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                    <Youtube className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t.media.youtubeKicker} · {t.media.youtubeHandle}
                    </span>
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
                    {t.media.youtubeTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.media.youtubeSubtitle}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end shrink-0">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.media.youtubeStats}
                  </span>
                  {/* TODO: Replace with live YouTube channel URL in lib/books.ts */}
                  <a
                    href={EXTERNAL_LINKS.youtubeChannel}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                  >
                    <Youtube className="h-4 w-4" aria-hidden="true" />
                    <span>{t.media.youtubeVisitCta}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {YOUTUBE_VIDEOS.map((video) => (
                  <a
                    key={video.id}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white/90 transition-shadow hover:shadow-md dark:border-white/10 dark:bg-slate-950/75"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <Image
                        src={video.thumbnail}
                        alt={pickLocalized(video.title, locale)}
                        fill
                        sizes="(max-width: 768px) 100vw, 340px"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-slate-950/40 transition-colors group-hover:bg-slate-950/25" />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-lg backdrop-blur-sm transition-transform duration-200 group-hover:scale-105"
                      >
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                      <span className="absolute right-2.5 bottom-2.5 rounded bg-slate-950/85 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white">
                        {video.duration}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] font-semibold text-[#1B3B5A] dark:text-sky-300">
                          {pickLocalized(video.topic, locale)}
                        </p>
                        <h4 className="mt-1.5 font-serif text-base font-semibold leading-snug text-slate-950 group-hover:text-[#1B3B5A] dark:text-slate-100 dark:group-hover:text-sky-300">
                          {pickLocalized(video.title, locale)}
                        </h4>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span>{t.media.youtubeWatchLabel}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
