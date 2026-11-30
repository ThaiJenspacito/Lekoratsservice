import type { NewsletterTopicId } from './i18n/types';

export const ALLOWED_NEWSLETTER_TOPICS: readonly NewsletterTopicId[] = [
  'bookReleases',
  'editingWorkshops',
] as const;

export type NewsletterValidationErrorKey =
  | 'emailInvalid'
  | 'topicsRequired'
  | 'consentRequired';

export interface NewsletterSignupInput {
  email: string;
  firstName?: string;
  topics: NewsletterTopicId[];
  consent: boolean;
}

export interface NormalizedNewsletterSignup {
  email: string;
  firstName: string;
  topics: NewsletterTopicId[];
  consent: true;
}

export interface NewsletterValidationResult {
  valid: boolean;
  errors: Partial<Record<'email' | 'topics' | 'consent', NewsletterValidationErrorKey>>;
  normalized?: NormalizedNewsletterSignup;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sanitizeNewsletterTopics(rawTopics: unknown): NewsletterTopicId[] {
  if (!Array.isArray(rawTopics)) return [];
  const unique = new Set<NewsletterTopicId>();
  for (const item of rawTopics) {
    if (
      typeof item === 'string' &&
      (ALLOWED_NEWSLETTER_TOPICS as readonly string[]).includes(item)
    ) {
      unique.add(item as NewsletterTopicId);
    }
  }
  return Array.from(unique);
}

export function validateNewsletterInput(
  input: NewsletterSignupInput
): NewsletterValidationResult {
  const errors: NewsletterValidationResult['errors'] = {};

  const cleanEmail = (input.email ?? '').trim().toLowerCase();
  if (!cleanEmail || cleanEmail.length > 254 || !EMAIL_PATTERN.test(cleanEmail)) {
    errors.email = 'emailInvalid';
  }

  const cleanTopics = sanitizeNewsletterTopics(input.topics);
  if (cleanTopics.length === 0) {
    errors.topics = 'topicsRequired';
  }

  if (input.consent !== true) {
    errors.consent = 'consentRequired';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const cleanFirstName = (input.firstName ?? '').trim().slice(0, 80);

  return {
    valid: true,
    errors: {},
    normalized: {
      email: cleanEmail,
      firstName: cleanFirstName,
      topics: cleanTopics,
      consent: true,
    },
  };
}
