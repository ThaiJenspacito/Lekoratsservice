import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLATFORM_PRICING_TIERS,
  PLATFORM_SKILLS,
  SKILL_CATEGORY_ORDER,
  filterPlatformSkills,
  getPlatformSkillById,
  isValidPlatformPricingTier,
} from './skills';

test('PLATFORM_SKILLS contains all 19 mind-map skills across 4 categories', () => {
  assert.equal(PLATFORM_SKILLS.length, 19);
  assert.equal(SKILL_CATEGORY_ORDER.length, 4);

  const editingSkills = filterPlatformSkills('automated_editing');
  const psychoSkills = filterPlatformSkills('psychoanalysis_mentoring');
  const audioSkills = filterPlatformSkills('audio_media');
  const archSkills = filterPlatformSkills('architecture_edge');

  assert.equal(editingSkills.length, 6);
  assert.equal(psychoSkills.length, 5);
  assert.equal(audioSkills.length, 4);
  assert.equal(archSkills.length, 4);
  assert.equal(filterPlatformSkills('all').length, 19);
});

test('PLATFORM_PRICING_TIERS matches mind-map EUR pricing (25€, 20€, 5–10€)', () => {
  assert.equal(PLATFORM_PRICING_TIERS.subscription.priceEur, 25);
  assert.equal(PLATFORM_PRICING_TIERS.topup.priceEur, 20);
  assert.equal(PLATFORM_PRICING_TIERS.singleUpload.minPriceEur, 5);
  assert.equal(PLATFORM_PRICING_TIERS.singleUpload.maxPriceEur, 10);
  assert.equal(PLATFORM_PRICING_TIERS.singleUpload.priceEur, 10);
});

test('getPlatformSkillById and isValidPlatformPricingTier validate inputs cleanly', () => {
  const superPrompt = getPlatformSkillById('super_prompts_300k');
  assert.ok(superPrompt);
  assert.equal(superPrompt.tokenCapacity, 300000);
  assert.equal(superPrompt.category, 'architecture_edge');

  assert.equal(getPlatformSkillById('non_existent'), undefined);
  assert.equal(isValidPlatformPricingTier('subscription'), true);
  assert.equal(isValidPlatformPricingTier('topup'), true);
  assert.equal(isValidPlatformPricingTier('singleUpload'), true);
  assert.equal(isValidPlatformPricingTier('hacked_tier'), false);
});
