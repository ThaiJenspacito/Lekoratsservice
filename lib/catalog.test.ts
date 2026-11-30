import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS } from './books';
import {
  buildCatalogSearchParams,
  filterAndSortBooks,
  getMinBookPrice,
  getRelatedBooks,
  parseCatalogParams,
} from './catalog';

test('parseCatalogParams and buildCatalogSearchParams round-trip cleanly', () => {
  const parsed = parseCatalogParams({
    category: 'belletristik',
    q: 'Elbe',
    sort: 'popular',
  });
  assert.deepEqual(parsed, {
    category: 'belletristik',
    query: 'Elbe',
    sort: 'popular',
  });

  assert.equal(
    buildCatalogSearchParams(parsed),
    '?category=belletristik&q=Elbe&sort=popular'
  );

  // Invalid values safely fall back to defaults
  const fallback = parseCatalogParams({
    category: 'unknown',
    q: '  ',
    sort: 'invalid',
  });
  assert.deepEqual(fallback, {
    category: 'all',
    query: '',
    sort: 'newest',
  });
  assert.equal(buildCatalogSearchParams(fallback), '');
});

test('filterAndSortBooks filters by category and multilingual search query', () => {
  const fiction = filterAndSortBooks(
    BOOKS,
    { category: 'belletristik', query: '', sort: 'newest' },
    'de'
  );
  assert.ok(fiction.length >= 2);
  assert.ok(fiction.every((book) => book.category === 'belletristik'));

  const englishSearch = filterAndSortBooks(
    BOOKS,
    { category: 'all', query: 'Prague', sort: 'newest' },
    'en'
  );
  assert.equal(englishSearch.length, 1);
  assert.equal(englishSearch[0].slug, 'winterbriefe-aus-prag');

  const isbnSearch = filterAndSortBooks(
    BOOKS,
    { category: 'all', query: '978-3-982410-15-5', sort: 'newest' },
    'de'
  );
  assert.equal(isbnSearch.length, 1);
  assert.equal(isbnSearch[0].slug, 'der-manuskript-kompass');
});

test('filterAndSortBooks sorts alphabetically by active locale title', () => {
  const sortedEn = filterAndSortBooks(
    BOOKS,
    { category: 'all', query: '', sort: 'title' },
    'en'
  );
  assert.equal(sortedEn[0].slug, 'architektur-der-klaren-sprache');
});

test('getMinBookPrice and getRelatedBooks return expected values', () => {
  const first = BOOKS[0];
  assert.equal(getMinBookPrice(first), 11.99);

  const related = getRelatedBooks(BOOKS, first, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((b) => b.slug !== first.slug));
  assert.equal(related[0].category, first.category);
});
