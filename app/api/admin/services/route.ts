import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../src/lib/auth-server.ts';
import { listAllAdminServices } from '../../../../src/db/services.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminRequest(req);
    if (!authCheck.ok) {
      return NextResponse.json(
        { error: authCheck.error },
        { status: authCheck.status }
      );
    }

    const services = await listAllAdminServices();
    return NextResponse.json(
      {
        services,
        admin: {
          uid: authCheck.context.uid,
          email: authCheck.context.email,
          role: authCheck.context.role,
        },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error: unknown) {
    console.error('GET /api/admin/services failed:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Admin-Service-Liste konnte nicht geladen werden.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
