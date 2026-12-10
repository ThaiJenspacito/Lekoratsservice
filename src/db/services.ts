import { asc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { lektoratServices, type LektoratServiceRow } from './schema.ts';
import seedServices from './lektorat-services.seed.json';
import {
  isLektoratCategory,
  sortLektoratServices,
  type LektoratServiceCategory,
  type LektoratServiceDto,
  type UpdateLektoratServiceInput,
} from '../lib/lektorat-services.ts';

interface SeedServiceRecord {
  sort_order: number;
  category: string;
  title: string;
  hook: string;
  description: string;
  features: string[];
  target_audience: string;
  billing_unit: string;
  price_classic: number;
  price_ai_hybrid: number;
  is_active: boolean;
}

function mapRowToDto(row: LektoratServiceRow): LektoratServiceDto {
  const category: LektoratServiceCategory = isLektoratCategory(row.category)
    ? row.category
    : 'Buch & Kreatives';

  return {
    id: row.id,
    sort_order: row.sortOrder,
    category,
    title: row.title,
    hook: row.hook,
    description: row.description,
    features: Array.isArray(row.features) ? row.features : [],
    target_audience: row.targetAudience,
    billing_unit: row.billingUnit,
    price_classic: Number(row.priceClassic),
    price_ai_hybrid: Number(row.priceAiHybrid),
    is_active: row.isActive,
    updated_at:
      row.updatedAt instanceof Date
        ? row.updatedAt.toISOString()
        : new Date(row.updatedAt).toISOString(),
  };
}

let seedEnsured = false;

export async function ensureLektoratServicesSeeded(): Promise<void> {
  if (seedEnsured) return;
  try {
    const existing = await db
      .select({ id: lektoratServices.id })
      .from(lektoratServices)
      .limit(1);

    if (existing.length === 0) {
      const records = (seedServices as SeedServiceRecord[]).map((item) => ({
        sortOrder: item.sort_order,
        category: item.category,
        title: item.title,
        hook: item.hook,
        description: item.description,
        features: item.features,
        targetAudience: item.target_audience,
        billingUnit: item.billing_unit,
        priceClassic: item.price_classic.toFixed(2),
        priceAiHybrid: item.price_ai_hybrid.toFixed(2),
        isActive: item.is_active,
      }));

      await db
        .insert(lektoratServices)
        .values(records)
        .onConflictDoNothing({ target: lektoratServices.sortOrder });
    }
    seedEnsured = true;
  } catch (error) {
    console.error('Failed to ensure lektorat_services seed:', error);
    throw new Error('Datenbankabfrage fehlgeschlagen. Bitte später erneut versuchen.', {
      cause: error,
    });
  }
}

export async function listActivePublicServices(): Promise<LektoratServiceDto[]> {
  await ensureLektoratServicesSeeded();
  try {
    const rows = await db
      .select()
      .from(lektoratServices)
      .where(eq(lektoratServices.isActive, true))
      .orderBy(asc(lektoratServices.category), asc(lektoratServices.sortOrder));

    return sortLektoratServices(rows.map(mapRowToDto));
  } catch (error) {
    console.error('Failed to query active lektorat services:', error);
    throw new Error('Aktive Services konnten nicht geladen werden.', {
      cause: error,
    });
  }
}

export async function listAllAdminServices(): Promise<LektoratServiceDto[]> {
  await ensureLektoratServicesSeeded();
  try {
    const rows = await db
      .select()
      .from(lektoratServices)
      .orderBy(asc(lektoratServices.category), asc(lektoratServices.sortOrder));

    return sortLektoratServices(rows.map(mapRowToDto));
  } catch (error) {
    console.error('Failed to query admin lektorat services:', error);
    throw new Error('Service-Liste konnte nicht geladen werden.', {
      cause: error,
    });
  }
}

export async function toggleServiceActiveById(
  id: string,
  explicitActive?: boolean
): Promise<LektoratServiceDto | null> {
  await ensureLektoratServicesSeeded();
  try {
    const updatedRows = await db
      .update(lektoratServices)
      .set({
        isActive:
          typeof explicitActive === 'boolean'
            ? explicitActive
            : sql`NOT ${lektoratServices.isActive}`,
        updatedAt: new Date(),
      })
      .where(eq(lektoratServices.id, id))
      .returning();

    if (updatedRows.length === 0) {
      return null;
    }
    return mapRowToDto(updatedRows[0]);
  } catch (error) {
    console.error('Failed to toggle lektorat service status:', error);
    throw new Error('Status konnte nicht aktualisiert werden.', {
      cause: error,
    });
  }
}

export async function updateServiceById(
  id: string,
  patch: UpdateLektoratServiceInput
): Promise<LektoratServiceDto | null> {
  await ensureLektoratServicesSeeded();
  try {
    const updateSet: Partial<typeof lektoratServices.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (patch.title !== undefined) updateSet.title = patch.title;
    if (patch.hook !== undefined) updateSet.hook = patch.hook;
    if (patch.description !== undefined) updateSet.description = patch.description;
    if (patch.features !== undefined) updateSet.features = patch.features;
    if (patch.target_audience !== undefined) {
      updateSet.targetAudience = patch.target_audience;
    }
    if (patch.billing_unit !== undefined) updateSet.billingUnit = patch.billing_unit;
    if (patch.category !== undefined) updateSet.category = patch.category;
    if (patch.price_classic !== undefined) {
      updateSet.priceClassic = patch.price_classic.toFixed(2);
    }
    if (patch.price_ai_hybrid !== undefined) {
      updateSet.priceAiHybrid = patch.price_ai_hybrid.toFixed(2);
    }
    if (patch.is_active !== undefined) updateSet.isActive = patch.is_active;

    const updatedRows = await db
      .update(lektoratServices)
      .set(updateSet)
      .where(eq(lektoratServices.id, id))
      .returning();

    if (updatedRows.length === 0) {
      return null;
    }
    return mapRowToDto(updatedRows[0]);
  } catch (error) {
    console.error('Failed to update lektorat service:', error);
    throw new Error('Service konnte nicht gespeichert werden.', {
      cause: error,
    });
  }
}
