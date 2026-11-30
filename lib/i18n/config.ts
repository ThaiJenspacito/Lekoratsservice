import type { Locale, ManuscriptLanguage } from './types';

export const DEFAULT_LOCALE: Locale = 'en';

export interface LanguageOption {
  code: Locale;
  shortLabel: string;
  nativeName: string;
  englishName: string;
  intlLocale: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English', intlLocale: 'en-US' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', englishName: 'German', intlLocale: 'de-DE' },
  { code: 'th', shortLabel: 'TH', nativeName: 'ไทย', englishName: 'Thai', intlLocale: 'th-TH' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', englishName: 'Spanish', intlLocale: 'es-ES' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French', intlLocale: 'fr-FR' },
  { code: 'ru', shortLabel: 'RU', nativeName: 'Русский', englishName: 'Russian', intlLocale: 'ru-RU' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文', englishName: 'Chinese', intlLocale: 'zh-CN' },
  { code: 'it', shortLabel: 'IT', nativeName: 'Italiano', englishName: 'Italian', intlLocale: 'it-IT' },
  { code: 'pt', shortLabel: 'PT', nativeName: 'Português', englishName: 'Portuguese', intlLocale: 'pt-PT' },
  { code: 'ja', shortLabel: 'JA', nativeName: '日本語', englishName: 'Japanese', intlLocale: 'ja-JP' },
] as const;

export const SUPPORTED_LOCALES: readonly Locale[] = LANGUAGE_OPTIONS.map((l) => l.code);

const LOCALE_SET = new Set<string>(SUPPORTED_LOCALES);

const INTL_LOCALE_MAP: Record<Locale, string> = Object.fromEntries(
  LANGUAGE_OPTIONS.map((opt) => [opt.code, opt.intlLocale])
) as Record<Locale, string>;

export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return typeof value === 'string' && LOCALE_SET.has(value);
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isSupportedLocale(value) ? value : DEFAULT_LOCALE;
}

export function getIntlLocale(locale: Locale): string {
  return INTL_LOCALE_MAP[locale] ?? 'en-US';
}

export function getContentLocale(locale: Locale): ManuscriptLanguage {
  return locale === 'de' ? 'de' : 'en';
}

export function pickLocalized<T>(
  record: { de: T; en: T } & Partial<Record<Locale, T>>,
  locale: Locale
): T {
  const direct = record[locale];
  if (direct !== undefined) return direct;
  return locale === 'de' ? record.de : record.en;
}
