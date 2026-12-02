import type {
  BookCategoryId,
  InquiryServiceId,
  ManuscriptLanguage,
} from './i18n/types';
import {
  AUDIOBOOK_PACKAGES,
  COVER_PACKAGES,
  calculateEditorialEstimate,
  clampWordCount,
} from './pricing';

export type ManuscriptStatus =
  | 'submitted'
  | 'in_review'
  | 'editing'
  | 'revision_ready'
  | 'completed';

export type ManuscriptServiceTier =
  | 'basic'
  | 'standard'
  | 'premium'
  | 'cover'
  | 'audiobook';

export type OrderStatus = 'pending' | 'in_progress' | 'delivered' | 'cancelled';

export type PaymentChannel = 'direct_invoice' | 'fiverr' | 'stripe';

export interface ManuscriptRecord {
  id: string;
  ownerId: string;
  title: string;
  genre: BookCategoryId;
  language: ManuscriptLanguage;
  serviceTier: ManuscriptServiceTier;
  wordCount: number;
  status: ManuscriptStatus;
  progressPercent: number;
  draftVersion: string;
  fileName: string;
  notes: string;
  ndaRequested: boolean;
  targetDeliveryDate: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface ServiceOrderRecord {
  id: string;
  ownerId: string;
  orderNumber: string;
  manuscriptId: string;
  manuscriptTitle: string;
  serviceTier: InquiryServiceId;
  wordCount: number;
  amountEur: number;
  currency: 'EUR';
  status: OrderStatus;
  paymentChannel: PaymentChannel;
  estimatedDeliveryDate: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface ManuscriptFormInput {
  title: string;
  genre: BookCategoryId;
  language: ManuscriptLanguage;
  serviceTier: ManuscriptServiceTier;
  wordCount: number;
  draftVersion: string;
  fileName: string;
  notes: string;
  ndaRequested: boolean;
  targetDeliveryDate: string;
}

export interface ValidatedManuscriptPayload {
  title: string;
  genre: BookCategoryId;
  language: ManuscriptLanguage;
  serviceTier: ManuscriptServiceTier;
  wordCount: number;
  draftVersion: string;
  fileName: string;
  notes: string;
  ndaRequested: boolean;
  targetDeliveryDate: string;
}

export interface DashboardSummary {
  activeProjects: number;
  completedProjects: number;
  totalWordsInPipeline: number;
  totalOrderCount: number;
  totalSpendEur: number;
  averageProgressPercent: number;
}

export const MANUSCRIPT_STAGES: readonly ManuscriptStatus[] = [
  'submitted',
  'in_review',
  'editing',
  'revision_ready',
  'completed',
] as const;

const STAGE_PROGRESS: Record<ManuscriptStatus, number> = {
  submitted: 15,
  in_review: 35,
  editing: 65,
  revision_ready: 85,
  completed: 100,
};

const VALID_GENRES: readonly BookCategoryId[] = [
  'belletristik',
  'sachbuch',
  'ratgeber',
  'kurzgeschichten',
  'malbuecher',
  'comics',
];

const VALID_MANUSCRIPT_TIERS: readonly ManuscriptServiceTier[] = [
  'basic',
  'standard',
  'premium',
  'cover',
  'audiobook',
];

// Blueprint-synchronized limits (must stay identical to firebase-blueprint.json & firestore.rules)
export const BLUEPRINT_LIMITS = {
  titleMin: 2,
  titleMax: 140,
  draftVersionMin: 1,
  draftVersionMax: 40,
  fileNameMin: 1,
  fileNameMax: 160,
  notesMax: 1500,
  wordCountMin: 250,
  wordCountMax: 300000,
  amountMin: 1,
  amountMax: 50000,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  orderNumberPattern: /^[A-Z0-9-]+$/,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export function getProgressForStatus(status: ManuscriptStatus): number {
  return STAGE_PROGRESS[status];
}

export function getNextManuscriptStatus(
  current: ManuscriptStatus
): ManuscriptStatus | null {
  const idx = MANUSCRIPT_STAGES.indexOf(current);
  if (idx < 0 || idx >= MANUSCRIPT_STAGES.length - 1) return null;
  return MANUSCRIPT_STAGES[idx + 1];
}

export function formatIsoDatePlusDays(daysFromNow: number, baseDate = new Date()): string {
  const date = new Date(baseDate.getTime());
  date.setUTCDate(date.getUTCDate() + Math.max(1, Math.round(daysFromNow)));
  return date.toISOString().slice(0, 10);
}

export function estimateServiceOrderAmountEur(
  serviceTier: ManuscriptServiceTier,
  wordCount: number,
  language: ManuscriptLanguage = 'en'
): { amountEur: number; estimatedDays: number } {
  if (serviceTier === 'cover') {
    return {
      amountEur: COVER_PACKAGES.printBundle.priceEur,
      estimatedDays: COVER_PACKAGES.printBundle.deliveryDays,
    };
  }
  if (serviceTier === 'audiobook') {
    return {
      amountEur: AUDIOBOOK_PACKAGES.novella.priceEur,
      estimatedDays: AUDIOBOOK_PACKAGES.novella.deliveryDays,
    };
  }

  const estimate = calculateEditorialEstimate({
    wordCount: clampWordCount(wordCount),
    tier: serviceTier,
    language,
    express: false,
  });

  const midpoint = Math.round((estimate.minPriceEur + estimate.maxPriceEur) / 2);

  return {
    amountEur: Math.min(
      BLUEPRINT_LIMITS.amountMax,
      Math.max(BLUEPRINT_LIMITS.amountMin, midpoint)
    ),
    estimatedDays: estimate.maxDays,
  };
}

export function generateOrderNumber(seed?: number): string {
  const year = new Date().getUTCFullYear();
  const numeric =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % 9000 + 1000
      : Math.floor(1000 + Math.random() * 9000);
  return `RP-${year}-${numeric}`;
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'doc';
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}_${ts}_${rand}`.slice(0, 64);
}

export function validateManuscriptForm(input: ManuscriptFormInput): {
  valid: boolean;
  errors: Partial<Record<'title' | 'wordCount' | 'fileName' | 'targetDeliveryDate', string>>;
  payload?: ValidatedManuscriptPayload;
} {
  const errors: Partial<
    Record<'title' | 'wordCount' | 'fileName' | 'targetDeliveryDate', string>
  > = {};

  const cleanTitle = (input.title ?? '').trim().slice(0, BLUEPRINT_LIMITS.titleMax);
  if (cleanTitle.length < BLUEPRINT_LIMITS.titleMin) {
    errors.title = 'titleRequired';
  }

  const parsedWords = Math.round(Number(input.wordCount));
  if (
    !Number.isFinite(parsedWords) ||
    parsedWords < BLUEPRINT_LIMITS.wordCountMin ||
    parsedWords > BLUEPRINT_LIMITS.wordCountMax
  ) {
    errors.wordCount = 'wordCountInvalid';
  }

  const cleanFileName = (input.fileName ?? '')
    .trim()
    .slice(0, BLUEPRINT_LIMITS.fileNameMax);
  if (cleanFileName.length < BLUEPRINT_LIMITS.fileNameMin) {
    errors.fileName = 'fileNameRequired';
  }

  const cleanDate = (input.targetDeliveryDate ?? '').trim();
  if (!BLUEPRINT_LIMITS.datePattern.test(cleanDate)) {
    errors.targetDeliveryDate = 'dateInvalid';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const cleanGenre = VALID_GENRES.includes(input.genre)
    ? input.genre
    : 'belletristik';
  const cleanLanguage: ManuscriptLanguage =
    input.language === 'de' ? 'de' : 'en';
  const cleanTier = VALID_MANUSCRIPT_TIERS.includes(input.serviceTier)
    ? input.serviceTier
    : 'standard';
  const cleanVersion =
    (input.draftVersion ?? '').trim().slice(0, BLUEPRINT_LIMITS.draftVersionMax) ||
    'v1.0';
  const cleanNotes = (input.notes ?? '').trim().slice(0, BLUEPRINT_LIMITS.notesMax);

  return {
    valid: true,
    errors: {},
    payload: {
      title: cleanTitle,
      genre: cleanGenre,
      language: cleanLanguage,
      serviceTier: cleanTier,
      wordCount: parsedWords,
      draftVersion: cleanVersion,
      fileName: cleanFileName,
      notes: cleanNotes,
      ndaRequested: Boolean(input.ndaRequested),
      targetDeliveryDate: cleanDate,
    },
  };
}

export function computeDashboardSummary(
  manuscripts: ManuscriptRecord[],
  orders: ServiceOrderRecord[]
): DashboardSummary {
  const activeProjects = manuscripts.filter((m) => m.status !== 'completed').length;
  const completedProjects = manuscripts.filter((m) => m.status === 'completed').length;
  const totalWordsInPipeline = manuscripts.reduce((sum, m) => sum + m.wordCount, 0);
  const nonCancelledOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalSpendEur = nonCancelledOrders.reduce((sum, o) => sum + o.amountEur, 0);
  const averageProgressPercent =
    manuscripts.length > 0
      ? Math.round(
          manuscripts.reduce((sum, m) => sum + m.progressPercent, 0) /
            manuscripts.length
        )
      : 0;

  return {
    activeProjects,
    completedProjects,
    totalWordsInPipeline,
    totalOrderCount: orders.length,
    totalSpendEur,
    averageProgressPercent,
  };
}
