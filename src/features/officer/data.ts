import 'server-only';

import { and, desc, eq, inArray } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/db';
import { agentRuns, agentToolCalls } from '@/db/schema/agents';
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

export const officerContext = cache(async (companyId: string) => {
  const membership = await requireCompany(companyId, 'FIELD_OFFICER');
  const scope: Scope = {
    role: 'officer',
    companyId,
    userId: membership.userId,
  };
  return { membership, scope };
});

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

export function computeContractProgress(
  startDate: string,
  harvestDate: string,
  referenceMs: number,
) {
  const startMs = new Date(startDate + 'T00:00:00+07:00').getTime();
  const harvestMs = new Date(harvestDate + 'T00:00:00+07:00').getTime();
  const totalSpan = Math.max(1, harvestMs - startMs);
  const elapsedMs = Math.max(0, referenceMs - startMs);
  return Math.max(0, Math.min(100, Math.round((elapsedMs / totalSpan) * 100)));
}

export type OfficerAgentInsight = {
  id: string;
  contractId: string;
  contractNumber: string;
  farmName: string;
  farmerName: string;
  crop: string;
  triggerType: string;
  modelName: string;
  status: string;
  category: 'Peringatan' | 'Rekomendasi' | 'Informasi';
  summary: string;
  contextSnapshot: Record<string, unknown> | null;
  createdAt: string;
  toolCalls: Array<{
    id: string;
    toolName: string;
    status: string;
    durationMs: number | null;
  }>;
};

export async function officerAgentInsights(
  scope: Scope,
): Promise<OfficerAgentInsight[]> {
  const contractList = await records(scope);
  if (!contractList.length) return [];

  const contractIds = contractList.map((c) => c.id);
  const contractById = new Map(contractList.map((c) => [c.id, c]));

  const runs = await db()
    .select()
    .from(agentRuns)
    .where(inArray(agentRuns.contractId, contractIds))
    .orderBy(desc(agentRuns.createdAt))
    .limit(30);

  if (!runs.length) return [];

  const runIds = runs.map((r) => r.id);
  const calls = await db()
    .select()
    .from(agentToolCalls)
    .where(inArray(agentToolCalls.agentRunId, runIds))
    .orderBy(agentToolCalls.createdAt);

  const callsByRun = new Map<string, typeof calls>();
  for (const call of calls) {
    const arr = callsByRun.get(call.agentRunId) ?? [];
    arr.push(call);
    callsByRun.set(call.agentRunId, arr);
  }

  return runs.map((run) => {
    const c = contractById.get(run.contractId);
    const category: 'Peringatan' | 'Rekomendasi' | 'Informasi' =
      run.triggerType === 'WEATHER_RISK_DETECTION' ||
      run.triggerType === 'INVENTORY_EXCEPTION' ||
      run.status === 'FAILED'
        ? 'Peringatan'
        : run.status === 'WAITING_APPROVAL' ||
            run.triggerType === 'FARM_REPORT_VERIFIED' ||
            run.triggerType === 'FARM_REPORT_SUBMITTED'
          ? 'Rekomendasi'
          : 'Informasi';

    return {
      id: run.id,
      contractId: run.contractId,
      contractNumber: c?.number ?? '-',
      farmName: c?.farm ?? 'Lahan binaan',
      farmerName: c?.farmer ?? 'Petani binaan',
      crop: c?.crop ?? '-',
      triggerType: run.triggerType,
      modelName: run.modelName,
      status: run.status,
      category,
      summary:
        run.resultSummary ??
        `Analisis agen (${run.triggerType}) untuk ${c?.farm ?? 'lahan binaan'}.`,
      contextSnapshot:
        run.contextSnapshot && typeof run.contextSnapshot === 'object'
          ? (run.contextSnapshot as Record<string, unknown>)
          : null,
      createdAt: run.createdAt.toISOString(),
      toolCalls: (callsByRun.get(run.id) ?? []).map((tc) => ({
        id: tc.id,
        toolName: tc.toolName,
        status: tc.status,
        durationMs: tc.durationMs,
      })),
    };
  });
}

export async function officerSummaryData(scope: Scope) {
  const nowMs = Date.now();
  const contractList = await records(scope);
  const contractIds = contractList.map((row) => row.id);
  const [
    reportRows,
    tradeList,
    escrowRows,
    notificationItems,
    unreadCount,
    insights,
  ] = await Promise.all([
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
    officerAgentInsights(scope),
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

  const contractProgress = new Map(
    contractList.map((c) => [
      c.id,
      computeContractProgress(c.start, c.harvest, nowMs),
    ]),
  );

  return {
    nowMs,
    contracts: contractList,
    contractProgress,
    reports: reportRows,
    trades: tradeList,
    escrowRows,
    insights,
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
