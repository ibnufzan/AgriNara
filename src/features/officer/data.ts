import 'server-only';

import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { accounts, contracts } from '@/db/schema/contracts';
import { companyMembers, users } from '@/db/schema/identity';
import {
  approvals,
  farmReports,
  procurement,
  reportReviews,
} from '@/db/schema/operations';
import { requireCompany } from '@/server/auth/route-access';
import { records, type Scope } from '@/server/repositories/contracts';
import { reports } from '@/server/services/monitoring';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';
import { tradeRows } from '@/server/services/procurement';

export async function officerContext(companyId: string) {
  const membership = await requireCompany(companyId, 'FIELD_OFFICER');
  const scope: Scope = {
    role: 'officer',
    companyId,
    userId: membership.userId,
  };
  return { membership, scope };
}

export async function officerCounts(scope: Scope) {
  const contractList = await records(scope);
  const unread = await unreadNotifications(scope.userId, scope.companyId);
  if (!contractList.length) {
    return { pendingReports: 0, pendingApprovals: 0, unreadNotifications: unread };
  }
  const [reportRows, tradeList] = await Promise.all([
    reports(scope),
    tradeRows(scope),
  ]);
  return {
    pendingReports: reportRows.filter(
      ({ report }) => report.status === 'SUBMITTED',
    ).length,
    pendingApprovals: tradeList.filter(
      ({ request }) => request.status === 'PENDING_APPROVAL',
    ).length,
    unreadNotifications: unread,
  };
}

export async function officerSummaryData(scope: Scope) {
  const contractList = await records(scope);
  const contractIds = contractList.map((row) => row.id);
  const [reportRows, tradeList, escrowRows, notificationItems, unreadCount] =
    await Promise.all([
      contractIds.length ? reports(scope) : Promise.resolve([]),
      contractIds.length ? tradeRows(scope) : Promise.resolve([]),
      contractIds.length
        ? db()
            .select()
            .from(accounts)
            .where(inArray(accounts.contractId, contractIds))
        : Promise.resolve([]),
      listNotifications(scope.userId, scope.companyId),
      unreadNotifications(scope.userId, scope.companyId),
    ]);

  let allocated = 0n;
  let available = 0n;
  let reserved = 0n;
  let disbursed = 0n;
  let returned = 0n;

  for (const row of escrowRows) {
    allocated += row.total;
    available += row.available;
    reserved += row.reserved;
    disbursed += row.disbursed;
    returned += row.returned;
  }

  return {
    contracts: contractList,
    reports: reportRows,
    trades: tradeList,
    escrowRows,
    notifications: notificationItems.slice(0, 4),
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

export type ActivityItem = {
  id: string;
  type: 'VERIFICATION' | 'APPROVAL';
  decision: string;
  contractNumber: string;
  contractId: string;
  title: string;
  notes: string;
  actor: string;
  createdAt: Date;
};

export async function officerActivityData(
  scope: Scope,
): Promise<ActivityItem[]> {
  const contractList = await records(scope);
  const contractIds = contractList.map((row) => row.id);
  if (!contractIds.length) return [];

  const [reviewList, approvalList] = await Promise.all([
    db()
      .select({
        id: reportReviews.id,
        decision: reportReviews.decision,
        notes: reportReviews.notes,
        createdAt: reportReviews.createdAt,
        stage: farmReports.stage,
        contractNumber: contracts.number,
        contractId: contracts.id,
        actor: users.fullName,
      })
      .from(reportReviews)
      .innerJoin(farmReports, eq(farmReports.id, reportReviews.reportId))
      .innerJoin(contracts, eq(contracts.id, farmReports.contractId))
      .innerJoin(users, eq(users.id, reportReviews.reviewerId))
      .where(inArray(farmReports.contractId, contractIds))
      .orderBy(desc(reportReviews.createdAt))
      .limit(100),
    db()
      .select({
        id: approvals.id,
        decision: approvals.decision,
        notes: approvals.reason,
        createdAt: approvals.createdAt,
        total: procurement.total,
        contractNumber: contracts.number,
        contractId: contracts.id,
        actor: users.fullName,
      })
      .from(approvals)
      .innerJoin(procurement, eq(procurement.id, approvals.requestId))
      .innerJoin(contracts, eq(contracts.id, procurement.contractId))
      .innerJoin(users, eq(users.id, approvals.reviewerId))
      .where(inArray(procurement.contractId, contractIds))
      .orderBy(desc(approvals.createdAt))
      .limit(100),
  ]);

  const combined: ActivityItem[] = [
    ...reviewList.map((item) => ({
      id: 'rev-' + item.id,
      type: 'VERIFICATION' as const,
      decision: item.decision,
      contractNumber: item.contractNumber,
      contractId: item.contractId,
      title: `Keputusan laporan: ${item.stage}`,
      notes: item.notes,
      actor: item.actor,
      createdAt: item.createdAt,
    })),
    ...approvalList.map((item) => ({
      id: 'apr-' + item.id,
      type: 'APPROVAL' as const,
      decision: item.decision,
      contractNumber: item.contractNumber,
      contractId: item.contractId,
      title: `Keputusan pengadaan (${item.contractNumber})`,
      notes: item.notes,
      actor: item.actor,
      createdAt: item.createdAt,
    })),
  ];

  return combined.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

export async function officerMemberDetails(companyId: string, userId: string) {
  const [row] = await db()
    .select({
      approvalLimit: companyMembers.approvalLimit,
      status: companyMembers.status,
      joinedAt: companyMembers.joinedAt,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
    })
    .from(companyMembers)
    .innerJoin(users, eq(users.id, companyMembers.userId))
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, userId),
        eq(companyMembers.role, 'FIELD_OFFICER'),
      ),
    );
  return row ?? null;
}

export function attachmentViewHref(
  reportId: string,
  attachmentId: string,
  companyId: string,
) {
  const query = new URLSearchParams({
    role: 'officer',
    companyId,
    view: '1',
  });
  return `/api/v1/farm-reports/${reportId}/attachments/${attachmentId}?${query.toString()}`;
}
