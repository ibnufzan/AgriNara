import {
  bigint,
  boolean,
  jsonb,
  numeric,
  pgEnum,
  pgSchema,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

export const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const accountStatus = pgEnum('account_status', ['active', 'inactive']);
export const membershipRole = pgEnum('membership_role', [
  'COMPANY_ADMIN',
  'FIELD_OFFICER',
]);
export const partnershipStatus = pgEnum('partnership_status', [
  'pending',
  'active',
  'inactive',
]);

const authUsers = pgSchema('auth').table('users', {
  id: uuid('id').primaryKey(),
});

export const users = pgTable('users', {
  id: uuid('id')
    .primaryKey()
    .references(() => authUsers.id),
  fullName: text('full_name').notNull(),
  email: text('email').unique().notNull(),
  phone: text('phone'),
  avatarUrl: text('avatar_url'),
  status: accountStatus('status').notNull().default('active'),
  activationPending: boolean('activation_pending').notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}).enableRLS();

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  slug: text('slug').unique(),
  industry: text('industry').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  address: text('address').notNull(),
  latitude: numeric('latitude'),
  longitude: numeric('longitude'),
  logoUrl: text('logo_url'),
  procurementPolicy: jsonb('procurement_policy').notNull().default({}),
  status: accountStatus('status').notNull().default('active'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}).enableRLS();

export const companyMembers = pgTable(
  'company_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    role: membershipRole('role').notNull(),
    approvalLimit: bigint('approval_limit', { mode: 'bigint' }),
    status: accountStatus('status').notNull().default('active'),
    joinedAt: timestamp('joined_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.companyId, t.userId), unique().on(t.companyId, t.id)],
).enableRLS();

export const farmers = pgTable('farmers', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id),
  farmerCode: text('farmer_code').unique(),
  address: text('address').notNull(),
  status: accountStatus('status').notNull().default('active'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}).enableRLS();

export const suppliers = pgTable('suppliers', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id),
  name: text('name').notNull(),
  supplierCode: text('supplier_code').unique(),
  address: text('address').notNull(),
  latitude: numeric('latitude').notNull(),
  longitude: numeric('longitude').notNull(),
  phone: text('phone').notNull(),
  operatingHours: jsonb('operating_hours'),
  status: accountStatus('status').notNull().default('active'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}).enableRLS();

export const companyFarmers = pgTable(
  'company_farmers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id),
    farmerId: uuid('farmer_id')
      .notNull()
      .references(() => farmers.id),
    partnershipStatus: partnershipStatus('partnership_status')
      .notNull()
      .default('pending'),
    joinedAt: timestamp('joined_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.companyId, t.farmerId)],
).enableRLS();

export const companySuppliers = pgTable(
  'company_suppliers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => suppliers.id),
    partnershipStatus: partnershipStatus('partnership_status')
      .notNull()
      .default('pending'),
    approvedBy: uuid('approved_by').references(() => users.id),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.companyId, t.supplierId)],
).enableRLS();
