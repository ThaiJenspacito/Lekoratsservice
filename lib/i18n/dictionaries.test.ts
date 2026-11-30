import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LOCALE, resolveLocale } from './config';
import { dictionaries, SUPPORTED_LOCALES } from './dictionaries';

function collectEntries(obj: unknown, prefix = ''): Array<[string, unknown]> {
  if (obj === null || typeof obj !== 'object') return [[prefix, obj]];
  if (Array.isArray(obj)) {
    return obj.flatMap((item, index) => collectEntries(item, `${prefix}[${index}]`));
  }
  return Object.entries(obj as Record<string, unknown>).flatMap(([key, value]) =>
    collectEntries(value, prefix ? `${prefix}.${key}` : key)
  );
}

test('Default locale is English and resolveLocale falls back to en', () => {
  assert.equal(DEFAULT_LOCALE, 'en');
  assert.equal(resolveLocale(undefined), 'en');
  assert.equal(resolveLocale('unknown-lang'), 'en');
  assert.equal(resolveLocale('th'), 'th');
  assert.equal(resolveLocale('de'), 'de');
  assert.equal(SUPPORTED_LOCALES.length, 10);
});

test('All 10 localized dictionaries have identical key structure and non-empty strings', () => {
  const enEntries = collectEntries(dictionaries.en);
  const enKeys = enEntries.map(([k]) => k).sort();
  assert.ok(enKeys.length > 140);

  for (const locale of SUPPORTED_LOCALES) {
    const entries = collectEntries(dictionaries[locale]);
    const keys = entries.map(([k]) => k).sort();
    assert.deepEqual(keys, enKeys, `Key mismatch in locale "${locale}"`);

    for (const [key, value] of entries) {
      assert.equal(
        typeof value,
        'string',
        `Expected string at ${locale}.${key}`
      );
      assert.ok(
        (value as string).trim().length > 0,
        `Empty translation at ${locale}.${key}`
      );
    }
  }
});
