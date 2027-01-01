import 'server-only';

import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/db';
import { agentRuns, agentToolCalls } from '@/db/schema/agents';
import { accounts, contracts, farms } from '@/db/schema/contracts';
import { companyMembers, users } from '@/db/schema/identity';
import {
  approvals,
  farmReports,
  procurement,
  reportReviews,
} from '@/db/schema/operations';
import { requireCompany } from '@/server/auth/route-access';
import { records, type Scope } from '@/server/repositories/contracts';
import { reportDetailsBatch, reports } from '@/server/services/monitoring';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';
import { tradeRows } from '@/server/services/procurement';
import { cachedRead } from '@/server/read-cache';

const cachedOfficerRecords = cache((companyId: string, userId: string) =>
  cachedRead(`officer:records:${companyId}:${userId}`, () =>
    records({ role: 'officer', companyId, userId }),
  ),
);
const cachedOfficerReports = cache((companyId: string, userId: string) =>
  cachedRead(`officer:reports:${companyId}:${userId}`, async () => {
    const contractList = await cachedOfficerRecords(companyId, userId);
    const ids = contractList.map((row) => row.id);
    if (!ids.length) return [];
    return reports({ role: 'officer', companyId, userId }, undefined, ids);
  }),
);
const cachedOfficerTrades = cache((companyId: string, userId: string) =>
  cachedRead(`officer:trades:${companyId}:${userId}`, async () => {
    const contractList = await cachedOfficerRecords(companyId, userId);
    const ids = contractList.map((row) => row.id);
    if (!ids.length) return [];
    return tradeRows({ role: 'officer', companyId, userId }, ids);
  }),
);
const cachedOfficerNotifications = cache((userId: string, companyId: string) =>
  cachedRead(`officer:notifications:${companyId}:${userId}`, () =>
    listNotifications(userId, companyId),
  ),
);
const cachedOfficerUnread = cache((userId: string, companyId: string) =>
  cachedRead(`officer:unread:${companyId}:${userId}`, () =>
    unreadNotifications(userId, companyId),
  ),
);

export function officerContractsList(scope: Scope) {
  return cachedOfficerRecords(scope.companyId ?? '', scope.userId);
}

export function officerReportsList(scope: Scope) {
  return cachedOfficerReports(scope.companyId ?? '', scope.userId);
}

export function officerTradesList(scope: Scope) {
  return cachedOfficerTrades(scope.companyId ?? '', scope.userId);
}

export function officerNotificationsList(scope: Scope) {
  return cachedOfficerNotifications(scope.userId, scope.companyId ?? '');
}

export function officerUnreadCount(scope: Scope) {
  return cachedOfficerUnread(scope.userId, scope.companyId ?? '');
}

export function officerFarmCoords(companyId: string, farmIds: string[]) {
  const sortedIds = Array.from(new Set(farmIds)).sort();
  if (!sortedIds.length) return Promise.resolve([]);
  const key = sortedIds.join(',');
  return cachedRead(`officer:farm-coords:${companyId}:${key}`, () =>
    db()
      .select({
        id: farms.id,
        latitude: farms.latitude,
        longitude: farms.longitude,
      })
      .from(farms)
      .where(and(eq(farms.companyId, companyId), inArray(farms.id, sortedIds))),
  );
}

export function officerReportDetails(
  scope: Scope,
  reportList: Parameters<typeof reportDetailsBatch>[1],
) {
  if (!reportList.length) return Promise.resolve([]);
  const key = `officer:report-details:${scope.companyId ?? ''}:${scope.userId}:${reportList
    .map((r) => `${r.id}:${r.status}`)
    .join(',')}`;
  return cachedRead(key, () => reportDetailsBatch(scope, reportList));
}

export const officerContext = cache(async (companyId: string) => {
  const membership = await requireCompany(companyId, 'FIELD_OFFICER');
  const scope: Scope = {
    role: 'officer',
    companyId,
    userId: membership.userId,
  };
  return { membership, scope };
});

