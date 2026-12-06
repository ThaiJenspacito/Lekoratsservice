import type {
  PlatformPricingTierId,
  PlatformSkillCategoryId,
  PlatformSkillId,
} from './i18n/types';

export interface PlatformSkillSpec {
  id: PlatformSkillId;
  category: PlatformSkillCategoryId;
  index: string;
  tokenCapacity: number;
  analysisPasses: number;
  recommendedPricingTier: PlatformPricingTierId;
  defaultPriceEur: number;
}

export interface PlatformPricingTierSpec {
  id: PlatformPricingTierId;
  priceEur: number;
  minPriceEur: number;
  maxPriceEur: number;
  billingMode: 'subscription' | 'topup' | 'single_upload';
}

export const PLATFORM_PRICING_TIERS: Record<
  PlatformPricingTierId,
  PlatformPricingTierSpec
> = {
  subscription: {
    id: 'subscription',
    priceEur: 25,
    minPriceEur: 25,
    maxPriceEur: 25,
    billingMode: 'subscription',
  },
  topup: {
    id: 'topup',
    priceEur: 20,
    minPriceEur: 20,
    maxPriceEur: 20,
    billingMode: 'topup',
  },
  singleUpload: {
    id: 'singleUpload',
    priceEur: 10,
    minPriceEur: 5,
    maxPriceEur: 10,
    billingMode: 'single_upload',
  },
};

export const PLATFORM_SKILLS: readonly PlatformSkillSpec[] = [
  // 1. Automatisiertes Lektorat
  {
    id: 'comma_code_revision',
    category: 'automated_editing',
    index: '01',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'singleUpload',
    defaultPriceEur: 10,
  },
  {
    id: 'multi_pass_theory',
    category: 'automated_editing',
    index: '02',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'perspective_shift',
    category: 'automated_editing',
    index: '03',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'topup',
    defaultPriceEur: 20,
  },
  {
    id: 'dialogicity_anti_monocausal',
    category: 'automated_editing',
    index: '04',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'topup',
    defaultPriceEur: 20,
  },
  {
    id: 'turning_points_asymmetry',
    category: 'automated_editing',
    index: '05',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'unsparing_text_analysis',
    category: 'automated_editing',
    index: '06',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'singleUpload',
    defaultPriceEur: 10,
  },

  // 2. Psychoanalyse & Mentoring
  {
    id: 'intake_assessment',
    category: 'psychoanalysis_mentoring',
    index: '07',
    tokenCapacity: 300000,
    analysisPasses: 2,
    recommendedPricingTier: 'singleUpload',
    defaultPriceEur: 10,
  },
  {
    id: 'rapid_life_analysis',
    category: 'psychoanalysis_mentoring',
    index: '08',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'topup',
    defaultPriceEur: 20,
  },
  {
    id: 'voice_message_audio',
    category: 'psychoanalysis_mentoring',
    index: '09',
    tokenCapacity: 300000,
    analysisPasses: 2,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'personal_growth_milestones',
    category: 'psychoanalysis_mentoring',
    index: '10',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'therapist_efficiency',
    category: 'psychoanalysis_mentoring',
    index: '11',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },

  // 3. Audio- und Medienprodukte
  {
    id: 'auto_audiobooks_podcasts',
    category: 'audio_media',
    index: '12',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'tts_stt_pipeline',
    category: 'audio_media',
    index: '13',
    tokenCapacity: 300000,
    analysisPasses: 2,
    recommendedPricingTier: 'topup',
    defaultPriceEur: 20,
  },
  {
    id: 'voice_avatars',
    category: 'audio_media',
    index: '14',
    tokenCapacity: 300000,
    analysisPasses: 2,
    recommendedPricingTier: 'topup',
    defaultPriceEur: 20,
  },
  {
    id: 'comic_book_generation',
    category: 'audio_media',
    index: '15',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },

  // 4. Super-Prompts, Skills & Architektur
  {
    id: 'super_prompts_300k',
    category: 'architecture_edge',
    index: '16',
    tokenCapacity: 300000,
    analysisPasses: 5,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'code_theory_use_cases',
    category: 'architecture_edge',
    index: '17',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'topup',
    defaultPriceEur: 20,
  },
  {
    id: 'beyond_standard_llm',
    category: 'architecture_edge',
    index: '18',
    tokenCapacity: 300000,
    analysisPasses: 4,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
  {
    id: 'cloud_hetzner_git',
    category: 'architecture_edge',
    index: '19',
    tokenCapacity: 300000,
    analysisPasses: 3,
    recommendedPricingTier: 'subscription',
    defaultPriceEur: 25,
  },
] as const;

export const SKILL_CATEGORY_ORDER: readonly PlatformSkillCategoryId[] = [
  'automated_editing',
  'psychoanalysis_mentoring',
  'audio_media',
  'architecture_edge',
] as const;

export const PRICING_TIER_ORDER: readonly PlatformPricingTierId[] = [
  'subscription',
  'topup',
  'singleUpload',
] as const;

export function filterPlatformSkills(
  category: PlatformSkillCategoryId | 'all'
): PlatformSkillSpec[] {
  if (category === 'all') {
    return [...PLATFORM_SKILLS];
  }
  return PLATFORM_SKILLS.filter((skill) => skill.category === category);
}

export function getPlatformSkillById(
  skillId: string
): PlatformSkillSpec | undefined {
  return PLATFORM_SKILLS.find((s) => s.id === skillId);
}

export function isValidPlatformPricingTier(
  tier: unknown
): tier is PlatformPricingTierId {
  return (
    typeof tier === 'string' &&
    (PRICING_TIER_ORDER as readonly string[]).includes(tier)
  );
}
