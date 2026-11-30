import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingHref,
  calculateEditorialEstimate,
  calculateNormPages,
  clampWordCount,
  getVolumeDiscountPercent,
  parseBookingQuery,
  validateInquiryForm,
} from './pricing';

test('buildBookingHref and parseBookingQuery encode and decode calculator selection', () => {
  const estimate = calculateEditorialEstimate({
    wordCount: 42000,
    tier: 'premium',
    language: 'en',
    express: true,
  });
  const href = buildBookingHref(
    { wordCount: 42000, tier: 'premium', language: 'en', express: true },
    estimate
  );
  assert.ok(href.startsWith('/?'));
  assert.ok(href.includes('service=developmental-editing'));
  assert.ok(href.includes('words=42000'));
  assert.ok(href.includes('lang=en'));
  assert.ok(href.includes('express=1'));
  assert.ok(href.endsWith('#contact'));

  const queryPart = href.slice(2, href.indexOf('#'));
  const parsed = parseBookingQuery(queryPart);
  assert.deepEqual(parsed, {
    tier: 'premium',
    wordCount: 42000,
    language: 'en',
    express: true,
  });
});

test('clampWordCount bounds invalid and extreme word counts', () => {
  assert.equal(clampWordCount(100), 500);
  assert.equal(clampWordCount(Number.NaN), 500);
  assert.equal(clampWordCount(250000), 200000);
  assert.equal(clampWordCount(12450.6), 12451);
});

test('calculateNormPages converts words to German 250-word standard pages', () => {
  assert.equal(calculateNormPages(500), 2);
  assert.equal(calculateNormPages(25000), 100);
  assert.equal(calculateNormPages(50000), 200);
});

test('getVolumeDiscountPercent applies tiered manuscript discounts', () => {
  assert.equal(getVolumeDiscountPercent(10000), 0);
  assert.equal(getVolumeDiscountPercent(30000), 5);
  assert.equal(getVolumeDiscountPercent(50000), 8);
  assert.equal(getVolumeDiscountPercent(85000), 12);
});

test('calculateEditorialEstimate increases price by tier and express option', () => {
  const basic = calculateEditorialEstimate({
    wordCount: 20000,
    tier: 'basic',
    language: 'de',
    express: false,
  });
  const standard = calculateEditorialEstimate({
    wordCount: 20000,
    tier: 'standard',
    language: 'de',
    express: false,
  });
  const premiumExpress = calculateEditorialEstimate({
    wordCount: 20000,
    tier: 'premium',
    language: 'de',
    express: true,
  });
  const premiumNormal = calculateEditorialEstimate({
    wordCount: 20000,
    tier: 'premium',
    language: 'de',
    express: false,
  });

  assert.ok(standard.minPriceEur > basic.minPriceEur);
  assert.ok(premiumNormal.minPriceEur > standard.minPriceEur);
  assert.ok(premiumExpress.minPriceEur > premiumNormal.minPriceEur);
  assert.ok(premiumExpress.minDays <= premiumNormal.minDays);
  assert.ok(basic.maxPriceEur > basic.minPriceEur);
});

test('validateInquiryForm catches missing or invalid fields and accepts valid input', () => {
  const invalidErrors = validateInquiryForm({
    name: 'A',
    email: 'not-an-email',
    tier: 'standard',
    wordCount: '50',
    language: 'de',
    message: 'Too short',
    requestNda: false,
  });

  assert.equal(invalidErrors.name, 'nameRequired');
  assert.equal(invalidErrors.email, 'emailInvalid');
  assert.equal(invalidErrors.wordCount, 'wordCountInvalid');
  assert.equal(invalidErrors.message, 'messageTooShort');

  const validErrors = validateInquiryForm({
    name: 'Dr. Miriam Weber',
    email: 'miriam@example.de',
    tier: 'premium',
    wordCount: '45000',
    language: 'de',
    message: 'Ich suche ein Voll-Lektorat für meinen historischen Roman.',
    requestNda: true,
  });

  assert.deepEqual(validErrors, {});

  const coverOnlyErrors = validateInquiryForm({
    name: 'Jonas Lindholm',
    email: 'jonas@example.de',
    tier: 'cover',
    wordCount: '',
    language: 'de',
    message: 'Ich benötige ein Print- und E-Book-Cover für meinen Roman (ca. 320 Seiten).',
    requestNda: false,
  });

  assert.deepEqual(coverOnlyErrors, {});
});

test('includeCover bundle adds €290 and encodes cover=1 in booking query', () => {
  const withoutCover = calculateEditorialEstimate({
    wordCount: 25000,
    tier: 'standard',
    language: 'de',
    express: false,
    includeCover: false,
  });
  const withCover = calculateEditorialEstimate({
    wordCount: 25000,
    tier: 'standard',
    language: 'de',
    express: false,
    includeCover: true,
  });

  assert.equal(withCover.coverAddonEur, 290);
  assert.equal(withCover.minPriceEur, withoutCover.minPriceEur + 290);
  assert.equal(withCover.maxPriceEur, withoutCover.maxPriceEur + 290);

  const href = buildBookingHref(
    { wordCount: 25000, tier: 'standard', language: 'de', express: false, includeCover: true },
    withCover
  );
  assert.ok(href.includes('cover=1'));

  const parsed = parseBookingQuery(href.slice(2, href.indexOf('#')));
  assert.equal(parsed?.includeCover, true);
  assert.equal(parseBookingQuery('service=book-cover')?.tier, 'cover');
});

test('includeMentoring extra adds €180, encodes mentoring=1, and course inquiries allow optional wordCount', () => {
  const base = calculateEditorialEstimate({
    wordCount: 30000,
    tier: 'standard',
    language: 'de',
    express: false,
  });
  const withMentoring = calculateEditorialEstimate({
    wordCount: 30000,
    tier: 'standard',
    language: 'de',
    express: false,
    includeMentoring: true,
  });

  assert.equal(withMentoring.mentoringAddonEur, 180);
  assert.equal(withMentoring.minPriceEur, base.minPriceEur + 180);
  assert.equal(withMentoring.maxPriceEur, base.maxPriceEur + 180);

  const href = buildBookingHref(
    { wordCount: 30000, tier: 'standard', language: 'de', express: false, includeMentoring: true },
    withMentoring
  );
  assert.ok(href.includes('mentoring=1'));
  assert.equal(parseBookingQuery(href.slice(2, href.indexOf('#')))?.includeMentoring, true);
  assert.equal(parseBookingQuery('service=editing-course')?.tier, 'course');

  const courseErrors = validateInquiryForm({
    name: 'Sabine Keller',
    email: 'sabine@example.de',
    tier: 'course',
    wordCount: '',
    language: 'de',
    message: 'Ich interessiere mich für den 8-wöchigen Praxis-Lehrgang zum Lektorat.',
    requestNda: false,
  });
  assert.deepEqual(courseErrors, {});
});

test('audiobook inquiries decode booking query and allow optional wordCount', () => {
  assert.equal(parseBookingQuery('service=audiobook')?.tier, 'audiobook');
  const audiobookErrors = validateInquiryForm({
    name: 'Thomas Lindner',
    email: 'thomas@example.com',
    tier: 'audiobook',
    wordCount: '',
    language: 'en',
    message: 'Interested in a full real-voice studio audiobook production for my 70,000-word novel.',
    requestNda: true,
  });
  assert.deepEqual(audiobookErrors, {});
});
