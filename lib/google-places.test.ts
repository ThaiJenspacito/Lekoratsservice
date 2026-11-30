import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPlaceholderGoogleReviews,
  isLivePlacesConfigured,
  normalizeGooglePlacesResponse,
} from './google-places';

test('isLivePlacesConfigured rejects empty or placeholder env values', () => {
  assert.equal(isLivePlacesConfigured(undefined, undefined), false);
  assert.equal(isLivePlacesConfigured('MY_GOOGLE_PLACES_API_KEY', 'MY_GOOGLE_PLACE_ID'), false);
  assert.equal(isLivePlacesConfigured('AIzaRealKey123', ''), false);
  assert.equal(isLivePlacesConfigured('AIzaRealKey123', 'ChIJN1t_tDeuEmsRUsoyG83frY4'), true);
});

test('buildPlaceholderGoogleReviews returns localized reviews for any supported locale', () => {
  const en = buildPlaceholderGoogleReviews('en');
  assert.equal(en.source, 'placeholder');
  assert.equal(en.place.rating, 4.9);
  assert.equal(en.reviews.length, 3);
  assert.ok(en.reviews[0].text.length > 20);

  const th = buildPlaceholderGoogleReviews('th');
  assert.equal(th.reviews.length, 3);
  assert.ok(th.place.name.includes('Richard Pastor'));
});

test('normalizeGooglePlacesResponse maps Places API v1 payload cleanly', () => {
  const result = normalizeGooglePlacesResponse(
    {
      displayName: { text: 'Richard Pastor Studio' },
      formattedAddress: 'Mittelweg 42, Hamburg, Germany',
      rating: 4.96,
      userRatingCount: 64,
      googleMapsUri: 'https://maps.google.com/?cid=123456',
      reviews: [
        {
          name: 'places/abc/reviews/1',
          rating: 5,
          relativePublishTimeDescription: '2 weeks ago',
          text: { text: 'Exceptional editing quality and reliable delivery.' },
          authorAttribution: { displayName: 'Laura M.' },
        },
      ],
    },
    'ChIJTestPlaceId',
    'en'
  );

  assert.equal(result.source, 'google-places-live');
  assert.equal(result.place.name, 'Richard Pastor Studio');
  assert.equal(result.place.rating, 5);
  assert.equal(result.place.userRatingCount, 64);
  assert.ok(result.place.writeReviewUrl.includes('placeid=ChIJTestPlaceId'));
  assert.equal(result.reviews.length, 1);
  assert.equal(result.reviews[0].author, 'Laura M.');
});
