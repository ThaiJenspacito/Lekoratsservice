import type { Book } from './books';
import { getIntlLocale, pickLocalized } from './i18n/config';
import type { BookCategoryId, Locale } from './i18n/types';

export type CatalogSort = 'newest' | 'popular' | 'title';

export interface CatalogFilterState {
  category: BookCategoryId | 'all';
  query: string;
  sort: CatalogSort;
}

const VALID_CATEGORIES: ReadonlySet<string> = new Set<BookCategoryId>([
  'belletristik',
  'sachbuch',
  'ratgeber',
  'kurzgeschichten',
  'malbuecher',
  'comics',
]);

const VALID_SORTS: ReadonlySet<string> = new Set<CatalogSort>([
  'newest',
  'popular',
  'title',
]);

export function parseCatalogParams(params: {
  category?: string | string[];
  q?: string | string[];
  sort?: string | string[];
}): CatalogFilterState {
  const rawCategory = Array.isArray(params.category) ? params.category[0] : params.category;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const rawSort = Array.isArray(params.sort) ? params.sort[0] : params.sort;

  return {
    category: rawCategory && VALID_CATEGORIES.has(rawCategory)
      ? (rawCategory as BookCategoryId)
      : 'all',
    query: (rawQuery ?? '').trim(),
    sort: rawSort && VALID_SORTS.has(rawSort) ? (rawSort as CatalogSort) : 'newest',
  };
}

export function buildCatalogSearchParams(state: CatalogFilterState): string {
  const sp = new URLSearchParams();
  if (state.category !== 'all') {
    sp.set('category', state.category);
  }
  const cleanQuery = state.query.trim();
  if (cleanQuery.length > 0) {
    sp.set('q', cleanQuery);
  }
  if (state.sort !== 'newest') {
    sp.set('sort', state.sort);
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export function filterAndSortBooks(
  books: readonly Book[],
  state: CatalogFilterState,
  locale: Locale
): Book[] {
  const normalizedQuery = state.query.trim().toLowerCase();

  const filtered = books.filter((book) => {
    if (state.category !== 'all' && book.category !== state.category) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const searchableHaystack = [
      book.title.de,
      book.title.en,
      book.subtitle.de,
      book.subtitle.en,
      book.shortHook.de,
      book.shortHook.en,
      book.category,
      ...book.tags,
      ...book.formats.map((f) => f.isbn),
    ]
      .join(' ')
      .toLowerCase();

    return searchableHaystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];

  if (state.sort === 'newest') {
    sorted.sort((a, b) => b.year - a.year || b.popularityRank - a.popularityRank);
  } else if (state.sort === 'popular') {
    sorted.sort((a, b) => b.popularityRank - a.popularityRank || b.year - a.year);
  } else {
    const intlLocale = getIntlLocale(locale);
    sorted.sort((a, b) =>
      pickLocalized(a.title, locale).localeCompare(
        pickLocalized(b.title, locale),
        intlLocale
      )
    );
  }

  return sorted;
}

export function getMinBookPrice(book: Book): number {
  return Math.min(...book.formats.map((format) => format.priceEur));
}

export function getRelatedBooks(
  allBooks: readonly Book[],
  currentBook: Book,
  limit = 3
): Book[] {
  const sameCategory = allBooks.filter(
    (b) => b.slug !== currentBook.slug && b.category === currentBook.category
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = allBooks.filter(
    (b) => b.slug !== currentBook.slug && b.category !== currentBook.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function formatEuro(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
