import 'server-only';

import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from '@/db';
import { contracts } from '@/db/schema/contracts';
import {
  companies,
  companySuppliers,
  farmers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { profile, verifiedSessionUserId } from '@/server/auth/access';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';
import {
  supplierCatalog,
  tradeRows,
  type SupplierScope,
} from '@/server/services/procurement';
import { cachedRead } from '@/server/read-cache';

export const LOW_STOCK_THRESHOLD = 5;

export function parseStockNumber(value: string): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

export function integerStockString(value: string): string {
  return String(Math.max(0, Math.trunc(parseStockNumber(value))));
}

export function formatStockInt(value: string): string {
  const n = Math.max(0, Math.trunc(parseStockNumber(value)));
  return new Intl.NumberFormat('id-ID').format(n);
}

export const supplierContext = cache(async () => {
  const userId = await verifiedSessionUserId();
  if (!userId) redirect('/login');

  const [account, supplier] = await Promise.all([
    profile(),
    cachedRead(`supplier:context:${userId}`, async () => {
      const [row] = await db()
        .select()
        .from(suppliers)
        .where(
          and(eq(suppliers.userId, userId), eq(suppliers.status, 'active')),
        );
      return row ?? null;
    }),
  ]);

  if (account?.status !== 'active') redirect('/login');
  if (!supplier) notFound();

  const scope: SupplierScope = {
    role: 'supplier',
    userId: account.id,
    supplierId: supplier.id,
  };

  return {
    account,
    supplier,
    scope,
  };
});

export const supplierPartnerships = cache((supplierId: string) =>
  cachedRead(`supplier:partnerships:${supplierId}`, () =>
    db()
      .select({
        id: companySuppliers.id,
        companyId: companies.id,
        companyName: companies.name,
        industry: companies.industry,
        address: companies.address,
        partnershipStatus: companySuppliers.partnershipStatus,
        approvedAt: companySuppliers.approvedAt,
        createdAt: companySuppliers.createdAt,
      })
      .from(companySuppliers)
      .innerJoin(companies, eq(companies.id, companySuppliers.companyId))
      .where(eq(companySuppliers.supplierId, supplierId))
      .orderBy(desc(companySuppliers.createdAt)),
  ),
);

const cachedSupplierTrades = cache((userId: string, supplierId: string) =>
  cachedRead(`supplier:trades:${supplierId}`, () =>
    tradeRows({ role: 'supplier', userId, supplierId }),
  ),
);
const cachedSupplierCatalog = cache((userId: string, supplierId: string) =>
  cachedRead(`supplier:catalog:${supplierId}`, () =>
    supplierCatalog({ role: 'supplier', userId, supplierId }),
  ),
);
const cachedSupplierNotifications = cache((userId: string) =>
  cachedRead(`supplier:notifications:${userId}`, () =>
    listNotifications(userId),
  ),
);
const cachedSupplierUnread = cache((userId: string) =>
  cachedRead(`supplier:unread:${userId}`, () => unreadNotifications(userId)),
);

export function supplierCatalogList(scope: SupplierScope) {
  return cachedSupplierCatalog(scope.userId, scope.supplierId);
}

export function supplierUnreadCount(scope: SupplierScope) {
  return cachedSupplierUnread(scope.userId);
}

const loadSupplierCounts = cache(async (userId: string, supplierId: string) => {
  return cachedRead(`supplier:counts:${supplierId}:${userId}`, async () => {
    const [[row], unread] = await Promise.all([
      db().execute<{
        pending_confirmation: number;
        processing_orders: number;
        ready_for_handover: number;
        low_stock_count: number;
      }>(sql`
        select
          (
            select count(*)::integer
            from orders o
            join procurement_requests pr on pr.id = o.request_id
            where pr.supplier_id = ${supplierId}
              and o.status = 'CREATED'
          ) as pending_confirmation,
          (
            select count(*)::integer
            from orders o
            join procurement_requests pr on pr.id = o.request_id
            where pr.supplier_id = ${supplierId}
              and o.status in ('CONFIRMED', 'PREPARING')
          ) as processing_orders,
          (
            select count(*)::integer
            from orders o
            join procurement_requests pr on pr.id = o.request_id
            where pr.supplier_id = ${supplierId}
              and o.status = 'READY'
          ) as ready_for_handover,
          (
            select count(*)::integer
            from products p
            where p.supplier_id = ${supplierId}
              and p.available <= ${LOW_STOCK_THRESHOLD}
          ) as low_stock_count
      `),
      cachedSupplierUnread(userId),
    ]);
    return {
      pendingConfirmation: row?.pending_confirmation ?? 0,
      processingOrders: row?.processing_orders ?? 0,
      readyForHandover: row?.ready_for_handover ?? 0,
      lowStockCount: row?.low_stock_count ?? 0,
      unreadNotifications: unread,
    };
  });
});

export function supplierCounts(scope: SupplierScope) {
  return loadSupplierCounts(scope.userId, scope.supplierId);
}

export type SupplierOrderMeta = {
  companyName: string;
  farmerName: string;
  crop: string;
  variety: string | null;
};

const loadSupplierOrdersData = cache((userId: string, supplierId: string) =>
  cachedRead(`supplier:orders:${supplierId}`, async () => {
    const rows = await cachedSupplierTrades(userId, supplierId);

    const withOrders = rows.filter(
      (
        row,
      ): row is typeof row & { order: NonNullable<typeof row.order> } =>
        row.order !== null,
    );

    const contractIds = Array.from(
      new Set(withOrders.map((row) => row.request.contractId)),
    );

    const metaMap = new Map<string, SupplierOrderMeta>();
    if (contractIds.length > 0) {
      const metaRows = await db()
        .select({
          contractId: contracts.id,
          companyName: companies.name,
          farmerName: users.fullName,
          crop: contracts.crop,
          variety: contracts.variety,
        })
        .from(contracts)
        .innerJoin(companies, eq(companies.id, contracts.companyId))
        .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
        .innerJoin(users, eq(users.id, farmers.userId))
        .where(inArray(contracts.id, contractIds));

      for (const m of metaRows) {
        metaMap.set(m.contractId, {
          companyName: m.companyName,
          farmerName: m.farmerName,
          crop: m.crop,
          variety: m.variety,
        });
      }
    }

    let settledTotal = 0n;
    let awaitingReceiptTotal = 0n;
    let activePipelineTotal = 0n;
    let cancelledOrRejectedTotal = 0n;
    const currentTime = Date.now();

    const orders = withOrders.map((row) => {
      const status = row.order.status;
      if (status === 'RECEIVED') settledTotal += row.request.total;
      else if (status === 'HANDED_OVER') awaitingReceiptTotal += row.request.total;
      else if (
        status === 'CREATED' ||
        status === 'CONFIRMED' ||
        status === 'PREPARING' ||
        status === 'READY'
      ) {
        activePipelineTotal += row.request.total;
      } else if (status === 'CANCELLED' || status === 'REJECTED') {
        cancelledOrRejectedTotal += row.request.total;
      }

      const voucherExpired = row.order.voucherExpiresAt
        ? new Date(row.order.voucherExpiresAt).getTime() < currentTime
        : false;

      return {
        ...row,
        voucherExpired,
        meta: metaMap.get(row.request.contractId) ?? {
          companyName: 'Perusahaan mitra',
          farmerName: 'Petani mitra',
          crop: '-',
          variety: null,
        },
      };
    });

    return {
      orders,
      totals: {
        settledTotal,
        awaitingReceiptTotal,
        activePipelineTotal,
        cancelledOrRejectedTotal,
      },
    };
  }),
);

export function supplierOrdersData(scope: SupplierScope) {
  return loadSupplierOrdersData(scope.userId, scope.supplierId);
}

const loadSupplierDashboardData = cache((userId: string, supplierId: string) =>
  cachedRead(`supplier:dashboard:${supplierId}`, async () => {
    const [ordersData, catalog, notificationItems, unreadCount] =
      await Promise.all([
        loadSupplierOrdersData(userId, supplierId),
        cachedSupplierCatalog(userId, supplierId),
        cachedSupplierNotifications(userId),
        cachedSupplierUnread(userId),
      ]);

    return {
      orders: ordersData.orders,
      catalog,
      notifications: notificationItems,
      unreadCount,
      totals: ordersData.totals,
    };
  }),
);

export function supplierDashboardData(scope: SupplierScope) {
  return loadSupplierDashboardData(scope.userId, scope.supplierId);
}
