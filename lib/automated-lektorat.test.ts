import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CREDIT_PACKAGES,
  CUSTOMER_SOLUTION_SKILLS,
  ONE_CLICK_RECIPES,
  PACKAGE_WORLDS,
  PRICING_CONFIG,
  calculateCustomerSkillCost,
  calculateNormPagesForWords,
  calculateSelectionSummary,
  countWordsInPlainText,
  formatDeCredits,
  formatDeEuro,
  recommendCreditPackageForDeficit,
  validateStartConfiguration,
} from './automated-lektorat';

test('PRICING_CONFIG & norm-page math follow 1 EUR = 10 Credits and 250 words per page', () => {
  assert.equal(PRICING_CONFIG.creditsPerEuro, 10);
  assert.equal(PRICING_CONFIG.wordsPerNormPage, 250);
  assert.equal(PRICING_CONFIG.minOrderCredits, 35);
  assert.equal(PRICING_CONFIG.minOrderEur, 3.5);
  assert.equal(PRICING_CONFIG.initialWalletCredits, 120);

  assert.equal(calculateNormPagesForWords(2000), 8);
  assert.equal(calculateNormPagesForWords(4250), 17);
  assert.equal(calculateNormPagesForWords(75000), 300);
  assert.equal(calculateNormPagesForWords(10), 1);

  assert.equal(formatDeEuro(14.8), '14,80 €');
  assert.equal(formatDeCredits(2300), '2.300');
});

test('CREDIT_PACKAGES match exact specification (290 / 850 / 2.300 Credits)', () => {
  assert.equal(CREDIT_PACKAGES.length, 3);
  assert.deepEqual(
    CREDIT_PACKAGES.map((p) => ({
      id: p.id,
      priceEur: p.priceEur,
      credits: p.credits,
      bonusCredits: p.bonusCredits,
    })),
    [
      {
        id: 'kapitel-pruefstand',
        priceEur: 29,
        credits: 290,
        bonusCredits: 0,
      },
      {
        id: 'roman-werkstatt',
        priceEur: 79,
        credits: 850,
        bonusCredits: 60,
      },
      {
        id: 'rohbau-zur-buchreife',
        priceEur: 199,
        credits: 2300,
        bonusCredits: 310,
      },
    ]
  );
});

test('all 10 customer solution skills compute exact live credits and EUR', () => {
  assert.equal(CUSTOMER_SOLUTION_SKILLS.length, 10);

  // Skill 1 tiered by normPages: <=50 -> 90 Cr, 51..200 -> 190 Cr, >200 -> 290 Cr
  assert.equal(calculateCustomerSkillCost(1, 4250).credits, 90); // 17 pages
  assert.equal(calculateCustomerSkillCost(1, 25000).credits, 190); // 100 pages
  assert.equal(calculateCustomerSkillCost(1, 75000).credits, 290); // 300 pages

  // Skill 2 flat 50 Cr (5,00 €)
  assert.equal(calculateCustomerSkillCost(2, 4250).credits, 50);

  // Skill 3: 0.40 € per normPage (17 * 4 = 68 Cr / 6,80 €)
  const s3 = calculateCustomerSkillCost(3, 4250);
  assert.equal(s3.credits, 68);
  assert.equal(s3.displayEur, 6.8);

  // Skill 4: 2.50 € per 1,000 words (4.25 * 25 = 106.25 -> Math.ceil = 107 Cr)
  assert.equal(calculateCustomerSkillCost(4, 4250).credits, 107);
  assert.equal(calculateCustomerSkillCost(4, 2000).credits, 50);

  // Skill 5: 2.00 € per 1,000 words (4.25 * 20 = 85 Cr / 8,50 €)
  assert.equal(calculateCustomerSkillCost(5, 4250).credits, 85);

  // Skill 6: 7.00 € base + 0.50 € per 1,000 words (70 + 4.25 * 5 = 91.25 -> 92 Cr)
  assert.equal(calculateCustomerSkillCost(6, 4250).credits, 92);

  // Skill 7: 0.80 € per normPage (17 * 8 = 136 Cr)
  assert.equal(calculateCustomerSkillCost(7, 4250).credits, 136);

  // Skill 8: 0.60 € per normPage (17 * 6 = 102 Cr)
  assert.equal(calculateCustomerSkillCost(8, 4250).credits, 102);

  // Skill 9: 0.60 € per 1,000 words (4.25 * 6 = 25.5 -> 26 Cr)
  assert.equal(calculateCustomerSkillCost(9, 4250).credits, 26);

  // Skill 10: 3.00 € per 1,000 words (4.25 * 30 = 127.5 -> 128 Cr)
  assert.equal(calculateCustomerSkillCost(10, 4250).credits, 128);
});

test('cold-start minimum order protection (35 Credits / 3,50 €) and wallet deficit work', () => {
  // Very short manuscript (500 words = 2 normPages) with only Skill 3 (2 * 4 = 8 Cr) -> clamped to 35 Cr
  const shortSummary = calculateSelectionSummary(500, [3], 120);
  assert.equal(shortSummary.rawSubtotalCredits, 8);
  assert.equal(shortSummary.minOrderApplied, true);
  assert.equal(shortSummary.finalCredits, 35);
  assert.equal(shortSummary.finalEur, 3.5);
  assert.equal(shortSummary.hasSufficientCredits, true);
  assert.equal(shortSummary.remainingCreditsAfterRun, 85);

  // Recipe 2 ([3, 5, 8]) at 4,250 words: 68 + 85 + 102 = 255 Credits > 120 wallet credits
  const recipe2 = ONE_CLICK_RECIPES.find((r) => r.id === 'kapitel-packender')!;
  assert.deepEqual(recipe2.skills, [3, 5, 8]);
  const summary = calculateSelectionSummary(4250, recipe2.skills, 120);
  assert.equal(summary.minOrderApplied, false);
  assert.equal(summary.finalCredits, 255);
  assert.equal(summary.hasSufficientCredits, false);
  assert.equal(summary.missingCredits, 135);
  assert.equal(
    recommendCreditPackageForDeficit(summary.missingCredits).id,
    'kapitel-pruefstand'
  );
});

test('validateStartConfiguration enforces Laber-Schutz mandatory fields and 300-char limit', () => {
  const invalid = validateStartConfiguration({
    textType: '',
    interventionDepth: '',
    focusWish: 'x'.repeat(305),
    email: 'invalid-email',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.textType);
  assert.ok(invalid.errors.interventionDepth);
  assert.ok(invalid.errors.focusWish);
  assert.ok(invalid.errors.email);

  const valid = validateStartConfiguration({
    textType: 'roman_genre',
    interventionDepth: 'spuerbar',
    focusWish: 'Bitte Fokus auf Hauptfigur Mara und Dialogspannung.',
    email: 'autorin@beispiel.de',
  });
  assert.equal(valid.valid, true);
});

test('countWordsInPlainText and PACKAGE_WORLDS cover all 3 A-B-C fixed worlds', () => {
  assert.equal(countWordsInPlainText('  Ein   kurzer\nText mit sechs Wörtern. '), 6);
  assert.equal(PACKAGE_WORLDS.length, 3);
  assert.deepEqual(
    PACKAGE_WORLDS.map((w) => w.offers.map((o) => o.priceEur)),
    [
      [15, 25, 45],
      [59, 95, 169],
      [290, 590, 890],
    ]
  );
});
