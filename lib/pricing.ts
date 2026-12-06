import type {
  AudiobookPackageId,
  CourseFormatId,
  CoverPackageId,
  InquiryServiceId,
  ManuscriptLanguage,
  ServiceTierId,
} from './i18n/types';

export interface PricingTierConfig {
  id: ServiceTierId;
  ratePer1000WordsEur: number;
  minFeeEur: number;
  wordsPerDay: number;
  minDays: number;
}

export const PRICING_TIERS: Record<ServiceTierId, PricingTierConfig> = {
  basic: {
    id: 'basic',
    ratePer1000WordsEur: 14,
    minFeeEur: 49,
    wordsPerDay: 9000,
    minDays: 2,
  },
  standard: {
    id: 'standard',
    ratePer1000WordsEur: 26,
    minFeeEur: 89,
    wordsPerDay: 5500,
    minDays: 4,
  },
  premium: {
    id: 'premium',
    ratePer1000WordsEur: 42,
    minFeeEur: 195,
    wordsPerDay: 3500,
    minDays: 7,
  },
};

export interface CoverPackageConfig {
  id: CoverPackageId;
  priceEur: number;
  deliveryDays: number;
}

export const COVER_PACKAGES: Record<CoverPackageId, CoverPackageConfig> = {
  ebook: {
    id: 'ebook',
    priceEur: 190,
    deliveryDays: 5,
  },
  printBundle: {
    id: 'printBundle',
    priceEur: 340,
    deliveryDays: 7,
  },
  fullEdition: {
    id: 'fullEdition',
    priceEur: 490,
    deliveryDays: 9,
  },
};

export interface CoursePackageConfig {
  id: CourseFormatId;
  priceEur: number;
  weeks: number;
}

export const COURSE_PACKAGES: Record<CourseFormatId, CoursePackageConfig> = {
  selfEdit: {
    id: 'selfEdit',
    priceEur: 290,
    weeks: 4,
  },
  proCourse: {
    id: 'proCourse',
    priceEur: 640,
    weeks: 8,
  },
  mentoredCohort: {
    id: 'mentoredCohort',
    priceEur: 980,
    weeks: 12,
  },
};

export interface AudiobookPackageConfig {
  id: AudiobookPackageId;
  priceEur: number;
  deliveryDays: number;
}

export const AUDIOBOOK_PACKAGES: Record<AudiobookPackageId, AudiobookPackageConfig> = {
  sample: {
    id: 'sample',
    priceEur: 240,
    deliveryDays: 4,
  },
  novella: {
    id: 'novella',
    priceEur: 890,
    deliveryDays: 10,
  },
  fullBook: {
    id: 'fullBook',
    priceEur: 1890,
    deliveryDays: 18,
  },
};

export const COVER_BUNDLE_ADDON_EUR = 290;
export const PERSONAL_MENTORING_ADDON_EUR = 180;

export interface EstimateInput {
  wordCount: number;
  tier: ServiceTierId;
  language: ManuscriptLanguage;
  express: boolean;
  includeCover?: boolean;
  includeMentoring?: boolean;
}

export interface EstimateResult {
  clampedWords: number;
  normPages: number;
  discountPercent: number;
  coverAddonEur: number;
  mentoringAddonEur: number;
  minPriceEur: number;
  maxPriceEur: number;
  minDays: number;
  maxDays: number;
}

export function clampWordCount(words: number): number {
  if (!Number.isFinite(words) || words < 500) return 500;
  if (words > 200000) return 200000;
  return Math.round(words);
}

/**
 * German publishing standard: 1 Normseite ≈ 1,500 characters ≈ 250 words.
 */
export function calculateNormPages(words: number): number {
  return Math.max(1, Math.round(clampWordCount(words) / 250));
}

export function getVolumeDiscountPercent(words: number): number {
  if (words >= 80000) return 12;
  if (words >= 50000) return 8;
  if (words >= 30000) return 5;
  return 0;
}

export function calculateEditorialEstimate(input: EstimateInput): EstimateResult {
  const clampedWords = clampWordCount(input.wordCount);
  const config = PRICING_TIERS[input.tier];
  const discountPercent = getVolumeDiscountPercent(clampedWords);

  // Subtle +5% adjustment for bilingual English complexity if applicable, kept transparent
  const languageMultiplier = input.language === 'en' ? 1.05 : 1.0;
  const expressMultiplier = input.express ? 1.3 : 1.0;
  const discountMultiplier = 1 - discountPercent / 100;

  const rawBase =
    (clampedWords / 1000) *
    config.ratePer1000WordsEur *
    languageMultiplier *
    discountMultiplier *
    expressMultiplier;

  const basePrice = Math.max(config.minFeeEur * expressMultiplier, rawBase);
  const coverAddonEur = input.includeCover ? COVER_BUNDLE_ADDON_EUR : 0;
  const mentoringAddonEur = input.includeMentoring ? PERSONAL_MENTORING_ADDON_EUR : 0;
  const addonsTotal = coverAddonEur + mentoringAddonEur;
  const minPriceEur = Math.round(basePrice / 5) * 5 + addonsTotal;
  const maxPriceEur = Math.round((basePrice * 1.12) / 5) * 5 + addonsTotal;

  const baseDays = Math.max(
    config.minDays,
    Math.ceil(clampedWords / config.wordsPerDay) + 1
  );
  const adjustedDays = input.express
    ? Math.max(2, Math.ceil(baseDays * 0.65))
    : baseDays;

  return {
    clampedWords,
    normPages: calculateNormPages(clampedWords),
    discountPercent,
    coverAddonEur,
    mentoringAddonEur,
    minPriceEur,
    maxPriceEur: Math.max(minPriceEur + 10, maxPriceEur),
    minDays: adjustedDays,
    maxDays: adjustedDays + (adjustedDays >= 8 ? 3 : 2),
  };
}

