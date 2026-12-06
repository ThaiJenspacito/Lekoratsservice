import Stripe from 'stripe';
import { BOOKS, type BookFormatType } from './books';
import {
  BLUEPRINT_LIMITS,
  estimateServiceOrderAmountEur,
  type ManuscriptServiceTier,
} from './dashboard';
import { getContentLocale, pickLocalized } from './i18n/config';
import type {
  AudiobookPackageId,
  CourseFormatId,
  CoverPackageId,
  Locale,
  ManuscriptLanguage,
  PlatformPricingTierId,
  PlatformSkillId,
  ServiceTierId,
} from './i18n/types';
import {
  AUDIOBOOK_PACKAGES,
  COVER_BUNDLE_ADDON_EUR,
  COVER_PACKAGES,
  COURSE_PACKAGES,
  PERSONAL_MENTORING_ADDON_EUR,
  calculateEditorialEstimate,
  clampWordCount,
} from './pricing';
import {
  calculateCartSummary,
  sanitizeCartItems,
  type CartItem,
} from './shop';
import {
  PRICING_CONFIG,
  getCreditPackageById,
  getFixedPriceOfferById,
  type CreditPackageId,
} from './automated-lektorat';
import {
  PLATFORM_PRICING_TIERS,
  getPlatformSkillById,
  isValidPlatformPricingTier,
} from './skills';
import { platformSkillsTranslations } from './i18n/skills';

export type StripeCheckoutRequest =
  | {
      kind: 'book';
      bookSlug: string;
      bookFormat: BookFormatType;
      quantity?: number;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'editorial';
      serviceTier: ServiceTierId;
      wordCount: number;
      language: ManuscriptLanguage;
      express?: boolean;
      includeCover?: boolean;
      includeMentoring?: boolean;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'cover';
      coverScope: CoverPackageId;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'course';
      courseFormat: CourseFormatId;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'audiobook';
      audiobookScope: AudiobookPackageId;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'platform_skill';
      pricingTier: PlatformPricingTierId;
      skillId?: PlatformSkillId;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'dashboard_order';
      orderId: string;
      orderNumber: string;
      manuscriptTitle: string;
      serviceTier: ManuscriptServiceTier;
      wordCount: number;
      language: ManuscriptLanguage;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'shop_cart';
      items: CartItem[];
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'wallet_topup';
      packageId: CreditPackageId;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    }
  | {
      kind: 'fixed_world_offer';
      offerId: string;
      locale?: Locale;
      customerEmail?: string;
      returnPath?: string;
    };

export interface StripeLineItemSpec {
  name: string;
  description: string;
  unitAmountCents: number;
  quantity: number;
}

export interface ResolvedStripeQuote {
  kind: StripeCheckoutRequest['kind'];
  title: string;
  subtitle: string;
  currency: 'eur';
  totalEur: number;
  totalCents: number;
  deliverySummary: string;
  hasPhysicalItems?: boolean;
  lineItems: StripeLineItemSpec[];
  metadata: Record<string, string>;
  safeReturnPath: string;
  customerEmail?: string;
}

const VALID_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STRIPE_SESSION_ID_REGEX = /^cs_(test|live)_[a-zA-Z0-9]+$/;
const SAFE_HOST_REGEX = /^[a-zA-Z0-9.-]+(?::[0-9]{1,5})?$/;

const VALID_SERVICE_TIERS: readonly ServiceTierId[] = ['basic', 'standard', 'premium'];
const VALID_MANUSCRIPT_TIERS: readonly ManuscriptServiceTier[] = [
  'basic',
  'standard',
  'premium',
  'cover',
  'audiobook',
];
const VALID_COVER_SCOPES: readonly CoverPackageId[] = [
  'ebook',
  'printBundle',
  'fullEdition',
];
const VALID_COURSE_FORMATS: readonly CourseFormatId[] = [
  'selfEdit',
  'proCourse',
  'mentoredCohort',
];
const VALID_AUDIOBOOK_SCOPES: readonly AudiobookPackageId[] = [
  'sample',
  'novella',
  'fullBook',
];

