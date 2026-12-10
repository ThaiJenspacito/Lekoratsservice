import assert from 'node:assert/strict';
import test from 'node:test';
import seedServices from '../db/lektorat-services.seed.json';
import {
  LEKTORAT_SERVICE_CATEGORIES,
  calculateNormPagesFromChars,
  calculateServiceTotal,
  isLektoratCategory,
  isValidUuid,
  validateServiceUpdatePayload,
} from './lektorat-services.ts';

test('JSON seed contains exactly 20 Lektorat services across all 4 categories', () => {
  assert.equal(seedServices.length, 20);

  const orders = new Set(seedServices.map((s) => s.sort_order));
  assert.equal(orders.size, 20);
  for (let i = 1; i <= 20; i += 1) {
    assert.ok(orders.has(i), `Missing sort_order ${i}`);
  }

  for (const cat of LEKTORAT_SERVICE_CATEGORIES) {
    const inCat = seedServices.filter((s) => s.category === cat);
    assert.ok(inCat.length > 0, `Category ${cat} should have services`);
  }

  for (const svc of seedServices) {
    assert.ok(isLektoratCategory(svc.category));
    assert.ok(svc.title.length >= 3);
    assert.ok(svc.hook.length >= 5);
    assert.ok(svc.description.length >= 10);
    assert.ok(Array.isArray(svc.features) && svc.features.length >= 2);
    assert.ok(svc.price_classic > svc.price_ai_hybrid);
    assert.equal(svc.is_active, true);
  }
});

test('Normseiten calculator divides charCount by 1500 rounded up with minimum 1', () => {
  assert.equal(calculateNormPagesFromChars(0), 1);
  assert.equal(calculateNormPagesFromChars(1500), 1);
  assert.equal(calculateNormPagesFromChars(1501), 2);
  assert.equal(calculateNormPagesFromChars(45000), 30);
});

test('calculateServiceTotal switches between Klassisch and KI-Hybrid and handles Pauschal', () => {
  const perPage = calculateServiceTotal(
    {
      billing_unit: 'Pro Normseite',
      price_classic: 6.9,
      price_ai_hybrid: 3.9,
    },
    45000,
    'classic'
  );
  assert.equal(perPage.normPages, 30);
  assert.equal(perPage.totalPrice, 207);

  const perPageHybrid = calculateServiceTotal(
    {
      billing_unit: 'Pro Normseite',
      price_classic: 6.9,
      price_ai_hybrid: 3.9,
    },
    45000,
    'ai_hybrid'
  );
  assert.equal(perPageHybrid.totalPrice, 117);
  assert.equal(perPageHybrid.savingsEur, 90);

  const flat = calculateServiceTotal(
    {
      billing_unit: 'Pauschal',
      price_classic: 189,
      price_ai_hybrid: 99,
    },
    150000,
    'ai_hybrid'
  );
  assert.equal(flat.isFlatFee, true);
  assert.equal(flat.totalPrice, 99);
});

test('validateServiceUpdatePayload validates prices, text lengths, and UUIDs strictly', () => {
  assert.equal(isValidUuid('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isValidUuid('not-a-uuid'), false);

  const valid = validateServiceUpdatePayload({
    price_classic: 7.5,
    price_ai_hybrid: 4.2,
    title: 'Roman-Inhaltslektorat Plus',
  });
  assert.equal(valid.ok, true);

  const invalidPrice = validateServiceUpdatePayload({
    price_classic: -5,
  });
  assert.equal(invalidPrice.ok, false);

  const invalidEmpty = validateServiceUpdatePayload({});
  assert.equal(invalidEmpty.ok, false);
});
