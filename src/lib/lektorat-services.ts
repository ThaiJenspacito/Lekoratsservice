export const LEKTORAT_SERVICE_CATEGORIES = [
  'Buch & Kreatives',
  'Studium & Wissenschaft',
  'Business & Web',
  'Finale Prüfung',
] as const;

export type LektoratServiceCategory =
  (typeof LEKTORAT_SERVICE_CATEGORIES)[number];

export const BILLING_UNITS = [
  'Pro Normseite',
  'Pauschal',
  'Pro Layout-Seite',
] as const;

export type BillingUnit = (typeof BILLING_UNITS)[number];

export type ServiceTariffMode = 'classic' | 'ai_hybrid';

export interface LektoratServiceDto {
  id: string;
  sort_order: number;
  category: LektoratServiceCategory;
  title: string;
  hook: string;
  description: string;
  features: string[];
  target_audience: string;
  billing_unit: string;
  price_classic: number;
  price_ai_hybrid: number;
  is_active: boolean;
  updated_at: string;
}

export interface UpdateLektoratServiceInput {
  title?: string;
  hook?: string;
  description?: string;
  features?: string[];
  target_audience?: string;
  billing_unit?: string;
  category?: LektoratServiceCategory;
  price_classic?: number;
  price_ai_hybrid?: number;
  is_active?: boolean;
}

export const CATEGORY_DISPLAY_META: Record<
  LektoratServiceCategory,
  { heading: string; subtitle: string }
> = {
  'Buch & Kreatives': {
    heading: 'Buch & Kreatives',
    subtitle: 'Belletristik, Exposé, Kinderbuch, Biografie, Drehbuch & Sensitivity Reading',
  },
  'Studium & Wissenschaft': {
    heading: 'Studium & Wissenschaft',
    subtitle: 'Abschlussarbeiten, Dissertationen, Sachbücher & Fachlektorat',
  },
  'Business & Web': {
    heading: 'Business & Web',
    subtitle: 'SEO, Kampagnen, PR, AI Humanizing, Kollationieren & Leichte Sprache',
  },
  'Finale Prüfung': {
    heading: 'Finale Prüfung',
    subtitle: 'Profi-Korrektorat nach Duden sowie Druckfahnen- & Layout-Check',
  },
};

export const CHARS_PER_NORMPAGE = 1500;

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string): boolean {
  return UUID_PATTERN.test(id);
}

export function isLektoratCategory(
  value: string
): value is LektoratServiceCategory {
  return (LEKTORAT_SERVICE_CATEGORIES as readonly string[]).includes(value);
}

export function calculateNormPagesFromChars(charCount: number): number {
  const safeChars = Number.isFinite(charCount) ? Math.max(0, Math.floor(charCount)) : 0;
  return Math.max(1, Math.ceil(safeChars / CHARS_PER_NORMPAGE));
}

export function getUnitPriceForTariff(
  service: Pick<LektoratServiceDto, 'price_classic' | 'price_ai_hybrid'>,
  tariff: ServiceTariffMode
): number {
  return tariff === 'ai_hybrid' ? service.price_ai_hybrid : service.price_classic;
}

