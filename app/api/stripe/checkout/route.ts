import { NextRequest, NextResponse } from 'next/server';
import type { Locale } from '@/lib/i18n/types';
import {
  getStripeClient,
  isTrustedStripeCheckoutUrl,
  mapLocaleToStripeCheckoutLocale,
  resolveStripeCheckoutQuote,
  resolveTrustedOrigin,
} from '@/lib/stripe-checkout';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const resolved = resolveStripeCheckoutQuote(body);
  if (!resolved.ok) {
    return NextResponse.json({ error: resolved.error }, { status: 400 });
  }

  const { quote } = resolved;
  const stripe = getStripeClient();

  if (!stripe) {
    return NextResponse.json(
      {
        error: 'Stripe Checkout is not configured on the server yet.',
        code: 'STRIPE_NOT_CONFIGURED',
        quote,
      },
      { status: 503 }
    );
  }

  const origin = resolveTrustedOrigin(req);
  const returnQuery = encodeURIComponent(quote.safeReturnPath);
  const successUrl = `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${origin}/checkout/cancel?returnTo=${returnQuery}`;

  const locale =
    body && typeof body === 'object' && 'locale' in body
      ? ((body as { locale?: Locale }).locale ?? 'en')
      : 'en';

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: mapLocaleToStripeCheckoutLocale(locale),
      customer_email: quote.customerEmail,
      line_items: quote.lineItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: quote.currency,
          unit_amount: item.unitAmountCents,
          product_data: {
            name: item.name,
            description: item.description,
          },
        },
      })),
      metadata: quote.metadata,
      success_url: successUrl,
      cancel_url: cancelUrl,
      billing_address_collection:
        quote.hasPhysicalItems || quote.kind === 'book' ? 'required' : 'auto',
    });

    if (!session.url || !isTrustedStripeCheckoutUrl(session.url)) {
      return NextResponse.json(
        { error: 'Stripe returned an invalid checkout URL.' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        sessionId: session.id,
        url: session.url,
        quote,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to create Stripe Checkout session.';
    return NextResponse.json(
      {
        error: message,
        code: 'STRIPE_API_ERROR',
        quote,
      },
      { status: 502 }
    );
  }
}