let cachedStripeKey: string | null = null;
let cachedStripeClient: Stripe | null = null;

function isPlaceholderSecret(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  return (
    trimmed.length < 12 ||
    trimmed.startsWith('MY_') ||
    trimmed.includes('PLACEHOLDER')
  );
}

export function isStripeConfigured(): boolean {
  return !isPlaceholderSecret(process.env.STRIPE_SECRET_KEY);
}

export function isStripeWebhookConfigured(): boolean {
  return !isPlaceholderSecret(process.env.STRIPE_WEBHOOK_SECRET);
}

export function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (isPlaceholderSecret(secretKey) || !secretKey) {
    return null;
  }
  if (cachedStripeClient && cachedStripeKey === secretKey) {
    return cachedStripeClient;
  }
  cachedStripeKey = secretKey;
  cachedStripeClient = new Stripe(secretKey, {
    typescript: true,
  });
  return cachedStripeClient;
}

export function isValidStripeSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === 'string' && STRIPE_SESSION_ID_REGEX.test(sessionId.trim());
}

export function isTrustedStripeCheckoutUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'checkout.stripe.com' ||
        parsed.hostname.endsWith('.stripe.com'))
    );
  } catch {
    return false;
  }
}

export function sanitizeReturnPath(rawPath: unknown): string {
  if (typeof rawPath !== 'string') return '/';
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    trimmed.includes('\r') ||
    trimmed.includes('\n')
  ) {
    return '/';
  }

  if (
    trimmed === '/' ||
    trimmed === '/books' ||
    trimmed === '/shop' ||
    trimmed === '/dashboard'
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/books/')) {
    const slug = trimmed.slice('/books/'.length).split(/[?#]/)[0];
    if (BOOKS.some((b) => b.slug === slug)) {
      return `/books/${slug}`;
    }
  }

  return '/';
}

export function resolveTrustedOrigin(req: Request): string {
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl && !configuredAppUrl.startsWith('MY_')) {
    try {
      const parsed = new URL(configuredAppUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to sanitized request host headers
    }
  }

  const forwardedHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const hostHeader = req.headers.get('host')?.trim();
  const candidateHost = forwardedHost || hostHeader || 'localhost:3000';

  const safeHost = SAFE_HOST_REGEX.test(candidateHost)
    ? candidateHost
    : 'localhost:3000';

  const forwardedProto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const protocol =
    forwardedProto === 'https' || forwardedProto === 'http'
      ? forwardedProto
      : safeHost.startsWith('localhost') || safeHost.startsWith('127.0.0.1')
        ? 'http'
        : 'https';

  return `${protocol}://${safeHost}`;
}

export function mapLocaleToStripeCheckoutLocale(
  locale?: Locale
): Stripe.Checkout.SessionCreateParams.Locale {
  switch (locale) {
    case 'de':
      return 'de';
    case 'es':
      return 'es';
    case 'fr':
      return 'fr';
    case 'it':
      return 'it';
    case 'ja':
      return 'ja';
    case 'pt':
      return 'pt';
    case 'ru':
      return 'ru';
    case 'th':
      return 'th';
    case 'zh':
      return 'zh';
    default:
      return 'en';
  }
}

function sanitizeOptionalEmail(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 254);
  if (!trimmed) return undefined;
  return VALID_EMAIL_REGEX.test(trimmed) ? trimmed : undefined;
}

function sanitizeMetaText(raw: unknown, maxLen = 120): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Authoritatively resolves product details and EUR pricing strictly on the server.
 * Never trusts client-supplied amounts.
 */
