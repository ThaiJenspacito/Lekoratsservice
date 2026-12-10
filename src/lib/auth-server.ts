import { eq } from 'drizzle-orm';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { adminAuth } from './firebase-admin.ts';

const INITIAL_ADMIN_EMAIL = 'happygoatlamplaimat@gmail.com';

function getAllowedAdminEmails(): Set<string> {
  const configured = (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return new Set([INITIAL_ADMIN_EMAIL, ...configured]);
}

export interface VerifiedAdminContext {
  decoded: DecodedIdToken;
  uid: string;
  email: string;
  role: string;
  isAdmin: boolean;
}

export async function verifyBearerRequest(
  req: Request
): Promise<DecodedIdToken | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return null;
  }
  try {
    return await adminAuth.verifyIdToken(token);
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return null;
  }
}

export async function syncUserAndCheckAdmin(
  decoded: DecodedIdToken
): Promise<VerifiedAdminContext> {
  const uid = decoded.uid;
  const email = (decoded.email ?? '').trim().toLowerCase();
  const isAllowlistedAdmin = Boolean(email && getAllowedAdminEmails().has(email));

  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    const resolvedRole =
      existing[0]?.role === 'admin' || isAllowlistedAdmin ? 'admin' : 'user';

    const [saved] = await db
      .insert(users)
      .values({
        uid,
        email: email || `${uid}@unknown.local`,
        role: resolvedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email || `${uid}@unknown.local`,
          role: resolvedRole,
          updatedAt: new Date(),
        },
      })
      .returning();

    const finalRole = saved?.role ?? resolvedRole;
    return {
      decoded,
      uid,
      email: saved?.email ?? email,
      role: finalRole,
      isAdmin: finalRole === 'admin',
    };
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Authentifizierungsprüfung fehlgeschlagen.', { cause: error });
  }
}

export async function requireAdminRequest(
  req: Request
): Promise<
  | { ok: true; context: VerifiedAdminContext }
  | { ok: false; status: 401 | 403; error: string }
> {
  const decoded = await verifyBearerRequest(req);
  if (!decoded) {
    return {
      ok: false,
      status: 401,
      error: 'Nicht angemeldet. Bitte melde dich mit deinem Admin-Konto an.',
    };
  }

  const context = await syncUserAndCheckAdmin(decoded);
  if (!context.isAdmin) {
    return {
      ok: false,
      status: 403,
      error:
        'Keine Admin-Berechtigung für dieses Konto. Bitte nutze ein freigeschaltetes Admin-Konto.',
    };
  }

  return { ok: true, context };
}
