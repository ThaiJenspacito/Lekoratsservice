import { BOOKS, type Book, type BookFormatType } from './books';
import { getContentLocale, pickLocalized } from './i18n/config';
import type { Locale, LocalizedText } from './i18n/types';
import {
  AUDIOBOOK_PACKAGES,
  COVER_PACKAGES,
  COURSE_PACKAGES,
  PERSONAL_MENTORING_ADDON_EUR,
} from './pricing';
import { PLATFORM_PRICING_TIERS } from './skills';

export type ShopCategoryId =
  | 'books'
  | 'audiobooks'
  | 'design_courses'
  | 'platform_passes';

export type ShopSort = 'featured' | 'price_asc' | 'price_desc' | 'title';

export interface ShopVariant {
  id: string;
  label: LocalizedText;
  sublabel?: LocalizedText;
  priceEur: number;
  isPhysical: boolean;
  metaCode?: string;
}

export interface ShopProduct {
  id: string;
  slug: string;
  category: ShopCategoryId;
  featured: boolean;
  popularityRank: number;
  image: string | null;
  fallbackSpineColor?: string;
  fallbackTextColor?: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  deliveryNote: LocalizedText;
  detailHref: string;
  variants: ShopVariant[];
  tags: string[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ResolvedCartLine {
  product: ShopProduct;
  variant: ShopVariant;
  quantity: number;
  lineTotalEur: number;
  lineTotalCents: number;
}

export interface CartSummary {
  items: ResolvedCartLine[];
  itemCount: number;
  subtotalEur: number;
  subtotalCents: number;
  hasPhysicalItems: boolean;
}

export const SHOP_CATEGORIES: readonly ShopCategoryId[] = [
  'books',
  'audiobooks',
  'design_courses',
  'platform_passes',
] as const;

export const MAX_CART_ITEM_QUANTITY = 20;
export const MAX_CART_LINE_ITEMS = 25;

const BOOK_FORMAT_VARIANT_LABELS: Record<BookFormatType, LocalizedText> = {
  hardcover: { de: 'Hardcover (Signiert)', en: 'Hardcover (Signed)' },
  paperback: { de: 'Taschenbuch (Signiert)', en: 'Paperback (Signed)' },
  ebook: { de: 'E-Book (EPUB)', en: 'E-Book (EPUB)' },
};

function mapBookToShopProduct(book: Book): ShopProduct {
  const hasPrint = book.formats.some(
    (f) => f.available && (f.type === 'hardcover' || f.type === 'paperback')
  );
  return {
    id: `shop-${book.id}`,
    slug: book.slug,
    category: 'books',
    featured: book.featured,
    popularityRank: book.popularityRank,
    image: book.coverImage,
    fallbackSpineColor: book.spineColor,
    fallbackTextColor: book.spineTextColor,
    title: book.title,
    subtitle: book.subtitle,
    description: book.shortHook,
    deliveryNote: hasPrint
      ? {
          de: 'Print signiert (2–4 Werktage) · E-Book sofort',
          en: 'Signed print (2–4 business days) · Instant e-book',
        }
      : {
          de: 'Sofortiger Download (EPUB)',
          en: 'Instant digital download (EPUB)',
        },
    detailHref: `/books/${book.slug}`,
    variants: book.formats
      .filter((f) => f.available)
      .map((f) => ({
        id: f.type,
        label: BOOK_FORMAT_VARIANT_LABELS[f.type],
        sublabel: {
          de: `ISBN ${f.isbn}`,
          en: `ISBN ${f.isbn}`,
        },
        priceEur: f.priceEur,
        isPhysical: f.type !== 'ebook',
        metaCode: f.isbn,
      })),
    tags: [...book.tags, book.publisher, String(book.year)],
  };
}

const STUDIO_PRODUCTS: readonly ShopProduct[] = [
  {
    id: 'shop-audiobook-studio',
    slug: 'audiobook-studio-real-voice',
    category: 'audiobooks',
    featured: true,
    popularityRank: 97,
    image: '/images/shop_audiobook_studio.jpg',
    title: {
      de: 'Hörbuch-Produktion · Echte Studio-Stimme',
      en: 'Real-Voice Audiobook Production',
    },
    subtitle: {
      de: '100 % menschliche Sprecherstimme · ACX & Audible Master',
      en: '100% real human narrator · ACX & Audible studio master',
    },
    description: {
      de: 'Professionelle Studio-Vertonung Ihres Manuskripts ohne KI-Stimmen — inklusive Stimmprobe, Atem- und Pausenschnitt sowie Mastering.',
      en: 'Studio-recorded narration performed by a real voice actor — zero synthetic voices, including custom audition, editing, and ACX mastering.',
    },
    deliveryNote: {
      de: 'Lieferung in 4–18 Werktagen · WAV & MP3',
      en: 'Delivered in 4–18 business days · WAV & MP3',
    },
    detailHref: '/#audiobooks',
    variants: [
      {
        id: 'sample',
        label: { de: 'Hörprobe & Kapitelpaket', en: 'Sample & Chapter Pack' },
        sublabel: {
          de: 'Bis 45 Min. · ca. 4 Werktage',
          en: 'Up to 45 min · approx. 4 business days',
        },
        priceEur: AUDIOBOOK_PACKAGES.sample.priceEur,
        isPhysical: false,
        metaCode: 'AUDIO-SAMPLE',
      },
      {
        id: 'novella',
        label: { de: 'Kurzroman / Ratgeber', en: 'Novella / Guidebook' },
        sublabel: {
          de: '3–5 Stunden · ca. 10 Werktage',
          en: '3–5 hours · approx. 10 business days',
        },
        priceEur: AUDIOBOOK_PACKAGES.novella.priceEur,
        isPhysical: false,
        metaCode: 'AUDIO-NOVELLA',
      },
      {
        id: 'fullBook',
        label: { de: 'Vollproduktion Roman', en: 'Full Novel Production' },
        sublabel: {
          de: '6–11 Stunden · ca. 18 Werktage',
          en: '6–11 hours · approx. 18 business days',
        },
        priceEur: AUDIOBOOK_PACKAGES.fullBook.priceEur,
        isPhysical: false,
        metaCode: 'AUDIO-FULL',
      },
    ],
    tags: ['Audiobook', 'Hörbuch', 'Real Voice', 'ACX', 'Audible', 'Studio'],
  },
  {
    id: 'shop-cover-design-kit',
    slug: 'book-cover-design-kit',
    category: 'design_courses',
    featured: true,
    popularityRank: 95,
    image: '/images/shop_cover_kit.jpg',
    title: {
      de: 'Buchcover-Gestaltung & Drucksatz-Kit',
      en: 'Book Cover Design & Press Kit',
    },
    subtitle: {
      de: 'Verlagsreife Umschläge für KDP, BoD, Tolino & Buchhandel',
      en: 'Publishing-house covers for KDP, IngramSpark & print retail',
    },
    description: {
      de: 'Zwei individuelle Erstentwürfe, exakter Buchrücken und druckfertige CMYK-PDF/X-4-Daten mit vollen kommerziellen Nutzungsrechten.',
      en: 'Two distinct initial concepts, exact spine-width calculation, and press-ready CMYK PDF/X-4 files with full commercial rights.',
    },
    deliveryNote: {
      de: 'Digitale Übergabe · 5–9 Werktage',
      en: 'Digital delivery · 5–9 business days',
    },
    detailHref: '/#cover-design',
    variants: [
      {
        id: 'ebook',
        label: { de: 'E-Book Cover', en: 'E-Book Cover' },
        sublabel: {
          de: 'Kindle, Tolino & Apple Books',
          en: 'Kindle, Apple Books & thumbnails',
        },
        priceEur: COVER_PACKAGES.ebook.priceEur,
        isPhysical: false,
        metaCode: 'COVER-EBOOK',
      },
      {
        id: 'printBundle',
        label: { de: 'Print & E-Book', en: 'Print & E-Book' },
        sublabel: {
          de: 'Inkl. Buchrücken & PDF/X-4',
          en: 'Includes spine wrap & PDF/X-4',
        },
        priceEur: COVER_PACKAGES.printBundle.priceEur,
        isPhysical: false,
        metaCode: 'COVER-PRINT',
      },
      {
        id: 'fullEdition',
        label: { de: 'Komplett-Edition', en: 'Full Edition Kit' },
        sublabel: {
          de: 'Offene Quelldateien & 3D-Mockups',
          en: 'Source files & 3D mockups',
        },
        priceEur: COVER_PACKAGES.fullEdition.priceEur,
        isPhysical: false,
        metaCode: 'COVER-FULL',
      },
    ],
    tags: ['Cover', 'Buchcover', 'Design', 'PDF/X-4', 'KDP', 'Print'],
  },
  {
    id: 'shop-editing-course',
    slug: 'book-editing-course-workbook',
    category: 'design_courses',
    featured: true,
    popularityRank: 93,
    image: '/images/shop_editing_course.jpg',
    title: {
      de: 'Lehrgang zum Lektorat & Arbeitsheft',
      en: 'Book Editing Course & Workbook',
    },
    subtitle: {
      de: 'Praxis-Lehrgänge mit Zertifikat & realen Manuskripten',
      en: 'Hands-on training with real manuscripts & certificate',
    },
    description: {
      de: 'Systematisches Selbstlektorat oder berufsorientierte Weiterbildung zu Korrektorat, Stil-Lektorat, Gutachten und Honorarkalkulation.',
      en: 'Master systematic self-editing or professional proofreading, line editing, editorial letters, and client workflow.',
    },
    deliveryNote: {
      de: 'Sofortiger Kurszugang & Unterlagen',
      en: 'Immediate course access & workbook',
    },
    detailHref: '/#courses',
    variants: [
      {
        id: 'selfEdit',
        label: { de: 'Selbstlektorat kompakt', en: 'Self-Editing Essentials' },
        sublabel: { de: '4 Wochen · Live-Q&A', en: '4 weeks · Live Q&A' },
        priceEur: COURSE_PACKAGES.selfEdit.priceEur,
        isPhysical: false,
        metaCode: 'COURSE-SELF',
      },
      {
        id: 'proCourse',
        label: { de: 'Praxis-Lehrgang', en: 'Professional Course' },
        sublabel: { de: '8 Wochen · Live-Werkstatt', en: '8 weeks · Weekly studio' },
        priceEur: COURSE_PACKAGES.proCourse.priceEur,
        isPhysical: false,
        metaCode: 'COURSE-PRO',
      },
      {
        id: 'mentoredCohort',
        label: { de: 'Intensiv + 1:1 Mentoring', en: 'Intensive + 1:1 Mentoring' },
        sublabel: {
          de: '12 Wochen · 4× Einzelcoaching',
          en: '12 weeks · 4× 1:1 coaching',
        },
        priceEur: COURSE_PACKAGES.mentoredCohort.priceEur,
        isPhysical: false,
        metaCode: 'COURSE-INTENSIVE',
      },
    ],
    tags: ['Lehrgang', 'Course', 'Lektorat', 'Workshop', 'Zertifikat'],
  },
  {
    id: 'shop-personal-mentoring',
    slug: 'personal-editorial-mentoring-pass',
    category: 'design_courses',
    featured: false,
    popularityRank: 88,
    image: '/images/author_portrait_richard.jpg',
    title: {
      de: 'Persönliche 1:1-Betreuung (Lektorats-Extra)',
      en: 'Personal 1:1 Editorial Mentoring Pass',
    },
    subtitle: {
      de: 'Auftakt-Call, 2× 45 Min. Video-Session & E-Mail-Support',
      en: 'Kickoff call, 2× 45-min video sessions & email support',
    },
    description: {
      de: 'Begleitet Ihr Manuskript im direkten Dialog mit Richard Pastor — von der Zielgruppen-Klärung bis zur finalen Überarbeitung.',
      en: 'Develop your manuscript directly alongside Richard Pastor — from structural kickoff through your final revision.',
    },
    deliveryNote: {
      de: 'Terminbuchung direkt nach Checkout',
      en: 'Session scheduling right after checkout',
    },
    detailHref: '/#personal-mentoring',
    variants: [
      {
        id: 'standard',
        label: { de: 'Pauschal-Paket (3 Calls + E-Mail)', en: 'Flat Pass (3 Calls + Email)' },
        sublabel: {
          de: 'Zu jedem Lektorat kombinierbar',
          en: 'Pairs with any editing tier',
        },
        priceEur: PERSONAL_MENTORING_ADDON_EUR,
        isPhysical: false,
        metaCode: 'MENTORING-1ON1',
      },
    ],
    tags: ['Mentoring', 'Coaching', '1:1', 'Betreuung', 'Consultation'],
  },
  {
    id: 'shop-platform-quota-pass',
    slug: 'ai-platform-skill-quota-pass',
    category: 'platform_passes',
    featured: true,
    popularityRank: 94,
    image: '/images/shop_skill_pass.jpg',
    title: {
      de: 'Plattform-Skills · 300k-Token Zugang & Kontingent',
      en: 'Platform Skills · 300k-Token Access & Quota Pass',
    },
    subtitle: {
      de: 'Alle 19 automatisierten Lektorats-, Psychoanalyse- & Audio-Skills',
      en: 'All 19 automated editing, psychoanalysis & audio workflow skills',
    },
    description: {
      de: 'Freischaltung für Multi-Pass-Analyse, Perspektivwechsel, Audio-TTS/STT und 300k-Super-Prompts mit automatischem Login-Aufladeservice.',
      en: 'Unlocks multi-pass analysis, perspective audits, TTS/STT pipelines, and 300k super-prompts with instant login quota activation.',
    },
    deliveryNote: {
      de: 'Sofortige digitale Freischaltung',
      en: 'Instant digital quota activation',
    },
    detailHref: '/#platform-skills',
    variants: [
      {
        id: 'singleUpload',
        label: { de: 'Einzel-Upload (300k Tokens)', en: 'Single Upload (300k Tokens)' },
        sublabel: {
          de: 'Einmaliger Tiefencheck',
          en: 'One-off deep analysis run',
        },
        priceEur: PLATFORM_PRICING_TIERS.singleUpload.priceEur,
        isPhysical: false,
        metaCode: 'SKILL-SINGLE',
      },
      {
        id: 'topup',
        label: { de: 'Kontingent-Top-Up', en: 'Quota Top-Up Pack' },
        sublabel: {
          de: 'Flexibles Guthaben ohne Abo',
          en: 'Flexible credit pack, no subscription',
        },
        priceEur: PLATFORM_PRICING_TIERS.topup.priceEur,
        isPhysical: false,
        metaCode: 'SKILL-TOPUP',
      },
      {
        id: 'subscription',
        label: { de: 'Monats-Abo (Vollzugang)', en: 'Monthly Pass (Full Access)' },
        sublabel: {
          de: 'Alle 19 Skills · Monatlich kündbar',
          en: 'All 19 skills · Cancel anytime',
        },
        priceEur: PLATFORM_PRICING_TIERS.subscription.priceEur,
        isPhysical: false,
        metaCode: 'SKILL-SUB',
      },
    ],
    tags: ['Skills', '300k', 'Token', 'Subscription', 'Top-Up', 'Platform'],
  },
];

export const SHOP_PRODUCTS: readonly ShopProduct[] = [
  ...BOOKS.map(mapBookToShopProduct),
  ...STUDIO_PRODUCTS,
];

export function getShopProductById(productId: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((p) => p.id === productId);
}

export function getShopVariant(
  product: ShopProduct,
  variantId?: string
): ShopVariant | undefined {
  if (!variantId) return product.variants[0];
  return product.variants.find((v) => v.id === variantId);
}

export function getMinProductPriceEur(product: ShopProduct): number {
  return Math.min(...product.variants.map((v) => v.priceEur));
}

export interface ShopFilterOptions {
  category: ShopCategoryId | 'all';
  query: string;
  sort: ShopSort;
}

export function filterAndSortShopProducts(
  products: readonly ShopProduct[],
  options: ShopFilterOptions,
  locale: Locale
): ShopProduct[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const contentLocale = getContentLocale(locale);

  const filtered = products.filter((product) => {
    if (options.category !== 'all' && product.category !== options.category) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystack = [
      pickLocalized(product.title, locale),
      pickLocalized(product.subtitle, locale),
      pickLocalized(product.description, locale),
      product.title.de,
      product.title.en,
      ...product.tags,
      ...product.variants.map((v) => v.metaCode ?? ''),
      ...product.variants.map((v) => pickLocalized(v.label, contentLocale)),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (options.sort === 'price_asc') {
      return getMinProductPriceEur(a) - getMinProductPriceEur(b);
    }
    if (options.sort === 'price_desc') {
      return getMinProductPriceEur(b) - getMinProductPriceEur(a);
    }
    if (options.sort === 'title') {
      return pickLocalized(a.title, locale).localeCompare(
        pickLocalized(b.title, locale),
        contentLocale
      );
    }
    // 'featured': featured items first, then popularityRank descending
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.popularityRank - a.popularityRank;
  });

  return sorted;
}

export function addCartItem(
  items: readonly CartItem[],
  productId: string,
  variantId: string,
  quantity = 1
): CartItem[] {
  const product = getShopProductById(productId);
  if (!product) return [...items];
  const variant = getShopVariant(product, variantId);
  if (!variant) return [...items];

  const safeDelta = Number.isFinite(quantity)
    ? Math.max(1, Math.min(MAX_CART_ITEM_QUANTITY, Math.round(quantity)))
    : 1;

  const existingIndex = items.findIndex(
    (item) => item.productId === product.id && item.variantId === variant.id
  );

  if (existingIndex >= 0) {
    return items.map((item, idx) =>
      idx === existingIndex
        ? {
            ...item,
            quantity: Math.min(MAX_CART_ITEM_QUANTITY, item.quantity + safeDelta),
          }
        : item
    );
  }

  if (items.length >= MAX_CART_LINE_ITEMS) {
    return [...items];
  }

  return [
    ...items,
    {
      productId: product.id,
      variantId: variant.id,
      quantity: safeDelta,
    },
  ];
}

export function updateCartItemQuantity(
  items: readonly CartItem[],
  productId: string,
  variantId: string,
  quantity: number
): CartItem[] {
  const safeQty = Math.round(quantity);
  if (!Number.isFinite(safeQty) || safeQty <= 0) {
    return removeCartItem(items, productId, variantId);
  }
  const clamped = Math.min(MAX_CART_ITEM_QUANTITY, safeQty);
  return items.map((item) =>
    item.productId === productId && item.variantId === variantId
      ? { ...item, quantity: clamped }
      : item
  );
}

export function removeCartItem(
  items: readonly CartItem[],
  productId: string,
  variantId: string
): CartItem[] {
  return items.filter(
    (item) => !(item.productId === productId && item.variantId === variantId)
  );
}

export function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  let acc: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as {
      productId?: unknown;
      variantId?: unknown;
      quantity?: unknown;
    };
    if (
      typeof candidate.productId !== 'string' ||
      typeof candidate.variantId !== 'string'
    ) {
      continue;
    }
    const qty = Number(candidate.quantity ?? 1);
    if (!Number.isFinite(qty) || qty < 1) continue;
    acc = addCartItem(acc, candidate.productId.trim(), candidate.variantId.trim(), qty);
    if (acc.length >= MAX_CART_LINE_ITEMS) break;
  }
  return acc;
}

export function calculateCartSummary(items: readonly CartItem[]): CartSummary {
  const sanitized = sanitizeCartItems(items);
  const resolved: ResolvedCartLine[] = [];
  let itemCount = 0;
  let subtotalCents = 0;
  let hasPhysicalItems = false;

  for (const item of sanitized) {
    const product = getShopProductById(item.productId);
    if (!product) continue;
    const variant = getShopVariant(product, item.variantId);
    if (!variant) continue;

    const unitCents = Math.round(variant.priceEur * 100);
    const lineTotalCents = unitCents * item.quantity;
    if (variant.isPhysical) {
      hasPhysicalItems = true;
    }
    itemCount += item.quantity;
    subtotalCents += lineTotalCents;

    resolved.push({
      product,
      variant,
      quantity: item.quantity,
      lineTotalEur: Number((lineTotalCents / 100).toFixed(2)),
      lineTotalCents,
    });
  }

  return {
    items: resolved,
    itemCount,
    subtotalEur: Number((subtotalCents / 100).toFixed(2)),
    subtotalCents,
    hasPhysicalItems,
  };
}
