import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const lektoratServices = pgTable('lektorat_services', {
  id: uuid('id').defaultRandom().primaryKey(),
  sortOrder: integer('sort_order').notNull().unique(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  hook: text('hook').notNull(),
  description: text('description').notNull(),
  features: jsonb('features').$type<string[]>().notNull(),
  targetAudience: text('target_audience').notNull(),
  billingUnit: text('billing_unit').notNull(),
  priceClassic: numeric('price_classic', { precision: 10, scale: 2 }).notNull(),
  priceAiHybrid: numeric('price_ai_hybrid', { precision: 10, scale: 2 }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type UserRow = typeof users.$inferSelect;
export type LektoratServiceRow = typeof lektoratServices.$inferSelect;
export type NewLektoratServiceRow = typeof lektoratServices.$inferInsert;
