import { NextRequest, NextResponse } from 'next/server';
import {
  getStripeClient,
  isValidStripeSessionId,
} from '@/lib/stripe-checkout';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('session_id')?.trim();

  if (!isValidStripeSessionId(sessionId)) {
    return NextResponse.json(
      { error: 'Invalid or missing Stripe session_id.' },
      { status: 400 }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      {
        error: 'Stripe is not configured on the server.',
        code: 'STRIPE_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });

    const lineItems = (session.line_items?.data ?? []).map((item) => ({
      description: item.description ?? 'Studio Order',
      quantity: item.quantity ?? 1,
      amountTotalEur: Number(((item.amount_total ?? 0) / 100).toFixed(2)),
    }));

    return NextResponse.json(
      {
        sessionId: session.id,
        status: session.status,
        paymentStatus: session.payment_status,
        amountTotalEur: Number(((session.amount_total ?? 0) / 100).toFixed(2)),
        currency: (session.currency ?? 'eur').toUpperCase(),
        customerEmail:
          session.customer_details?.email ?? session.customer_email ?? null,
        metadata: session.metadata ?? {},
        lineItems,
        createdAtIso: new Date((session.created ?? 0) * 1000).toISOString(),
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to retrieve Stripe Checkout session.' },
      { status: 404 }
    );
  }
}