export interface InquiryFormValues {
  name: string;
  email: string;
  tier: InquiryServiceId;
  wordCount: string;
  language: ManuscriptLanguage;
  message: string;
  requestNda: boolean;
}

export interface InquiryValidationErrors {
  name?: 'nameRequired';
  email?: 'emailInvalid';
  wordCount?: 'wordCountInvalid';
  message?: 'messageTooShort';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiryForm(values: InquiryFormValues): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'nameRequired';
  }

  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'emailInvalid';
  }

  const trimmedWords = values.wordCount.trim();
  const isWordCountOptional =
    values.tier === 'cover' ||
    values.tier === 'course' ||
    values.tier === 'audiobook' ||
    values.tier === 'ai_skill';
  if (!isWordCountOptional || trimmedWords.length > 0) {
    const parsedWords = Number(trimmedWords);
    if (!Number.isFinite(parsedWords) || parsedWords < 250 || parsedWords > 300000) {
      errors.wordCount = 'wordCountInvalid';
    }
  }

  if (values.message.trim().length < 15) {
    errors.message = 'messageTooShort';
  }

  return errors;
}

export const SERVICE_QUERY_SLUGS: Record<InquiryServiceId, string> = {
  basic: 'proofreading',
  standard: 'copy-editing',
  premium: 'developmental-editing',
  cover: 'book-cover',
  course: 'editing-course',
  audiobook: 'audiobook',
  ai_skill: 'platform-skill',
};

const SLUG_TO_TIER: Record<string, InquiryServiceId> = {
  proofreading: 'basic',
  basic: 'basic',
  'copy-editing': 'standard',
  standard: 'standard',
  'developmental-editing': 'premium',
  premium: 'premium',
  'book-cover': 'cover',
  cover: 'cover',
  'editing-course': 'course',
  course: 'course',
  audiobook: 'audiobook',
  'audiobook-production': 'audiobook',
  'platform-skill': 'ai_skill',
  ai_skill: 'ai_skill',
  skill: 'ai_skill',
};

export function buildBookingHref(input: EstimateInput, estimate?: EstimateResult): string {
  const params = new URLSearchParams();
  params.set('service', SERVICE_QUERY_SLUGS[input.tier]);
  params.set('words', String(clampWordCount(input.wordCount)));
  params.set('lang', input.language);
  if (input.express) {
    params.set('express', '1');
  }
  if (input.includeCover) {
    params.set('cover', '1');
  }
  if (input.includeMentoring) {
    params.set('mentoring', '1');
  }
  if (estimate) {
    params.set('estimate', `${estimate.minPriceEur}-${estimate.maxPriceEur}`);
  }
  return `/?${params.toString()}#contact`;
}

export interface ParsedBookingQuery {
  tier?: InquiryServiceId;
  wordCount?: number;
  language?: ManuscriptLanguage;
  express?: boolean;
  includeCover?: boolean;
  includeMentoring?: boolean;
}

export function parseBookingQuery(search: string): ParsedBookingQuery | null {
  const params = new URLSearchParams(search);
  const rawService = params.get('service');
  const rawWords = params.get('words');
  const rawLang = params.get('lang');
  const rawExpress = params.get('express');
  const rawCover = params.get('cover');
  const rawMentoring = params.get('mentoring');

  if (!rawService && !rawWords && !rawLang && !rawExpress && !rawCover && !rawMentoring) {
    return null;
  }

  const parsed: ParsedBookingQuery = {};
  if (rawService && SLUG_TO_TIER[rawService.toLowerCase()]) {
    parsed.tier = SLUG_TO_TIER[rawService.toLowerCase()];
  }
  if (rawWords) {
    const n = Number(rawWords);
    if (Number.isFinite(n) && n >= 250) {
      parsed.wordCount = clampWordCount(n);
    }
  }
  if (rawLang === 'de' || rawLang === 'en') {
    parsed.language = rawLang;
  }
  if (rawExpress === '1' || rawExpress === 'true') {
    parsed.express = true;
  }
  if (rawCover === '1' || rawCover === 'true') {
    parsed.includeCover = true;
  }
  if (rawMentoring === '1' || rawMentoring === 'true') {
    parsed.includeMentoring = true;
  }
  return parsed;
}

