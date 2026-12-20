import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { companies, createdAt, suppliers, updatedAt, users } from './identity';
import { contracts } from './contracts';

const id = () => uuid('id').primaryKey().defaultRandom();
const contract = () =>
  uuid('contract_id')
    .notNull()
    .references(() => contracts.id);
const user = (name: string) =>
  uuid(name)
    .notNull()
    .references(() => users.id);
const dateTime = (name: string) => timestamp(name, { withTimezone: true });
const money = (name: string) => bigint(name, { mode: 'bigint' }).notNull();
export const inviteRole = pgEnum('invitation_role', [
  'FIELD_OFFICER',
  'FARMER',
]);

export const invitations = pgTable(
  'invitations',
  {
    id: id(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id),
    role: inviteRole('target_role').notNull(),
    email: text('email').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    targetUserId: uuid('target_user_id').references(() => users.id),
    sentAt: dateTime('sent_at'),
    revokedAt: dateTime('revoked_at'),
    invitedBy: user('invited_by'),
    expiresAt: dateTime('expires_at').notNull(),
    acceptedAt: dateTime('accepted_at'),
    createdAt: createdAt(),
  },
  (t) => [index('invitation_company').on(t.companyId)],
).enableRLS();

export const audit = pgTable(
  'audit_logs',
  {
    id: id(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id),
    actorId: user('actor_id'),
    action: text('action').notNull(),
    targetId: uuid('target_id').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('audit_company_time').on(t.companyId, t.createdAt)],
).enableRLS();

export const reportStatus = pgEnum('farm_report_status', [
  'DRAFT',
  'SUBMITTED',
  'VERIFIED',
  'REJECTED',
  'REVISION_REQUESTED',
]);

export const farmReports = pgTable(
  'farm_reports',
  {
    id: id(),
    contractId: contract(),
    authorId: user('author_id'),
    stage: text('stage').notNull(),
    notes: text('notes').notNull(),
    risk: text('risk').notNull(),
    status: reportStatus('status').notNull().default('DRAFT'),
    submittedAt: dateTime('submitted_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('farm_report_contract').on(t.contractId, t.createdAt)],
).enableRLS();

export const reportReviews = pgTable('farm_report_reviews', {
  id: id(),
  reportId: uuid('report_id')
    .notNull()
    .references(() => farmReports.id),
  reviewerId: user('reviewer_id'),
  decision: reportStatus('decision').notNull(),
  notes: text('notes').notNull(),
  createdAt: createdAt(),
}).enableRLS();

export const productStock = pgTable(
  'products',
  {
    id: id(),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => suppliers.id),
    name: text('name').notNull(),
    unit: text('unit').notNull(),
    unitPrice: money('unit_price'),
    available: numeric('available').notNull().default('0'),
    reserved: numeric('reserved').notNull().default('0'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('product_supplier').on(t.supplierId),
    check(
      'product_quantities',
      sql`${t.unitPrice} > 0 and ${t.available} >= 0 and ${t.reserved} >= 0`,
    ),
  ],
).enableRLS();

export const procurementStatus = pgEnum('procurement_status', [
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'REVISION_REQUESTED',
]);
export type ProcurementItem = {
  productId: string;
  quantity: number;
  unitPrice: string;
  name?: string;
  unit?: string;
};

export const procurement = pgTable(
  'procurement_requests',
  {
    id: id(),
    contractId: contract(),
    reportId: uuid('report_id')
      .notNull()
      .references(() => farmReports.id),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => suppliers.id),
    items: jsonb('items').$type<ProcurementItem[]>().notNull(),
    total: money('total_cost'),
    rationale: text('rationale').notNull(),
    version: uuid('version').notNull().defaultRandom(),
    status: procurementStatus('status').notNull().default('PENDING_APPROVAL'),
    submittedBy: user('submitted_by'),
    createdAt: createdAt(),
  },
  (t) => [
    index('procurement_contract').on(t.contractId),
    check('procurement_positive', sql`${t.total} > 0`),
  ],
).enableRLS();

export const approvals = pgTable(
  'approvals',
  {
    id: id(),
    requestId: uuid('request_id')
      .notNull()
      .references(() => procurement.id),
    version: uuid('version').notNull(),
    reviewerId: user('reviewer_id'),
    decision: procurementStatus('decision').notNull(),
    reason: text('reason').notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.requestId, t.version)],
).enableRLS();

export const orderStatus = pgEnum('order_status', [
  'CREATED',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'HANDED_OVER',
  'RECEIVED',
  'CANCELLED',
  'REJECTED',
]);

export const orders = pgTable('orders', {
  id: id(),
  requestId: uuid('request_id')
    .notNull()
    .unique()
    .references(() => procurement.id),
  status: orderStatus('status').notNull().default('CREATED'),
  voucher: uuid('voucher_code').unique(),
  voucherExpiresAt: dateTime('voucher_expires_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}).enableRLS();
