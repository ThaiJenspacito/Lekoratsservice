import { NextResponse } from 'next/server';
import { listActivePublicServices } from '../../../src/db/services.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const services = await listActivePublicServices();
    return NextResponse.json(
      { services },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error: unknown) {
    console.error('GET /api/services failed:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Aktive Lektorats-Pakete konnten nicht geladen werden.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
