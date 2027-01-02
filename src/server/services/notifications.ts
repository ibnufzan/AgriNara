import 'server-only';

import { and, count, desc, eq, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { assignments } from '@/db/schema/contracts';
import {
  companyFarmers,
  companyMembers,
  farmers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { notifications } from '@/db/schema/notifications';
import type { Tx } from '@/server/repositories/contracts';
import { schedulePushDispatch } from '@/server/services/web-push';

const messages = {
  'contract.sent': ['Kontrak baru siap ditinjau', ['farmer']],
  'contract.accepted': ['Petani menyetujui kontrak', ['admin']],
  'contract.active': ['Kontrak telah diaktifkan', ['farmer', 'officer']],
  'report.submitted': ['Laporan kebun menunggu verifikasi', ['officer']],
  'report.high_risk': ['Laporan kebun mencatat risiko tinggi', ['officer']],
  'report.verified': ['Laporan kebun terverifikasi', ['farmer']],
  'report.revised': ['Laporan kebun perlu direvisi', ['farmer']],
  'report.rejected': ['Laporan kebun ditolak', ['farmer']],
  'procurement.pending': ['Pengadaan menunggu persetujuan', ['officer']],
  'procurement.approved': ['Pengadaan disetujui', ['admin', 'farmer']],
  'procurement.rejected': ['Pengadaan ditolak', ['admin', 'farmer']],
  'procurement.revision': ['Pengadaan dikembalikan untuk revisi', ['admin']],
  'order.created': ['Pesanan baru diterima', ['supplier']],
  'order.confirmed': ['Pesanan dikonfirmasi', ['farmer', 'officer']],
  'voucher.ready': ['Voucher pengambilan tersedia', ['farmer']],
  'order.handover': ['Barang telah diserahkan oleh kios', ['farmer']],
  'order.settled': [
    'Penyelesaian transaksi virtual berhasil',
    ['supplier', 'admin'],
  ],
  'supplier.invited': ['Perusahaan menyiapkan kemitraan kios', ['supplier']],
  'supplier.approved': ['Kemitraan kios disetujui', ['supplier']],
  'activation.accepted': ['Akses mitra telah diaktifkan', ['admin']],
} as const;

type Kind = keyof typeof messages;
type Recipient = 'admin' | 'farmer' | 'officer' | 'supplier';
type Context = {
  companyId: string;
  id?: string;
  farmerId?: string;
  supplierId?: string;
  detail?: string;
};

function buildTitle(baseTitle: string, detail?: string) {
  const clean = detail?.replace(/\s+/g, ' ').trim();
  if (!clean) return baseTitle;
  const clipped =
    clean.length > 180 ? `${clean.slice(0, 177).trimEnd()}...` : clean;
  return `${baseTitle} — ${clipped}`;
}

async function recipients(tx: Tx, role: Recipient, data: Context) {
  if (role === 'admin') {
    return tx
      .select({ id: users.id })
      .from(companyMembers)
      .innerJoin(users, eq(users.id, companyMembers.userId))
      .where(
        and(
          eq(companyMembers.companyId, data.companyId),
          eq(companyMembers.role, 'COMPANY_ADMIN'),
          eq(companyMembers.status, 'active'),
          eq(users.status, 'active'),
        ),
      );
  }
  if (role === 'farmer' && data.farmerId) {
    return tx
      .select({ id: users.id })
      .from(companyFarmers)
      .innerJoin(farmers, eq(farmers.id, companyFarmers.farmerId))
      .innerJoin(users, eq(users.id, farmers.userId))
      .where(
        and(
          eq(companyFarmers.companyId, data.companyId),
          eq(farmers.id, data.farmerId),
          eq(companyFarmers.partnershipStatus, 'active'),
          eq(farmers.status, 'active'),
          eq(users.status, 'active'),
        ),
      );
  }
  if (role === 'officer' && data.farmerId) {
    return tx
      .select({ id: users.id })
      .from(assignments)
      .innerJoin(companyMembers, eq(companyMembers.id, assignments.officerId))
      .innerJoin(users, eq(users.id, companyMembers.userId))
      .where(
        and(
          eq(assignments.companyId, data.companyId),
          eq(assignments.farmerId, data.farmerId),
          isNull(assignments.endedAt),
          eq(companyMembers.role, 'FIELD_OFFICER'),
          eq(companyMembers.status, 'active'),
          eq(users.status, 'active'),
        ),
      );
  }
  if (role === 'supplier' && data.supplierId) {
    return tx
      .select({ id: users.id })
      .from(suppliers)
      .innerJoin(users, eq(users.id, suppliers.userId))
      .where(
        and(
          eq(suppliers.id, data.supplierId),
          eq(suppliers.status, 'active'),
          eq(users.status, 'active'),
        ),
      );
  }
  return [];
}

function destination(kind: Kind, role: Recipient, { companyId, id }: Context) {
  if (role === 'supplier') {
    if (kind === 'order.created') return '/supplier/dashboard/orders';
    if (kind === 'order.settled') return '/supplier/dashboard/settlements';
    if (kind === 'supplier.invited' || kind === 'supplier.approved') {
      return '/supplier/dashboard/profile';
    }
    return '/supplier/dashboard';
  }
  if (role === 'farmer') {
    if (kind === 'contract.sent' || kind === 'contract.active') {
      return id ? '/farmer/dashboard/contracts/' + id : '/farmer/dashboard/contracts';
    }
    if (
      kind === 'report.verified' ||
      kind === 'report.revised' ||
      kind === 'report.rejected'
    ) {
      return '/farmer/dashboard/reports';
    }
    if (
      kind === 'procurement.approved' ||
      kind === 'procurement.rejected' ||
      kind === 'order.confirmed' ||
      kind === 'voucher.ready' ||
      kind === 'order.handover'
    ) {
      return '/farmer/dashboard/vouchers';
    }
    return '/farmer/dashboard';
  }
  if (role === 'officer') {
    if (kind === 'report.submitted' || kind === 'report.high_risk') {
      return '/officer/' + companyId + '/verifications';
    }
    if (kind === 'procurement.pending' || kind === 'order.confirmed') {
      return '/officer/' + companyId + '/approvals';
    }
    if (kind === 'contract.active') {
      return id
        ? '/officer/' + companyId + '/contracts/' + id
        : '/officer/' + companyId + '/farmers';
    }
    return '/officer/' + companyId;
  }
  if (kind === 'contract.accepted') {
    return id
      ? '/company/' + companyId + '/contracts/' + id
      : '/company/' + companyId + '/contracts';
  }
  if (
    kind === 'procurement.approved' ||
    kind === 'procurement.rejected' ||
    kind === 'procurement.revision'
  ) {
    return '/company/' + companyId + '/operations?view=procurement';
  }
  if (kind === 'order.settled') {
    return '/company/' + companyId + '/escrow';
  }
  if (kind === 'activation.accepted') {
    return '/company/' + companyId + '/partners';
  }
  return '/company/' + companyId + (id ? '/contracts/' + id : '/partners');
}

export async function notify(tx: Tx, kind: Kind, context: Context) {
  const [baseTitle, roles] = messages[kind];
  const title = buildTitle(baseTitle, context.detail);
  const rows = new Map<string, typeof notifications.$inferInsert>();
  for (const role of roles) {
    for (const { id } of await recipients(tx, role, context)) {
      rows.set(id, {
        kind,
        title,
        companyId: context.companyId,
        recipientId: id,
        href: destination(kind, role, context),
      });
    }
  }
  if (rows.size) {
    const entries = [...rows.values()];
    await tx.insert(notifications).values(entries);
    schedulePushDispatch(
      entries.map((entry) => ({
        recipientId: entry.recipientId,
        title: 'AgriNara',
        body: entry.title,
        href: entry.href,
        tag: `${entry.kind}:${context.id ?? entry.companyId}`,
      })),
    );
  }
}

function inboxScope(userId: string, companyId?: string) {
  return and(
    eq(notifications.recipientId, userId),
    companyId ? eq(notifications.companyId, companyId) : undefined,
  );
}

export function listNotifications(userId: string, companyId?: string) {
  return db()
    .select()
    .from(notifications)
    .where(inboxScope(userId, companyId))
    .orderBy(desc(notifications.createdAt), desc(notifications.id))
    .limit(100);
}

export async function unreadNotifications(
  userId: string,
  companyId?: string,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const [result] = await connection
    .select({ unread: count() })
    .from(notifications)
    .where(and(inboxScope(userId, companyId), isNull(notifications.readAt)));
  return result.unread;
}

export async function markNotificationsRead(
  userId: string,
  filter: {
    companyId?: string;
    id?: string;
  },
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const changed = await connection
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        inboxScope(userId, filter.companyId),
        isNull(notifications.readAt),
        filter.id ? eq(notifications.id, filter.id) : undefined,
      ),
    )
    .returning({ id: notifications.id });
  return changed.length;
}
