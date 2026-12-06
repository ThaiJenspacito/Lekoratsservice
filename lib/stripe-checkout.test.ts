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

    const skillSub = resolveStripeCheckoutQuote({
      kind: 'platform_skill',
      pricingTier: 'subscription',
      skillId: 'super_prompts_300k',
      locale: 'de',
    });
    assert.equal(skillSub.ok, true);
    if (skillSub.ok) {
      assert.equal(skillSub.quote.totalEur, 25);
      assert.equal(skillSub.quote.metadata.skillId, 'super_prompts_300k');
      assert.equal(skillSub.quote.metadata.pricingTier, 'subscription');
    }

    const skillTopup = resolveStripeCheckoutQuote({
      kind: 'platform_skill',
      pricingTier: 'topup',
      locale: 'en',
    });
    assert.equal(skillTopup.ok, true);
    if (skillTopup.ok) assert.equal(skillTopup.quote.totalEur, 20);

    const skillSingle = resolveStripeCheckoutQuote({
      kind: 'platform_skill',
      pricingTier: 'singleUpload',
      skillId: 'comma_code_revision',
      locale: 'de',
    });
    assert.equal(skillSingle.ok, true);
    if (skillSingle.ok) assert.equal(skillSingle.quote.totalEur, 10);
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
    assert.equal(sanitizeReturnPath('/shop'), '/shop');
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

  it('computes authoritative multi-item shop_cart quotes and ignores tampered payloads', () => {
    const res = resolveStripeCheckoutQuote({
      kind: 'shop_cart',
      items: [
        { productId: 'shop-book-1', variantId: 'hardcover', quantity: 2 },
        { productId: 'shop-platform-quota-pass', variantId: 'subscription', quantity: 1 },
      ],
      locale: 'de',
      returnPath: '/shop',
      totalEur: 1,
    } as unknown);

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.quote.totalEur, 73);
      assert.equal(res.quote.totalCents, 7300);
      assert.equal(res.quote.hasPhysicalItems, true);
      assert.equal(res.quote.safeReturnPath, '/shop');
      assert.equal(res.quote.lineItems.length, 2);
      assert.equal(res.quote.metadata.itemKind, 'shop_cart');
    }

    const emptyRes = resolveStripeCheckoutQuote({
      kind: 'shop_cart',
      items: [{ productId: 'unknown', variantId: 'none', quantity: 1 }],
    });
    assert.equal(emptyRes.ok, false);
  });

  it('computes authoritative quotes for wallet_topup packages and fixed_world_offer packages', () => {
    const walletRes = resolveStripeCheckoutQuote({
      kind: 'wallet_topup',
      packageId: 'roman-werkstatt',
      locale: 'de',
    });
    assert.equal(walletRes.ok, true);
    if (walletRes.ok) {
      assert.equal(walletRes.quote.totalEur, 79);
      assert.equal(walletRes.quote.totalCents, 7900);
      assert.equal(walletRes.quote.metadata.credits, '850');
    }

    const worldRes = resolveStripeCheckoutQuote({
      kind: 'fixed_world_offer',
      offerId: 'world-c-rohstoff-zum-referenzbuch',
      locale: 'de',
    });
    assert.equal(worldRes.ok, true);
    if (worldRes.ok) {
      assert.equal(worldRes.quote.totalEur, 590);
      assert.equal(worldRes.quote.totalCents, 59000);
      assert.equal(worldRes.quote.metadata.worldId, 'world-c');
    }
  });
});
