import { EXTERNAL_LINKS, GOOGLE_REVIEWS } from './books';
import { getContentLocale, pickLocalized } from './i18n/config';
import type { Locale } from './i18n/types';

export interface NormalizedGoogleReview {
  id: string;
  author: string;
  authorUrl?: string;
  badge: string;
  rating: number;
  relativeDate: string;
  text: string;
  serviceTag?: string;
}

export interface NormalizedGooglePlace {
  name: string;
  address: string;
  rating: number;
  userRatingCount: number;
  profileUrl: string;
  writeReviewUrl: string;
}

export interface GoogleReviewsPayload {
  source: 'google-places-live' | 'placeholder';
  fetchedAt: string;
  place: NormalizedGooglePlace;
  reviews: NormalizedGoogleReview[];
}

interface RawGooglePlacesV1Review {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: { text?: string; languageCode?: string };
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: {
    displayName?: string;
    uri?: string;
  };
}

export interface RawGooglePlacesV1Response {
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: RawGooglePlacesV1Review[];
}

export function isLivePlacesConfigured(
  apiKey: string | undefined,
  placeId: string | undefined
): boolean {
  const cleanKey = (apiKey ?? '').trim();
  const cleanId = (placeId ?? '').trim();
  if (!cleanKey || !cleanId) return false;
  if (cleanKey.startsWith('MY_') || cleanId.startsWith('MY_')) return false;
  return true;
}

export function buildPlaceholderGoogleReviews(locale: Locale): GoogleReviewsPayload {
  const contentLocale = getContentLocale(locale);
  return {
    source: 'placeholder',
    fetchedAt: new Date().toISOString(),
    place: {
      name:
        contentLocale === 'de'
          ? 'Richard Pastor — Autor, Lektorat & Hörbuch-Studio'
          : 'Richard Pastor — Author, Editorial & Audiobook Studio',
      address:
        contentLocale === 'de'
          ? 'Hamburg, Deutschland · Weltweite Online-Zusammenarbeit'
          : 'Hamburg, Germany · Worldwide Online Collaboration',
      rating: 4.9,
      userRatingCount: 48,
      profileUrl: EXTERNAL_LINKS.googleBusinessProfile,
      writeReviewUrl: EXTERNAL_LINKS.googleWriteReview,
    },
    reviews: GOOGLE_REVIEWS.map((item) => ({
      id: item.id,
      author: item.author,
      badge: pickLocalized(item.badge, locale),
      rating: item.rating,
      relativeDate: pickLocalized(item.relativeDate, locale),
      text: pickLocalized(item.text, locale),
      serviceTag: pickLocalized(item.serviceTag, locale),
    })),
  };
}

export function normalizeGooglePlacesResponse(
  raw: RawGooglePlacesV1Response,
  placeId: string,
  locale: Locale
): GoogleReviewsPayload {
  const fallback = buildPlaceholderGoogleReviews(locale);
  const rawReviews = Array.isArray(raw.reviews) ? raw.reviews : [];

  const normalizedReviews: NormalizedGoogleReview[] = rawReviews
    .filter((r) => Boolean(r.text?.text || r.originalText?.text))
    .slice(0, 6)
    .map((r, index) => ({
      id: r.name || `google-live-${index}`,
      author: r.authorAttribution?.displayName?.trim() || 'Google Reviewer',
      authorUrl: r.authorAttribution?.uri,
      badge: locale === 'de' ? 'Verifizierter Google-Nutzer' : 'Verified Google Reviewer',
      rating:
        typeof r.rating === 'number' && Number.isFinite(r.rating)
          ? Math.max(1, Math.min(5, Math.round(r.rating)))
          : 5,
      relativeDate: r.relativePublishTimeDescription?.trim() || '',
      text: (r.text?.text || r.originalText?.text || '').trim(),
    }));

  const safePlaceId = encodeURIComponent(placeId.trim());

  return {
    source: 'google-places-live',
    fetchedAt: new Date().toISOString(),
    place: {
      name: raw.displayName?.text?.trim() || fallback.place.name,
      address: raw.formattedAddress?.trim() || fallback.place.address,
      rating:
        typeof raw.rating === 'number' && Number.isFinite(raw.rating)
          ? Number(raw.rating.toFixed(1))
          : fallback.place.rating,
      userRatingCount:
        typeof raw.userRatingCount === 'number' && Number.isFinite(raw.userRatingCount)
          ? raw.userRatingCount
          : fallback.place.userRatingCount,
      profileUrl: raw.googleMapsUri || fallback.place.profileUrl,
      writeReviewUrl: `https://search.google.com/local/writereview?placeid=${safePlaceId}`,
    },
    reviews: normalizedReviews.length > 0 ? normalizedReviews : fallback.reviews,
  };
}
