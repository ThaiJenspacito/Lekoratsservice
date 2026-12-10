import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../../src/lib/auth-server.ts';
import { isValidUuid } from '../../../../../../src/lib/lektorat-services.ts';
import { toggleServiceActiveById } from '../../../../../../src/db/services.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authCheck = await requireAdminRequest(req);
    if (!authCheck.ok) {
      return NextResponse.json(
        { error: authCheck.error },
        { status: authCheck.status }
      );
    }

    const { id } = await context.params;
    if (!id || !isValidUuid(id)) {
      return NextResponse.json(
        { error: 'Ungültige Service-ID (UUID erwartet).' },
        { status: 400 }
      );
    }

    let explicitActive: boolean | undefined;
    try {
      const text = await req.text();
      if (text.trim().length > 0) {
        const parsed = JSON.parse(text) as { is_active?: unknown };
        if ('is_active' in parsed) {
          if (typeof parsed.is_active !== 'boolean') {
            return NextResponse.json(
              { error: 'is_active muss ein Boolean sein.' },
              { status: 400 }
            );
          }
          explicitActive = parsed.is_active;
        }
      }
    } catch {
      return NextResponse.json(
        { error: 'Ungültiger JSON-Body.' },
        { status: 400 }
      );
    }

    const updated = await toggleServiceActiveById(id, explicitActive);
    if (!updated) {
      return NextResponse.json(
        { error: 'Service-Paket wurde nicht gefunden.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ service: updated }, { status: 200 });
  } catch (error: unknown) {
    console.error('PATCH /api/admin/services/[id]/toggle failed:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Sichtbarkeitsstatus konnte nicht umgeschaltet werden.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
