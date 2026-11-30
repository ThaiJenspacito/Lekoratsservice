import { NextRequest, NextResponse } from 'next/server';
import { resolveLocale } from '@/lib/i18n/config';
import {
  sanitizeNewsletterTopics,
  validateNewsletterInput,
} from '@/lib/newsletter';

/**
 * POST /api/newsletter
 *
 * Validates visitor newsletter registrations for upcoming book releases
 * and editing workshops.
 *
 * TODO: Connect to your email marketing provider (e.g., MailerLite, Brevo,
 * ConvertKit, or Resend Audiences) using server-only environment variables
 * before production launch.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, errors: { email: 'emailInvalid' } },
      { status: 400 }
    );
  }

  const locale = resolveLocale(
    typeof body.locale === 'string' ? body.locale : null
  );

  const validation = validateNewsletterInput({
    email: typeof body.email === 'string' ? body.email : '',
    firstName: typeof body.firstName === 'string' ? body.firstName : '',
    topics: sanitizeNewsletterTopics(body.topics),
    consent: body.consent === true,
  });

  if (!validation.valid || !validation.normalized) {
    return NextResponse.json(
      { ok: false, errors: validation.errors },
      { status: 400 }
    );
  }

  const subscriptionId = `nl_${Date.now().toString(36)}`;

  return NextResponse.json(
    {
      ok: true,
      subscription: {
        id: subscriptionId,
        email: validation.normalized.email,
        firstName: validation.normalized.firstName,
        topics: validation.normalized.topics,
        locale,
        subscribedAt: new Date().toISOString(),
      },
    },
    { status: 201 }
  );
}
