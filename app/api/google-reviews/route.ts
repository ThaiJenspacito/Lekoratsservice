import { NextRequest, NextResponse } from 'next/server';
import {
  buildPlaceholderGoogleReviews,
  isLivePlacesConfigured,
  normalizeGooglePlacesResponse,
  type RawGooglePlacesV1Response,
} from '@/lib/google-places';
import { resolveLocale } from '@/lib/i18n/config';

/**
 * GET /api/google-reviews?lang=en
 *
 * Fetches real-time Google Business Profile ratings and reviews via the
 * Google Places API (New) when server-side env vars GOOGLE_PLACES_API_KEY
 * and GOOGLE_PLACE_ID are configured. Falls back cleanly to curated
 * placeholder reviews so the site works deterministically before keys are set.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locale = resolveLocale(searchParams.get('lang'));

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!isLivePlacesConfigured(apiKey, placeId)) {
    return NextResponse.json(buildPlaceholderGoogleReviews(locale), {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  }

  try {
    const safePlaceId = encodeURIComponent(placeId!.trim());
    const languageCode = encodeURIComponent(locale);
    const endpoint = `https://places.googleapis.com/v1/places/${safePlaceId}?languageCode=${languageCode}`;

    // TODO: Ensure the Google Places API (New) is enabled on your Google Cloud project
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey!.trim(),
        'X-Goog-FieldMask':
          'displayName,formattedAddress,rating,userRatingCount,googleMapsUri,reviews',
      },
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json(buildPlaceholderGoogleReviews(locale), {
        status: 200,
      });
    }

    const raw = (await response.json()) as RawGooglePlacesV1Response;
    const normalized = normalizeGooglePlacesResponse(raw, placeId!, locale);

    return NextResponse.json(normalized, {
      headers: {
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      },
    });
  } catch {
    return NextResponse.json(buildPlaceholderGoogleReviews(locale), {
      status: 200,
    });
  }
}
