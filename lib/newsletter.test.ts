import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeNewsletterTopics,
  validateNewsletterInput,
} from './newsletter';

describe('newsletter validation & normalization', () => {
  it('accepts valid email, topics, and consent while normalizing whitespace and case', () => {
    const result = validateNewsletterInput({
      email: '  Reader.Example@Domain.COM  ',
      firstName: '  Hannah  ',
      topics: ['bookReleases', 'editingWorkshops'],
      consent: true,
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, {});
    assert.deepEqual(result.normalized, {
      email: 'reader.example@domain.com',
      firstName: 'Hannah',
      topics: ['bookReleases', 'editingWorkshops'],
      consent: true,
    });
  });

  it('rejects malformed email addresses', () => {
    const result = validateNewsletterInput({
      email: 'not-an-email',
      topics: ['bookReleases'],
      consent: true,
    });

    assert.equal(result.valid, false);
    assert.equal(result.errors.email, 'emailInvalid');
    assert.equal(result.normalized, undefined);
  });

  it('requires at least one valid topic and explicit consent', () => {
    const result = validateNewsletterInput({
      email: 'author@example.org',
      topics: [],
      consent: false,
    });

    assert.equal(result.valid, false);
    assert.equal(result.errors.topics, 'topicsRequired');
    assert.equal(result.errors.consent, 'consentRequired');
  });

  it('filters unknown topics and deduplicates valid ones', () => {
    const sanitized = sanitizeNewsletterTopics([
      'bookReleases',
      'unknownTopic',
      'bookReleases',
      'editingWorkshops',
    ]);
    assert.deepEqual(sanitized, ['bookReleases', 'editingWorkshops']);
  });
});
