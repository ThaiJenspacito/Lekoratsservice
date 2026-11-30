'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Play,
  Star,
  Youtube,
} from 'lucide-react';
import { EXTERNAL_LINKS, YOUTUBE_VIDEOS } from '@/lib/books';
import {
  buildPlaceholderGoogleReviews,
  type GoogleReviewsPayload,
} from '@/lib/google-places';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

export function GoogleTestimonials() {
  const { locale, t } = useApp();
  const [payload, setPayload] = useState<GoogleReviewsPayload>(() =>
    buildPlaceholderGoogleReviews(locale)
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadGoogleReviews() {
      setIsRefreshing(true);
      try {
        const res = await fetch(
          `/api/google-reviews?lang=${encodeURIComponent(locale)}`,
          {
            method: 'GET',
            signal: controller.signal,
            headers: { Accept: 'application/json' },
          }
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as GoogleReviewsPayload;
        if (active && data && Array.isArray(data.reviews) && data.place) {
          setPayload(data);
        }
      } catch {
        if (active && !controller.signal.aborted) {
          setPayload(buildPlaceholderGoogleReviews(locale));
        }
      } finally {
        if (active) {
          setIsRefreshing(false);
        }
      }
    }

    loadGoogleReviews();

    return () => {
      active = false;
      controller.abort();
    };
  }, [locale]);

  const displayedRating = Number.isFinite(payload.place.rating)
    ? payload.place.rating.toFixed(1)
    : '4.9';
  const placeName =
    payload.source === 'google-places-live'
      ? payload.place.name
      : t.media.googleProfileName;
  const placeAddress =
    payload.source === 'google-places-live'
      ? payload.place.address
      : t.media.googleProfileAddress;
  const ratingSummaryText =
    payload.source === 'google-places-live'
      ? `${payload.place.userRatingCount} ${t.media.googleReviewSource}`
      : t.media.googleRatingSummary;

  return (
    <>
      {/* Google Business Profile Entry & Real-Time Google Reviews */}
      <div
        id="google-reviews"
        data-testid="google-reviews-panel"
        data-source={payload.source}
        className="mt-16 border-t border-slate-200/80 pt-14 dark:border-white/10"
      >
        <div className="glass-surface rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-center dark:border-white/10">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
                  {t.media.googleKicker}
                </span>
                <span
                  aria-hidden="true"
                  className="text-slate-300 dark:text-slate-600"
                >
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.media.googleVerifiedLabel}</span>
                </span>
              </div>

              <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
                {placeName}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t.media.googleProfileCategory}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin
                    className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{placeAddress}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock
                    className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{t.media.googleProfileHours}</span>
                </span>
              </div>
            </div>

            {/* Rating Summary & Google Business Profile CTAs */}
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="flex items-center gap-3">
                <span className="font-mono text-3xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                  {displayedRating}
                </span>
                <div>
                  <div
                    className="flex items-center gap-0.5 text-amber-500"
                    aria-label={`${displayedRating} out of 5 stars`}
                  >
                    {[0, 1, 2, 3, 4].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-4 w-4 fill-amber-400 text-amber-500"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {ratingSummaryText}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* TODO: Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in environment variables for live listing links */}
                <a
                  href={payload.place.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                >
                  <span>{t.media.googleViewProfileCta}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={payload.place.writeReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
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

          {/* Google Reviews Grid */}
          <div
            aria-busy={isRefreshing}
            className={`mt-6 grid gap-5 transition-opacity duration-200 md:grid-cols-3 ${
              isRefreshing ? 'opacity-80' : 'opacity-100'
            }`}
          >
            {payload.reviews.map((review) => (
              <article
                key={review.id}
                data-testid="google-review-card"
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white/90 p-5 dark:border-white/10 dark:bg-slate-950/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-amber-500"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    {review.relativeDate && (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {review.relativeDate}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    “{review.text}”
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-200/70 pt-3 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    {review.authorUrl ? (
                      <a
                        href={review.authorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-slate-950 hover:underline dark:text-slate-100"
                      >
                        {review.author}
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-slate-950 dark:text-slate-100">
                        {review.author}
                      </span>
                    )}
                    <span className="text-[11px] font-medium text-[#1B3B5A] dark:text-sky-300">
                      {t.media.googleReviewSource}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {review.badge}
                    {review.serviceTag ? ` · ${review.serviceTag}` : ''}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* YouTube Channel & Curated Video Showcase */}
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

            <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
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
                data-testid="youtube-video-card"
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
    </>
  );
}