export function resolveStripeCheckoutQuote(
  rawInput: unknown
): { ok: true; quote: ResolvedStripeQuote } | { ok: false; error: string } {
  if (!rawInput || typeof rawInput !== 'object') {
    return { ok: false, error: 'Invalid checkout request payload.' };
  }

  const input = rawInput as Partial<StripeCheckoutRequest>;
  const locale = input.locale ?? 'en';
  const isDe = getContentLocale(locale) === 'de';
  const safeReturnPath = sanitizeReturnPath(input.returnPath);
  const customerEmail = sanitizeOptionalEmail(input.customerEmail);

  switch (input.kind) {
    case 'book': {
      const slug = typeof input.bookSlug === 'string' ? input.bookSlug.trim() : '';
      const book = BOOKS.find((b) => b.slug === slug);
      if (!book) {
        return { ok: false, error: 'Requested book was not found in the catalog.' };
      }
      const format = book.formats.find(
        (f) => f.type === input.bookFormat && f.available
      );
      if (!format) {
        return { ok: false, error: 'Requested book format is unavailable.' };
      }

      const rawQty = Number(input.quantity ?? 1);
      const quantity = Number.isFinite(rawQty)
        ? Math.min(10, Math.max(1, Math.round(rawQty)))
        : 1;
      const unitAmountCents = Math.round(format.priceEur * 100);
      const totalCents = unitAmountCents * quantity;
      const formatLabel =
        format.type === 'hardcover'
          ? isDe
            ? 'Gebundene Ausgabe (Signiert)'
            : 'Hardcover Edition (Signed)'
          : format.type === 'paperback'
            ? isDe
              ? 'Taschenbuch (Signiert)'
              : 'Paperback Edition (Signed)'
            : isDe
              ? 'E-Book (EPUB · Sofortversand)'
              : 'E-Book (EPUB · Digital Delivery)';

      const title = isDe ? book.title.de : book.title.en;
      const deliverySummary =
        format.type === 'ebook'
          ? isDe
            ? 'Digitaler Download per E-Mail'
            : 'Digital EPUB delivery via email'
          : isDe
            ? 'Versand 2–4 Werktage · persönlich signiert'
            : 'Ships in 2–4 business days · personally signed';

      return {
        ok: true,
        quote: {
          kind: 'book',
          title,
          subtitle: `${formatLabel} · ISBN ${format.isbn}`,
          currency: 'eur',
          totalEur: Number((totalCents / 100).toFixed(2)),
          totalCents,
          deliverySummary,
          hasPhysicalItems: format.type !== 'ebook',
          lineItems: [
            {
              name: `${title} — ${formatLabel}`,
              description: `Richard Pastor · ISBN ${format.isbn}`,
              unitAmountCents,
              quantity,
            },
          ],
          metadata: {
            itemKind: 'book',
            bookSlug: book.slug,
            bookFormat: format.type,
            isbn: format.isbn,
            quantity: String(quantity),
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'editorial': {
      if (
        typeof input.serviceTier !== 'string' ||
        !VALID_SERVICE_TIERS.includes(input.serviceTier as ServiceTierId)
      ) {
        return { ok: false, error: 'Invalid editorial service tier.' };
      }
      const tier = input.serviceTier as ServiceTierId;
      const language: ManuscriptLanguage = input.language === 'de' ? 'de' : 'en';
      const wordCount = clampWordCount(Number(input.wordCount));
      const express = Boolean(input.express);
      const includeCover = Boolean(input.includeCover);
      const includeMentoring = Boolean(input.includeMentoring);

      const estimate = calculateEditorialEstimate({
        wordCount,
        tier,
        language,
        express,
        includeCover,
        includeMentoring,
      });

      const baseEditingEur =
        estimate.minPriceEur - estimate.coverAddonEur - estimate.mentoringAddonEur;

      const tierNames: Record<ServiceTierId, { de: string; en: string }> = {
        basic: { de: 'Basic — Korrektorat', en: 'Basic — Proofreading' },
        standard: { de: 'Standard — Stil- & Textlektorat', en: 'Standard — Copy & Line Editing' },
        premium: {
          de: 'Premium — Komplettlektorat & Dramaturgie',
          en: 'Premium — Developmental & Full Edit',
        },
      };
      const tierTitle = isDe ? tierNames[tier].de : tierNames[tier].en;

      const lineItems: StripeLineItemSpec[] = [
        {
          name: tierTitle,
          description: isDe
            ? `${wordCount.toLocaleString('de-DE')} Wörter (${estimate.normPages} Normseiten) · ${language.toUpperCase()}${express ? ' · Express' : ''}`
            : `${wordCount.toLocaleString('en-US')} words (${estimate.normPages} standard pages) · ${language.toUpperCase()}${express ? ' · Express' : ''}`,
          unitAmountCents: Math.round(baseEditingEur * 100),
          quantity: 1,
        },
      ];

      if (includeCover) {
        lineItems.push({
          name: isDe
            ? 'Add-on: Buchcover-Erstellung (Print & E-Book)'
            : 'Add-on: Book Cover Design (Print & E-Book)',
          description: isDe
            ? 'Kombi-Rabatt inkl. Druck-PDF & E-Book-Cover'
            : 'Bundle rate incl. print-ready PDF & e-book cover',
          unitAmountCents: Math.round(COVER_BUNDLE_ADDON_EUR * 100),
          quantity: 1,
        });
      }

      if (includeMentoring) {
        lineItems.push({
          name: isDe
            ? 'Add-on: Persönliche 1:1-Betreuung'
            : 'Add-on: Personal 1:1 Accompaniment',
          description: isDe
            ? 'Kick-off-Call, Zwischenbesprechung & Abschlussgespräch'
            : 'Kick-off call, mid-project check-in & closing review',
          unitAmountCents: Math.round(PERSONAL_MENTORING_ADDON_EUR * 100),
          quantity: 1,
        });
      }

      const totalCents = lineItems.reduce(
        (sum, li) => sum + li.unitAmountCents * li.quantity,
        0
      );

      return {
        ok: true,
        quote: {
          kind: 'editorial',
          title: tierTitle,
          subtitle: isDe
            ? `${wordCount.toLocaleString('de-DE')} Wörter · ${language.toUpperCase()}${express ? ' · Express' : ''}`
            : `${wordCount.toLocaleString('en-US')} words · ${language.toUpperCase()}${express ? ' · Express' : ''}`,
          currency: 'eur',
          totalEur: Number((totalCents / 100).toFixed(2)),
          totalCents,
          deliverySummary: isDe
            ? `Ca. ${estimate.minDays}–${estimate.maxDays} Werktage · NDA inklusive`
            : `Approx. ${estimate.minDays}–${estimate.maxDays} business days · NDA included`,
          lineItems,
          metadata: {
            itemKind: 'editorial',
            serviceTier: tier,
            wordCount: String(wordCount),
            language,
            express: express ? 'true' : 'false',
            includeCover: includeCover ? 'true' : 'false',
            includeMentoring: includeMentoring ? 'true' : 'false',
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'cover': {
      if (
        typeof input.coverScope !== 'string' ||
        !VALID_COVER_SCOPES.includes(input.coverScope as CoverPackageId)
      ) {
        return { ok: false, error: 'Invalid cover design package.' };
      }
      const scope = input.coverScope as CoverPackageId;
      const cfg = COVER_PACKAGES[scope];
      const labels: Record<CoverPackageId, { de: string; en: string }> = {
        ebook: { de: 'Buchcover — E-Book Cover', en: 'Book Cover — E-Book Cover' },
        printBundle: {
          de: 'Buchcover — Print & E-Book Kombi',
          en: 'Book Cover — Print & E-Book Bundle',
        },
        fullEdition: {
          de: 'Buchcover — Voll-Edition & Buchsatz',
          en: 'Book Cover — Full Edition & Typesetting',
        },
      };
      const title = isDe ? labels[scope].de : labels[scope].en;
      const unitAmountCents = Math.round(cfg.priceEur * 100);

      return {
        ok: true,
        quote: {
          kind: 'cover',
          title,
          subtitle: isDe
            ? `Festpreis · ca. ${cfg.deliveryDays} Werktage`
            : `Fixed studio fee · approx. ${cfg.deliveryDays} business days`,
          currency: 'eur',
          totalEur: cfg.priceEur,
          totalCents: unitAmountCents,
          deliverySummary: isDe
            ? `Ca. ${cfg.deliveryDays} Werktage · 2 Korrekturschleifen inklusive`
            : `Approx. ${cfg.deliveryDays} business days · 2 revision rounds included`,
          lineItems: [
            {
              name: title,
              description: isDe
                ? 'Professionelle Buchcover-Gestaltung von Richard Pastor Studio'
                : 'Bespoke book cover design by Richard Pastor Editorial Studio',
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'cover',
            coverScope: scope,
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'course': {
      if (
        typeof input.courseFormat !== 'string' ||
        !VALID_COURSE_FORMATS.includes(input.courseFormat as CourseFormatId)
      ) {
        return { ok: false, error: 'Invalid editing course format.' };
      }
      const format = input.courseFormat as CourseFormatId;
      const cfg = COURSE_PACKAGES[format];
      const labels: Record<CourseFormatId, { de: string; en: string }> = {
        selfEdit: {
          de: 'Lehrgang — Selbstlektorat Kompakt',
          en: 'Editing Course — Self-Editing Compact',
        },
        proCourse: {
          de: 'Lehrgang — Praxis-Lehrgang Lektorat',
          en: 'Editing Course — Practical Editing Course',
        },
        mentoredCohort: {
          de: 'Lehrgang — Intensiv-Lehrgang + 1:1 Mentoring',
          en: 'Editing Course — Intensive + 1:1 Mentoring',
        },
      };
      const title = isDe ? labels[format].de : labels[format].en;
      const unitAmountCents = Math.round(cfg.priceEur * 100);

      return {
        ok: true,
        quote: {
          kind: 'course',
          title,
          subtitle: isDe
            ? `${cfg.weeks} Wochen · Teilnahmezertifikat inklusive`
            : `${cfg.weeks} weeks · completion certificate included`,
          currency: 'eur',
          totalEur: cfg.priceEur,
          totalCents: unitAmountCents,
          deliverySummary: isDe
            ? `Kursdauer ${cfg.weeks} Wochen · Zugang & Unterlagen direkt nach Buchung`
            : `${cfg.weeks}-week curriculum · materials & onboarding immediately after checkout`,
          lineItems: [
            {
              name: title,
              description: isDe
                ? `${cfg.weeks}-wöchiger Lehrgang zum Lektorat inkl. Praxis-Übungen & Zertifikat`
                : `${cfg.weeks}-week editorial craft course incl. exercises & certificate`,
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'course',
            courseFormat: format,
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'audiobook': {
      if (
        typeof input.audiobookScope !== 'string' ||
        !VALID_AUDIOBOOK_SCOPES.includes(input.audiobookScope as AudiobookPackageId)
      ) {
        return { ok: false, error: 'Invalid audiobook production package.' };
      }
      const scope = input.audiobookScope as AudiobookPackageId;
      const cfg = AUDIOBOOK_PACKAGES[scope];
      const labels: Record<AudiobookPackageId, { de: string; en: string }> = {
        sample: {
          de: 'Audiobook (Echte Stimme) — Hörprobe & Kapitelpaket',
          en: 'Real-Voice Audiobook — Sample & Chapter Pack',
        },
        novella: {
          de: 'Audiobook (Echte Stimme) — Kurzroman / Ratgeber',
          en: 'Real-Voice Audiobook — Novella / Guidebook',
        },
        fullBook: {
          de: 'Audiobook (Echte Stimme) — Vollproduktion Roman',
          en: 'Real-Voice Audiobook — Full Novel Production',
        },
      };
      const title = isDe ? labels[scope].de : labels[scope].en;
      const unitAmountCents = Math.round(cfg.priceEur * 100);

      return {
        ok: true,
        quote: {
          kind: 'audiobook',
          title,
          subtitle: isDe
            ? `100 % echte Sprecherstimme · ACX / Audible Master · ca. ${cfg.deliveryDays} Werktage`
            : `100% real human narrator · ACX / Audible master · approx. ${cfg.deliveryDays} business days`,
          currency: 'eur',
          totalEur: cfg.priceEur,
          totalCents: unitAmountCents,
          deliverySummary: isDe
            ? `Ca. ${cfg.deliveryDays} Werktage · Sendefähiges Studio-Mastering`
            : `Approx. ${cfg.deliveryDays} business days · broadcast-grade mastering`,
          lineItems: [
            {
              name: title,
              description: isDe
                ? 'Professionelle Hörbuch-Produktion mit echter menschlicher Stimme (keine KI)'
                : 'Professional audiobook production recorded by a real human voice actor (no AI)',
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'audiobook',
            audiobookScope: scope,
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'dashboard_order': {
      const orderId = sanitizeMetaText(input.orderId, 128);
      const orderNumber = sanitizeMetaText(input.orderNumber, 32);
      const manuscriptTitle = sanitizeMetaText(input.manuscriptTitle, 140);
      if (
        !BLUEPRINT_LIMITS.idPattern.test(orderId) ||
        !BLUEPRINT_LIMITS.orderNumberPattern.test(orderNumber) ||
        manuscriptTitle.length < 2
      ) {
        return { ok: false, error: 'Invalid Author Dashboard order reference.' };
      }

      if (
        typeof input.serviceTier !== 'string' ||
        !VALID_MANUSCRIPT_TIERS.includes(input.serviceTier as ManuscriptServiceTier)
      ) {
        return { ok: false, error: 'Invalid service tier for order.' };
      }

      const tier = input.serviceTier as ManuscriptServiceTier;
      const language: ManuscriptLanguage = input.language === 'de' ? 'de' : 'en';
      const wordCount = clampWordCount(Number(input.wordCount));
      const estimate = estimateServiceOrderAmountEur(tier, wordCount, language);
      const unitAmountCents = Math.round(estimate.amountEur * 100);

      const title = `${orderNumber} · ${manuscriptTitle}`;

      return {
        ok: true,
        quote: {
          kind: 'dashboard_order',
          title,
          subtitle: isDe
            ? `Auftrag ${orderNumber} · ${wordCount.toLocaleString('de-DE')} Wörter`
            : `Order ${orderNumber} · ${wordCount.toLocaleString('en-US')} words`,
          currency: 'eur',
          totalEur: estimate.amountEur,
          totalCents: unitAmountCents,
          deliverySummary: isDe
            ? `Voraussichtlich ${estimate.estimatedDays} Werktage nach Zahlungseingang`
            : `Estimated ${estimate.estimatedDays} business days after payment confirmation`,
          lineItems: [
            {
              name: title,
              description: isDe
                ? `Studio-Auftrag (${tier}) · ${wordCount.toLocaleString('de-DE')} Wörter · ${language.toUpperCase()}`
                : `Studio service order (${tier}) · ${wordCount.toLocaleString('en-US')} words · ${language.toUpperCase()}`,
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'dashboard_order',
            orderId,
            orderNumber,
            serviceTier: tier,
            wordCount: String(wordCount),
            manuscriptTitle: manuscriptTitle.slice(0, 100),
          },
          safeReturnPath: '/dashboard',
          customerEmail,
        },
      };
    }

    case 'platform_skill': {
      if (!isValidPlatformPricingTier(input.pricingTier)) {
        return { ok: false, error: 'Invalid platform skill pricing tier.' };
      }

      const tierConfig = PLATFORM_PRICING_TIERS[input.pricingTier];
      const skillSpec =
        typeof input.skillId === 'string' && input.skillId.trim().length > 0
          ? getPlatformSkillById(input.skillId.trim())
          : undefined;

      if (input.skillId && !skillSpec) {
        return { ok: false, error: 'Requested platform skill was not found.' };
      }

      const skillsDict = isDe
        ? platformSkillsTranslations.de
        : platformSkillsTranslations.en;
      const tierCopy = skillsDict.pricingTiers[input.pricingTier];
      const skillCopy = skillSpec ? skillsDict.items[skillSpec.id] : undefined;

      const title = skillCopy
        ? `${skillCopy.title} — ${tierCopy.label}`
        : `Plattform-Skills — ${tierCopy.label}`;
      const unitAmountCents = Math.round(tierConfig.priceEur * 100);

      const subtitle = skillSpec
        ? isDe
          ? `${tierCopy.priceLabel} · ${skillSpec.tokenCapacity.toLocaleString('de-DE')} Tokens · ${skillSpec.analysisPasses} Durchläufe`
          : `${tierCopy.priceLabel} · ${skillSpec.tokenCapacity.toLocaleString('en-US')} tokens · ${skillSpec.analysisPasses} passes`
        : tierCopy.priceLabel;

      const deliverySummary = isDe
        ? 'Sofortige Kontingent-Freischaltung nach Zahlungsbestätigung · Automatisierter Aufladeservice per Login'
        : 'Immediate skill quota activation after payment confirmation · Automated login quota reload';

      return {
        ok: true,
        quote: {
          kind: 'platform_skill',
          title,
          subtitle,
          currency: 'eur',
          totalEur: tierConfig.priceEur,
          totalCents: unitAmountCents,
          deliverySummary,
          lineItems: [
            {
              name: title,
              description: skillCopy
                ? `${skillCopy.summary} (${skillCopy.deliverable})`
                : tierCopy.summary,
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'platform_skill',
            pricingTier: tierConfig.id,
            skillId: skillSpec ? skillSpec.id : 'all_skills',
            tokenCapacity: String(skillSpec ? skillSpec.tokenCapacity : 300000),
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'shop_cart': {
      const sanitized = sanitizeCartItems(input.items);
      if (sanitized.length === 0) {
        return {
          ok: false,
          error: 'Shopping cart is empty or contains invalid product references.',
        };
      }

      const summary = calculateCartSummary(sanitized);
      if (summary.items.length === 0 || summary.subtotalCents <= 0) {
        return {
          ok: false,
          error: 'Unable to resolve any valid items in shopping cart.',
        };
      }

      const lineItems: StripeLineItemSpec[] = summary.items.map((line) => ({
        name: `${pickLocalized(line.product.title, locale)} — ${pickLocalized(line.variant.label, locale)}`,
        description: line.variant.sublabel
          ? pickLocalized(line.variant.sublabel, locale)
          : pickLocalized(line.product.deliveryNote, locale),
        unitAmountCents: Math.round(line.variant.priceEur * 100),
        quantity: line.quantity,
      }));

      const title = isDe
        ? `Studio-Shop Bestellung (${summary.itemCount} Artikel)`
        : `Studio Shop Order (${summary.itemCount} items)`;
      const subtitle = summary.hasPhysicalItems
        ? isDe
          ? `${summary.items.length} Position(en) · inkl. signierter Print-Versand`
          : `${summary.items.length} line item(s) · includes signed print shipping`
        : isDe
          ? `${summary.items.length} digitale Position(en) · Sofort-/Projektstart`
          : `${summary.items.length} digital item(s) · instant/studio activation`;
      const deliverySummary = summary.hasPhysicalItems
        ? isDe
          ? 'Print-Ausgaben in 2–4 Werktagen · Digitale Artikel sofort nach Zahlung'
          : 'Signed print editions ship in 2–4 business days · Digital items immediately after checkout'
        : isDe
          ? 'Digitale Bereitstellung & Termin-/Kontingentfreischaltung nach Zahlung'
          : 'Digital delivery & studio onboarding right after payment confirmation';

      return {
        ok: true,
        quote: {
          kind: 'shop_cart',
          title,
          subtitle,
          currency: 'eur',
          totalEur: summary.subtotalEur,
          totalCents: summary.subtotalCents,
          deliverySummary,
          hasPhysicalItems: summary.hasPhysicalItems,
          lineItems,
          metadata: {
            itemKind: 'shop_cart',
            itemCount: String(summary.itemCount),
            lineCount: String(summary.items.length),
            hasPhysicalItems: summary.hasPhysicalItems ? 'true' : 'false',
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'wallet_topup': {
      const pkg =
        typeof input.packageId === 'string'
          ? getCreditPackageById(input.packageId.trim())
          : undefined;
      if (!pkg) {
        return {
          ok: false,
          error: 'Ungültiges Guthaben-Paket für die Wallet-Aufladung.',
        };
      }
      const unitAmountCents = Math.round(pkg.priceEur * 100);
      const title = `${pkg.numberLabel}: „${pkg.title}“ — ${pkg.credits.toLocaleString('de-DE')} Credits`;
      const subtitle =
        pkg.bonusCredits > 0
          ? `Gutschrift: ${pkg.credits.toLocaleString('de-DE')} Credits (inkl. ${pkg.bonusCredits} Bonus-Credits) · ${PRICING_CONFIG.taxNotice}`
          : `Gutschrift: ${pkg.credits.toLocaleString('de-DE')} Credits · ${PRICING_CONFIG.taxNotice}`;

      return {
        ok: true,
        quote: {
          kind: 'wallet_topup',
          title,
          subtitle,
          currency: 'eur',
          totalEur: pkg.priceEur,
          totalCents: unitAmountCents,
          deliverySummary:
            'Sofortige Gutschrift im Lektorats-Wallet nach Zahlungsbestätigung · Gemäß § 19 UStG umsatzsteuerfrei',
          lineItems: [
            {
              name: title,
              description: `${pkg.targetAudience} (${PRICING_CONFIG.taxNotice})`,
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'wallet_topup',
            packageId: pkg.id,
            credits: String(pkg.credits),
            bonusCredits: String(pkg.bonusCredits),
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    case 'fixed_world_offer': {
      const resolved =
        typeof input.offerId === 'string'
          ? getFixedPriceOfferById(input.offerId.trim())
          : undefined;
      if (!resolved) {
        return {
          ok: false,
          error: 'Angefordertes Komplettpaket wurde nicht gefunden.',
        };
      }
      const { world, offer } = resolved;
      const unitAmountCents = Math.round(offer.priceEur * 100);
      const title = `${offer.title} (${world.tabLabel})`;
      const subtitle = `${offer.scopeLabel} · ${offer.turnaroundLabel} · ${PRICING_CONFIG.taxNotice}`;

      return {
        ok: true,
        quote: {
          kind: 'fixed_world_offer',
          title,
          subtitle,
          currency: 'eur',
          totalEur: offer.priceEur,
          totalCents: unitAmountCents,
          deliverySummary: `${offer.turnaroundLabel} · ${PRICING_CONFIG.taxNotice}`,
          lineItems: [
            {
              name: title,
              description: `${offer.description} (${offer.scopeLabel})`,
              unitAmountCents,
              quantity: 1,
            },
          ],
          metadata: {
            itemKind: 'fixed_world_offer',
            worldId: world.id,
            offerId: offer.id,
          },
          safeReturnPath,
          customerEmail,
        },
      };
    }

    default:
      return { ok: false, error: 'Unsupported checkout item type.' };
  }
}
