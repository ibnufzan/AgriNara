import {
  check,
  index,
  integer,
  pgTable,
  text,
  uuid,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { createdAt } from './identity';
import { farmReports } from './operations';

export const reportAttachments = pgTable(
  'farm_report_attachments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reportId: uuid('report_id')
      .notNull()
      .references(() => farmReports.id),
    storagePath: text('storage_path').notNull().unique(),
    fileType: text('file_type').notNull(),
    fileSize: integer('file_size').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index('report_attachments_report').on(t.reportId, t.createdAt),
    check('report_attachment_size', sql`${t.fileSize} between 1 and 3145728`),
    check(
      'report_attachment_type',
      sql`${t.fileType} in ('image/jpeg', 'image/png', 'image/webp')`,
    ),
  ],
).enableRLS();