export function calculateServiceTotal(
  service: Pick<
    LektoratServiceDto,
    'billing_unit' | 'price_classic' | 'price_ai_hybrid'
  >,
  charCount: number,
  tariff: ServiceTariffMode
): {
  normPages: number;
  unitPrice: number;
  totalPrice: number;
  isFlatFee: boolean;
  savingsEur: number;
  savingsPercent: number;
} {
  const normPages = calculateNormPagesFromChars(charCount);
  const isFlatFee = service.billing_unit.toLowerCase().includes('pauschal');
  const multiplier = isFlatFee ? 1 : normPages;

  const classicTotal = roundMoney(service.price_classic * multiplier);
  const hybridTotal = roundMoney(service.price_ai_hybrid * multiplier);
  const unitPrice = getUnitPriceForTariff(service, tariff);
  const totalPrice = tariff === 'ai_hybrid' ? hybridTotal : classicTotal;
  const savingsEur = Math.max(0, roundMoney(classicTotal - hybridTotal));
  const savingsPercent =
    classicTotal > 0 ? Math.round((savingsEur / classicTotal) * 100) : 0;

  return {
    normPages,
    unitPrice,
    totalPrice,
    isFlatFee,
    savingsEur,
    savingsPercent,
  };
}

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatEurDe(amount: number): string {
  return `${roundMoney(amount).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
}

export function sortLektoratServices(
  services: LektoratServiceDto[]
): LektoratServiceDto[] {
  const categoryRank = new Map<string, number>(
    LEKTORAT_SERVICE_CATEGORIES.map((cat, idx) => [cat, idx])
  );
  return [...services].sort((a, b) => {
    const rankA = categoryRank.get(a.category) ?? 99;
    const rankB = categoryRank.get(b.category) ?? 99;
    if (rankA !== rankB) return rankA - rankB;
    return a.sort_order - b.sort_order;
  });
}

export function validateServiceUpdatePayload(
  raw: unknown
):
  | { ok: true; data: UpdateLektoratServiceInput }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Ungültige Anfrage: JSON-Objekt erwartet.' };
  }

  const input = raw as Record<string, unknown>;
  const data: UpdateLektoratServiceInput = {};

  if ('title' in input) {
    if (typeof input.title !== 'string') {
      return { ok: false, error: 'Titel muss ein Text sein.' };
    }
    const trimmed = input.title.trim();
    if (trimmed.length < 3 || trimmed.length > 160) {
      return { ok: false, error: 'Titel muss zwischen 3 und 160 Zeichen lang sein.' };
    }
    data.title = trimmed;
  }

  if ('hook' in input) {
    if (typeof input.hook !== 'string') {
      return { ok: false, error: 'Headline (Hook) muss ein Text sein.' };
    }
    const trimmed = input.hook.trim();
    if (trimmed.length < 5 || trimmed.length > 260) {
      return { ok: false, error: 'Headline muss zwischen 5 und 260 Zeichen lang sein.' };
    }
    data.hook = trimmed;
  }

  if ('description' in input) {
    if (typeof input.description !== 'string') {
      return { ok: false, error: 'Beschreibung muss ein Text sein.' };
    }
    const trimmed = input.description.trim();
    if (trimmed.length < 10 || trimmed.length > 2000) {
      return {
        ok: false,
        error: 'Beschreibung muss zwischen 10 und 2000 Zeichen lang sein.',
      };
    }
    data.description = trimmed;
  }

  if ('target_audience' in input) {
    if (typeof input.target_audience !== 'string') {
      return { ok: false, error: 'Zielgruppe muss ein Text sein.' };
    }
    const trimmed = input.target_audience.trim();
    if (trimmed.length < 3 || trimmed.length > 300) {
      return {
        ok: false,
        error: 'Zielgruppe muss zwischen 3 und 300 Zeichen lang sein.',
      };
    }
    data.target_audience = trimmed;
  }

  if ('billing_unit' in input) {
    if (typeof input.billing_unit !== 'string') {
      return { ok: false, error: 'Abrechnungseinheit muss ein Text sein.' };
    }
    const trimmed = input.billing_unit.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      return {
        ok: false,
        error: 'Abrechnungseinheit muss zwischen 2 und 60 Zeichen lang sein.',
      };
    }
    data.billing_unit = trimmed;
  }

  if ('category' in input) {
    if (typeof input.category !== 'string' || !isLektoratCategory(input.category)) {
      return { ok: false, error: 'Ungültige Kategorie.' };
    }
    data.category = input.category;
  }

  if ('features' in input) {
    if (!Array.isArray(input.features) || input.features.length === 0 || input.features.length > 10) {
      return {
        ok: false,
        error: 'Leistungsmerkmale müssen 1 bis 10 Stichpunkte enthalten.',
      };
    }
    const cleaned: string[] = [];
    for (const item of input.features) {
      if (typeof item !== 'string' || item.trim().length < 2 || item.trim().length > 350) {
        return {
          ok: false,
          error: 'Jeder Stichpunkt muss zwischen 2 und 350 Zeichen lang sein.',
        };
      }
      cleaned.push(item.trim());
    }
    data.features = cleaned;
  }

  if ('price_classic' in input) {
    const val = Number(input.price_classic);
    if (!Number.isFinite(val) || val < 0.01 || val > 50000) {
      return {
        ok: false,
        error: 'Klassik-Preis muss zwischen 0,01 € und 50.000,00 € liegen.',
      };
    }
    data.price_classic = roundMoney(val);
  }

  if ('price_ai_hybrid' in input) {
    const val = Number(input.price_ai_hybrid);
    if (!Number.isFinite(val) || val < 0.01 || val > 50000) {
      return {
        ok: false,
        error: 'KI-Hybrid-Preis muss zwischen 0,01 € und 50.000,00 € liegen.',
      };
    }
    data.price_ai_hybrid = roundMoney(val);
  }

  if ('is_active' in input) {
    if (typeof input.is_active !== 'boolean') {
      return { ok: false, error: 'Status is_active muss true oder false sein.' };
    }
    data.is_active = input.is_active;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: 'Keine gültigen Änderungsfelder übermittelt.' };
  }

  return { ok: true, data };
}
