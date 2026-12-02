import { NextResponse } from 'next/server';
import {
  isStripeConfigured,
  isStripeWebhookConfigured,
} from '@/lib/stripe-checkout';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      configured: isStripeConfigured(),
      webhookConfigured: isStripeWebhookConfigured(),
      currency: 'EUR',
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
