import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import {
  accountStatus,
  companyFarmers,
  companyMembers,
  createdAt,
  updatedAt,
  users,
} from './identity';

const id = () => uuid('id').primaryKey().defaultRandom();
const time = (name: string) => timestamp(name, { withTimezone: true });
const amount = (name: string) => bigint(name, { mode: 'bigint' }).notNull();
const partner = () => ({
  companyId: uuid('company_id').notNull(),
  farmerId: uuid('farmer_id').notNull(),
});

export const farms = pgTable(
  'farms',
  {
    id: id(),
    ...partner(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    latitude: numeric('latitude').notNull(),
    longitude: numeric('longitude').notNull(),
    area: numeric('area_hectare').notNull(),
    landType: text('land_type'),
    status: accountStatus('status').notNull().default('active'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    foreignKey({
      columns: [t.companyId, t.farmerId],
      foreignColumns: [companyFarmers.companyId, companyFarmers.farmerId],
    }),
    unique().on(t.companyId, t.farmerId, t.id),
    check(
      'farm_coordinates',
      sql`${t.latitude} between -90 and 90 and ${t.longitude} between -180 and 180 and ${t.area}>0`,
    ),
  ],
).enableRLS();

export const assignments = pgTable(
  'field_assignments',
  {
    id: id(),
    ...partner(),
    officerId: uuid('officer_member_id').notNull(),
    assignedBy: uuid('assigned_by')
      .notNull()
      .references(() => users.id),
    assignedAt: time('assigned_at').defaultNow().notNull(),
    endedAt: time('ended_at'),
  },
  (t) => [
    foreignKey({
      columns: [t.companyId, t.farmerId],
      foreignColumns: [companyFarmers.companyId, companyFarmers.farmerId],
    }),
    foreignKey({
      columns: [t.companyId, t.officerId],
      foreignColumns: [companyMembers.companyId, companyMembers.id],
    }),
    uniqueIndex('active_primary_officer')
      .on(t.companyId, t.farmerId)
      .where(sql`${t.endedAt} is null`),
  ],
).enableRLS();

export const contractStatus = pgEnum('contract_status', [
  'DRAFT',
  'PENDING_ACCEPTANCE',
  'ACCEPTED',
  'ACTIVE',
  'SUSPENDED',
  'REJECTED',
  'CANCELLED',
  'COMPLETED',
]);
type Terms = { delivery: string; price: string };
export const contracts = pgTable(
  'contracts',
  {
    id: id(),
    ...partner(),
    farmId: uuid('farm_id').notNull(),
    number: text('contract_number').notNull().unique(),
    crop: text('crop_type').notNull(),
    variety: text('variety'),
    start: date('start_date').notNull(),
    harvest: date('expected_harvest_date').notNull(),
    target: numeric('target_yield').notNull(),
    unit: text('yield_unit').notNull(),
    budget: amount('total_budget'),
    terms: jsonb('terms').$type<Terms>().notNull(),
    status: contractStatus('status').notNull().default('DRAFT'),
    acceptedAt: time('farmer_accepted_at'),
    activatedAt: time('activated_at'),
    completedAt: time('completed_at'),
    actualYield: numeric('actual_yield'),
    verifiedBy: uuid('verified_by').references(() => users.id),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    foreignKey({
      columns: [t.companyId, t.farmerId, t.farmId],
      foreignColumns: [farms.companyId, farms.farmerId, farms.id],
    }),
    index('contract_company_status').on(t.companyId, t.status),
    index('contract_farmer').on(t.farmerId),
    check(
      'valid_contract',
      sql`${t.start}<${t.harvest} and ${t.target}>0 and ${t.budget}>0`,
    ),
  ],
).enableRLS();
const contractId = () =>
  uuid('contract_id')
    .notNull()
    .references(() => contracts.id);
export const plans = pgTable('crop_plans', {
  id: id(),
  contractId: contractId().unique(),
  name: text('name').notNull(),
  source: text('validation_source').notNull(),
  validator: text('validated_by').notNull(),
  validatedAt: date('validated_at').notNull(),
  activities: text('activities').notNull(),
  createdAt: createdAt(),
}).enableRLS();

export const amendments = pgTable(
  'contract_amendments',
  {
    id: id(),
    contractId: contractId(),
    version: integer('version').notNull(),
    changes: jsonb('proposed_changes')
      .$type<{
        target: string;
        budget: string;
        delivery: string;
        price: string;
      }>()
      .notNull(),
    reason: text('reason').notNull(),
    proposedBy: uuid('proposed_by')
      .notNull()
      .references(() => users.id),
    acceptedAt: time('farmer_accepted_at'),
    appliedAt: time('applied_at'),
    rejectedAt: time('rejected_at'),
    createdAt: createdAt(),
  },
  (t) => [
    unique().on(t.contractId, t.version),
    uniqueIndex('one_pending_amendment')
      .on(t.contractId)
      .where(sql`${t.appliedAt} is null and ${t.rejectedAt} is null`),
  ],
).enableRLS();

export const accounts = pgTable(
  'escrow_accounts',
  {
    id: id(),
    contractId: contractId().unique(),
    total: amount('total_allocated'),
    available: amount('available_balance'),
    reserved: amount('reserved_balance').default(sql`0`),
    disbursed: amount('disbursed_balance').default(sql`0`),
    returned: amount('returned_balance').default(sql`0`),
    closedAt: time('closed_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      'balanced_escrow',
      sql`${t.total}=${t.available}+${t.reserved}+${t.disbursed}+${t.returned} and least(${t.available},${t.reserved},${t.disbursed},${t.returned})>=0`,
    ),
  ],
).enableRLS();

export const ledger = pgTable('escrow_transactions', {
  id: id(),
  accountId: uuid('escrow_account_id')
    .notNull()
    .references(() => accounts.id),
  reference: text('reference_key').unique().notNull(),
  kind: text('transaction_type').notNull(),
  amount: amount('amount'),
  before: jsonb('balance_before').notNull(),
  after: jsonb('balance_after').notNull(),
  createdBy: uuid('created_by')
    .notNull()
    .references(() => users.id),
  createdAt: createdAt(),
}).enableRLS();

export const history = pgTable(
  'contract_events',
  {
    id: id(),
    contractId: contractId(),
    action: text('action').notNull(),
    actorId: uuid('actor_id')
      .notNull()
      .references(() => users.id),
    details: jsonb('details').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('contract_history').on(t.contractId, t.createdAt)],
).enableRLS();
