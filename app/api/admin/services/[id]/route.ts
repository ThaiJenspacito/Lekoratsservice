import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../src/lib/auth-server.ts';
import {
  isValidUuid,
  validateServiceUpdatePayload,
} from '../../../../../src/lib/lektorat-services.ts';
import { updateServiceById } from '../../../../../src/db/services.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(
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

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Ungültiger JSON-Body.' },
        { status: 400 }
      );
    }

    const validation = validateServiceUpdatePayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const updated = await updateServiceById(id, validation.data);
    if (!updated) {
      return NextResponse.json(
        { error: 'Service-Paket wurde nicht gefunden.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ service: updated }, { status: 200 });
  } catch (error: unknown) {
    console.error('PUT /api/admin/services/[id] failed:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Service-Paket konnte nicht aktualisiert werden.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
