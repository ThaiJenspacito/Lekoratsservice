import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isTrustedStripeCheckoutUrl,
  isValidStripeSessionId,
  resolveStripeCheckoutQuote,
  sanitizeReturnPath,
} from './stripe-checkout';

describe('Stripe server-authoritative checkout pricing & security validation', () => {
  it('computes authoritative book prices strictly from catalog (ignores tampered fields)', () => {
    const res = resolveStripeCheckoutQuote({
      kind: 'book',
      bookSlug: 'die-stille-der-elbmuendung',
      bookFormat: 'hardcover',
      quantity: 2,
      locale: 'de',
      // Attempted price tampering should be ignored completely
      amountEur: 1,
      totalCents: 100,
    } as unknown);

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.quote.totalEur, 48);
      assert.equal(res.quote.totalCents, 4800);
      assert.equal(res.quote.currency, 'eur');
      assert.equal(res.quote.lineItems[0].quantity, 2);
      assert.equal(res.quote.metadata.bookSlug, 'die-stille-der-elbmuendung');
    }
  });

  it('rejects unknown books or unavailable formats', () => {
    const unknownBook = resolveStripeCheckoutQuote({
      kind: 'book',
      bookSlug: 'non-existent-book',
      bookFormat: 'hardcover',
    });
    assert.equal(unknownBook.ok, false);

    const unavailableFormat = resolveStripeCheckoutQuote({
      kind: 'book',
      bookSlug: 'der-manuskript-kompass', // paperback & ebook only
      bookFormat: 'hardcover',
    });
    assert.equal(unavailableFormat.ok, false);
  });

  it('computes editorial quotes with itemized cover and 1:1 mentoring add-ons', () => {
    const res = resolveStripeCheckoutQuote({
      kind: 'editorial',
      serviceTier: 'standard',
      wordCount: 20000,
      language: 'de',
      express: false,
      includeCover: true,
      includeMentoring: true,
      locale: 'de',
    });

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.quote.lineItems.length, 3);
      assert.equal(res.quote.lineItems[1].unitAmountCents, 29000);
      assert.equal(res.quote.lineItems[2].unitAmountCents, 18000);
      const sum = res.quote.lineItems.reduce((acc, li) => acc + li.unitAmountCents, 0);
      assert.equal(res.quote.totalCents, sum);
    }
  });

  it('computes fixed studio fees for cover design, editing courses, and real-voice audiobooks', () => {
    const cover = resolveStripeCheckoutQuote({
      kind: 'cover',
      coverScope: 'printBundle',
      locale: 'en',
    });
    assert.equal(cover.ok, true);
    if (cover.ok) assert.equal(cover.quote.totalEur, 340);

    const course = resolveStripeCheckoutQuote({
      kind: 'course',
      courseFormat: 'mentoredCohort',
      locale: 'en',
    });
    assert.equal(course.ok, true);
    if (course.ok) assert.equal(course.quote.totalEur, 980);

    const audio = resolveStripeCheckoutQuote({
      kind: 'audiobook',
      audiobookScope: 'fullBook',
      locale: 'en',
    });
    assert.equal(audio.ok, true);
    if (audio.ok) assert.equal(audio.quote.totalEur, 1890);
  });

  it('validates Author Dashboard order metadata strictly and computes authoritative total', () => {
    const valid = resolveStripeCheckoutQuote({
      kind: 'dashboard_order',
      orderId: 'ord_abc123',
      orderNumber: 'RP-2026-2401',
      manuscriptTitle: 'Winter Light Over the Alster',
      serviceTier: 'cover',
      wordCount: 4200,
      language: 'en',
    });
    assert.equal(valid.ok, true);
    if (valid.ok) {
      assert.equal(valid.quote.totalEur, 340);
      assert.equal(valid.quote.metadata.orderId, 'ord_abc123');
      assert.equal(valid.quote.safeReturnPath, '/dashboard');
    }

    const invalidId = resolveStripeCheckoutQuote({
      kind: 'dashboard_order',
      orderId: '../evil/path',
      orderNumber: 'RP-2026-2401',
      manuscriptTitle: 'Test',
      serviceTier: 'standard',
      wordCount: 10000,
      language: 'en',
    });
    assert.equal(invalidId.ok, false);
  });

  it('blocks open redirects, validates Stripe session IDs, and verifies checkout.stripe.com URLs', () => {
    assert.equal(sanitizeReturnPath('https://evil.example/phish'), '/');
    assert.equal(sanitizeReturnPath('//evil.example/phish'), '/');
    assert.equal(sanitizeReturnPath('/books/non-existent'), '/');
    assert.equal(sanitizeReturnPath('/dashboard'), '/dashboard');
    assert.equal(
      sanitizeReturnPath('/books/die-stille-der-elbmuendung'),
      '/books/die-stille-der-elbmuendung'
    );

    assert.equal(isValidStripeSessionId('cs_test_a1B2c3D4e5F6'), true);
    assert.equal(isValidStripeSessionId('cs_live_9876543210'), true);
    assert.equal(isValidStripeSessionId('invalid_session'), false);
    assert.equal(isValidStripeSessionId('cs_test_../../etc/passwd'), false);

    assert.equal(
      isTrustedStripeCheckoutUrl('https://checkout.stripe.com/c/pay/cs_test_123'),
      true
    );
    assert.equal(isTrustedStripeCheckoutUrl('javascript:alert(1)'), false);
    assert.equal(isTrustedStripeCheckoutUrl('https://evil.example/stripe'), false);
  });
});
