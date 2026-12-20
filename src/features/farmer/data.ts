import 'server-only';

import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { accounts, contracts, ledger, plans } from '@/db/schema/contracts';
import { requireFarmer } from '@/server/auth/route-access';
import { records, type Scope } from '@/server/repositories/contracts';
import { reports } from '@/server/services/monitoring';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';
import { tradeRows } from '@/server/services/procurement';

export async function farmerContext() {
  const account = await requireFarmer();
  const scope: Scope = { role: 'farmer', userId: account.id };
  return { account, scope };
}

export async function farmerCounts(scope: Scope) {
  const [contractList, unread] = await Promise.all([
    records(scope),
    unreadNotifications(scope.userId),
  ]);
  if (!contractList.length) {
    return {
      pendingContracts: 0,
      revisionReports: 0,
      activeVouchers: 0,
      unreadNotifications: unread,
    };
  }
  const [reportRows, tradeList] = await Promise.all([
    reports(scope),
    tradeRows(scope),
  ]);
  return {
    pendingContracts: contractList.filter(
      (c) => c.status === 'PENDING_ACCEPTANCE',
    ).length,
    revisionReports: reportRows.filter(
      ({ report }) => report.status === 'REVISION_REQUESTED',
    ).length,
    activeVouchers: tradeList.filter(
      ({ order }) =>
        order &&
        ['CONFIRMED', 'PREPARING', 'READY', 'HANDED_OVER'].includes(
          order.status,
        ),
    ).length,
    unreadNotifications: unread,
  };
}

export async function farmerDashboardData(scope: Scope) {
  const contractList = await records(scope);
  const contractIds = contractList.map((row) => row.id);

  const [
    reportRows,
    tradeList,
    escrowRows,
    planRows,
    notificationItems,
    unreadCount,
  ] = await Promise.all([
    contractIds.length ? reports(scope) : Promise.resolve([]),
    contractIds.length ? tradeRows(scope) : Promise.resolve([]),
    contractIds.length
      ? db()
          .select({
            account: accounts,
            contractNumber: contracts.number,
          })
          .from(accounts)
          .innerJoin(contracts, eq(contracts.id, accounts.contractId))
          .where(inArray(accounts.contractId, contractIds))
      : Promise.resolve([]),
    contractIds.length
      ? db()
          .select({
            plan: plans,
            contractNumber: contracts.number,
            crop: contracts.crop,
            variety: contracts.variety,
            status: contracts.status,
          })
          .from(plans)
          .innerJoin(contracts, eq(contracts.id, plans.contractId))
          .where(inArray(plans.contractId, contractIds))
      : Promise.resolve([]),
    listNotifications(scope.userId),
    unreadNotifications(scope.userId),
  ]);

  const accountIds = escrowRows.map((row) => row.account.id);
  const ledgerRows = accountIds.length
    ? await db()
        .select({
          entry: ledger,
          accountId: ledger.accountId,
        })
        .from(ledger)
        .where(inArray(ledger.accountId, accountIds))
        .orderBy(desc(ledger.createdAt))
        .limit(100)
    : [];

  let allocated = 0n;
  let available = 0n;
  let reserved = 0n;
  let disbursed = 0n;
  let returned = 0n;

  for (const row of escrowRows) {
    allocated += row.account.total;
    available += row.account.available;
    reserved += row.account.reserved;
    disbursed += row.account.disbursed;
    returned += row.account.returned;
  }

  return {
    contracts: contractList,
    reports: reportRows,
    trades: tradeList,
    escrowRows,
    ledgerRows,
    planRows,
    notifications: notificationItems,
    unreadCount,
    escrowTotals: {
      allocated,
      available,
      reserved,
      disbursed,
      returned,
    },
  };
}

export function farmerAttachmentHref(reportId: string, attachmentId: string) {
  const query = new URLSearchParams({
    role: 'farmer',
    view: '1',
  });
  return `/api/v1/farm-reports/${reportId}/attachments/${attachmentId}?${query.toString()}`;
}