const loadOfficerCounts = cache(async (companyId: string, userId: string) => {
  return cachedRead(`officer:counts:${companyId}:${userId}`, async () => {
    const [[row], unread] = await Promise.all([
      db().execute<{
        pending_reports: number;
        pending_approvals: number;
      }>(sql`
        with scoped as (
          select c.id
          from contracts c
          join companies co on co.id = c.company_id
          join company_farmers cf
            on cf.company_id = c.company_id and cf.farmer_id = c.farmer_id
          join field_assignments fa
            on fa.company_id = c.company_id
            and fa.farmer_id = c.farmer_id
            and fa.ended_at is null
          join company_members cm on cm.id = fa.officer_member_id
          where c.company_id = ${companyId}
            and co.status = 'active'
            and cf.partnership_status = 'active'
            and cm.user_id = ${userId}
            and cm.status = 'active'
            and cm.role = 'FIELD_OFFICER'
            and c.status <> 'DRAFT'
        )
        select
          (
            select count(*)::integer
            from farm_reports r
            where r.contract_id in (select id from scoped)
              and r.status = 'SUBMITTED'
          ) as pending_reports,
          (
            select count(*)::integer
            from procurement_requests pr
            where pr.contract_id in (select id from scoped)
              and pr.status = 'PENDING_APPROVAL'
          ) as pending_approvals
      `),
      cachedOfficerUnread(userId, companyId),
    ]);
    return {
      pendingReports: row?.pending_reports ?? 0,
      pendingApprovals: row?.pending_approvals ?? 0,
      unreadNotifications: unread,
    };
  });
});

export function officerCounts(scope: Scope) {
  return loadOfficerCounts(scope.companyId ?? '', scope.userId);
}

export function computeContractProgress(
  startDate: string,
  harvestDate: string,
  referenceMs = Date.now(),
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

const loadOfficerInsights = cache(
  (companyId: string, userId: string): Promise<OfficerAgentInsight[]> =>
    cachedRead(`officer:insights:${companyId}:${userId}`, async () => {
    const contractList = await cachedOfficerRecords(companyId, userId);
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
  }),
);

export function officerAgentInsights(scope: Scope) {
  return loadOfficerInsights(scope.companyId ?? '', scope.userId);
}

const loadOfficerSummary = cache((companyId: string, userId: string) =>
  cachedRead(`officer:summary:${companyId}:${userId}`, async () => {
  const nowMs = Date.now();
  const contractList = await cachedOfficerRecords(companyId, userId);
  const contractIds = contractList.map((row) => row.id);
  const [
    reportRows,
    tradeList,
    escrowRows,
    notificationItems,
    unreadCount,
    insights,
  ] = await Promise.all([
    contractIds.length
      ? cachedOfficerReports(companyId, userId)
      : Promise.resolve([]),
    contractIds.length
      ? cachedOfficerTrades(companyId, userId)
      : Promise.resolve([]),
    contractIds.length
      ? db()
          .select()
          .from(accounts)
          .where(inArray(accounts.contractId, contractIds))
      : Promise.resolve([]),
    cachedOfficerNotifications(userId, companyId),
    cachedOfficerUnread(userId, companyId),
    loadOfficerInsights(companyId, userId),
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
  }),
);

export function officerSummaryData(scope: Scope) {
  return loadOfficerSummary(scope.companyId ?? '', scope.userId);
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

const loadOfficerActivity = cache(
  (companyId: string, userId: string): Promise<ActivityItem[]> =>
    cachedRead(`officer:activity:${companyId}:${userId}`, async () => {
    const contractList = await cachedOfficerRecords(companyId, userId);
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
  }),
);

export function officerActivityData(scope: Scope) {
  return loadOfficerActivity(scope.companyId ?? '', scope.userId);
}

export const officerMemberDetails = cache(
  (companyId: string, userId: string) =>
    cachedRead(`officer:member:${companyId}:${userId}`, async () => {
      const [row] = await db()
        .select({
          approvalLimit: companyMembers.approvalLimit,
          status: companyMembers.status,
          joinedAt: companyMembers.joinedAt,
          fullName: users.fullName,
          email: users.email,
          phone: users.phone,
          avatarUrl: users.avatarUrl,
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
    }),
);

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
