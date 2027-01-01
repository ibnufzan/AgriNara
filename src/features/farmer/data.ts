import 'server-only';

import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { z } from 'zod';
import { db } from '@/db';
import { agentRuns } from '@/db/schema/agents';
import {
  accounts,
  contracts,
  farms,
  ledger,
  plans,
} from '@/db/schema/contracts';
import { farmers } from '@/db/schema/identity';
import { reportAttachments } from '@/db/schema/report-attachments';
import { profile, verifiedSessionUserId } from '@/server/auth/access';
import { records, type Scope } from '@/server/repositories/contracts';
import { reportDetailsBatch, reports } from '@/server/services/monitoring';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';
import { tradeRows } from '@/server/services/procurement';
import { cachedRead } from '@/server/read-cache';

export const CULTIVATION_PHASES = [
  'Persiapan',
  'Penanaman',
  'Vegetatif',
  'Generatif',
  'Panen',
] as const;

const cachedFarmerRecords = cache((userId: string) =>
  cachedRead(`farmer:records:${userId}`, () =>
    records({ role: 'farmer', userId }),
  ),
);
const cachedFarmerReports = cache((userId: string) =>
  cachedRead(`farmer:reports:${userId}`, async () => {
    const contractList = await cachedFarmerRecords(userId);
    const ids = contractList.map((row) => row.id);
    if (!ids.length) return [];
    return reports({ role: 'farmer', userId }, undefined, ids);
  }),
);
const cachedFarmerTrades = cache((userId: string) =>
  cachedRead(`farmer:trades:${userId}`, async () => {
    const contractList = await cachedFarmerRecords(userId);
    const ids = contractList.map((row) => row.id);
    if (!ids.length) return [];
    return tradeRows({ role: 'farmer', userId }, ids);
  }),
);
const cachedFarmerNotifications = cache((userId: string) =>
  cachedRead(`farmer:notifications:${userId}`, () => listNotifications(userId)),
);
const cachedFarmerUnread = cache((userId: string) =>
  cachedRead(`farmer:unread:${userId}`, () => unreadNotifications(userId)),
);

export function farmerContractsList(scope: Scope) {
  return cachedFarmerRecords(scope.userId);
}

export function farmerReportsList(scope: Scope) {
  return cachedFarmerReports(scope.userId);
}

export function farmerReportDetails(
  scope: Scope,
  reportList: Parameters<typeof reportDetailsBatch>[1],
) {
  if (!reportList.length) return Promise.resolve([]);
  const key = `farmer:report-details:${scope.userId}:${reportList
    .map((r) => `${r.id}:${r.status}`)
    .join(',')}`;
  return cachedRead(key, () => reportDetailsBatch(scope, reportList));
}

export function farmerTradesList(scope: Scope) {
  return cachedFarmerTrades(scope.userId);
}

export async function farmerVouchersData(scope: Scope) {
  const trades = await cachedFarmerTrades(scope.userId);
  return { trades, nowMs: Date.now() };
}

export function farmerNotificationsList(scope: Scope) {
  return cachedFarmerNotifications(scope.userId);
}

export function farmerUnreadCount(scope: Scope) {
  return cachedFarmerUnread(scope.userId);
}

export function farmerFarmCoords(userId: string, farmIds: string[]) {
  const sortedIds = Array.from(new Set(farmIds)).sort();
  if (!sortedIds.length) return Promise.resolve([]);
  const key = sortedIds.join(',');
  return cachedRead(`farmer:farm-coords:${userId}:${key}`, () =>
    db()
      .select({
        id: farms.id,
        latitude: farms.latitude,
        longitude: farms.longitude,
      })
      .from(farms)
      .where(inArray(farms.id, sortedIds)),
  );
}

export const farmerContext = cache(async () => {
  const userId = await verifiedSessionUserId();
  if (!userId) redirect('/login');
  const [account, farmerProfile] = await Promise.all([
    profile(),
    cachedRead(`farmer:profile:${userId}`, async () => {
      const [row] = await db()
        .select()
        .from(farmers)
        .where(and(eq(farmers.userId, userId), eq(farmers.status, 'active')));
      return row ?? null;
    }),
  ]);
  if (account?.status !== 'active') redirect('/login');
  if (!farmerProfile) notFound();
  const scope: Scope = { role: 'farmer', userId: account.id };
  return { account, farmerProfile, scope };
});

const loadFarmerCounts = cache(async (userId: string) => {
  return cachedRead(`farmer:counts:${userId}`, async () => {
    const [[row], unread] = await Promise.all([
      db().execute<{
        pending_contracts: number;
        revision_reports: number;
        active_vouchers: number;
      }>(sql`
        with scoped as (
          select c.id, c.status
          from contracts c
          join companies co on co.id = c.company_id
          join farmers f on f.id = c.farmer_id
          join company_farmers cf
            on cf.company_id = c.company_id and cf.farmer_id = c.farmer_id
          where f.user_id = ${userId}
            and f.status = 'active'
            and co.status = 'active'
            and cf.partnership_status = 'active'
            and c.status <> 'DRAFT'
        )
        select
          (
            select count(*)::integer
            from scoped
            where status = 'PENDING_ACCEPTANCE'
          ) as pending_contracts,
          (
            select count(*)::integer
            from farm_reports r
            where r.contract_id in (select id from scoped)
              and r.status = 'REVISION_REQUESTED'
          ) as revision_reports,
          (
            select count(*)::integer
            from orders o
            join procurement_requests pr on pr.id = o.request_id
            where pr.contract_id in (select id from scoped)
              and o.status in ('CONFIRMED', 'PREPARING', 'READY', 'HANDED_OVER')
          ) as active_vouchers
      `),
      cachedFarmerUnread(userId),
    ]);
    return {
      pendingContracts: row?.pending_contracts ?? 0,
      revisionReports: row?.revision_reports ?? 0,
      activeVouchers: row?.active_vouchers ?? 0,
      unreadNotifications: unread,
    };
  });
});

export function farmerCounts(scope: Scope) {
  return loadFarmerCounts(scope.userId);
}

const forecastSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    wind_speed_10m: z.number(),
    weather_code: z.number().optional(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_max: z.array(z.number()),
    weather_code: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()).optional(),
  }),
});

export type FarmerWeatherForecast = {
  farmName: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  rainChanceLabel: 'Rendah' | 'Sedang' | 'Tinggi';
  rainProbability: number;
  conditionLabel: string;
  conditionCode: number;
  days: Array<{
    date: string;
    label: string;
    maxTemp: number;
    code: number;
  }>;
};

export function weatherLabelFromCode(code: number): string {
  if (code === 0) return 'Cerah';
  if (code <= 3) return 'Berawan';
  if (code <= 48) return 'Berkabut';
  if (code <= 67) return 'Hujan ringan';
  if (code <= 77) return 'Hujan lebat';
  if (code <= 82) return 'Hujan lokal';
  return 'Badai petir';
}

export function farmerWeatherForecast(
  companyId: string,
  farmId: string,
): Promise<FarmerWeatherForecast | null> {
  return cachedRead(
    `farmer:weather:${companyId}:${farmId}`,
    async () => {
      const [farm] = await db()
        .select()
        .from(farms)
        .where(and(eq(farms.companyId, companyId), eq(farms.id, farmId)));
      if (!farm) return null;

      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.search = new URLSearchParams({
        latitude: farm.latitude,
        longitude: farm.longitude,
        current:
          'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code',
        daily: 'weather_code,temperature_2m_max,precipitation_probability_max',
        forecast_days: '5',
        timezone: 'Asia/Jakarta',
      }).toString();

      try {
        const response = await fetch(url, {
          next: { revalidate: 900 },
          signal: AbortSignal.timeout(1500),
        });
        if (!response.ok) return null;
        const parsed = forecastSchema.safeParse(await response.json());
        if (!parsed.success) return null;

        const { current, daily } = parsed.data;
        const todayProb = daily.precipitation_probability_max?.[0] ?? 0;
        const rainChanceLabel: 'Rendah' | 'Sedang' | 'Tinggi' =
          todayProb >= 60 || current.precipitation >= 2
            ? 'Tinggi'
            : todayProb >= 30 || current.precipitation > 0
              ? 'Sedang'
              : 'Rendah';

        const dayFmt = new Intl.DateTimeFormat('id-ID', {
          weekday: 'short',
          timeZone: 'Asia/Jakarta',
        });

        const days = daily.time.slice(0, 5).map((dateStr, idx) => {
          const label =
            idx === 0
              ? 'Hari ini'
              : idx === 1
                ? 'Besok'
                : dayFmt.format(new Date(dateStr + 'T12:00:00Z'));
          return {
            date: dateStr,
            label,
            maxTemp: Math.round(
              daily.temperature_2m_max[idx] ?? current.temperature_2m,
            ),
            code: daily.weather_code[idx] ?? 0,
          };
        });

        const code = current.weather_code ?? daily.weather_code[0] ?? 0;
        return {
          farmName: farm.name,
          temperature: Math.round(current.temperature_2m),
          humidity: Math.round(current.relative_humidity_2m),
          windSpeed: Math.round(current.wind_speed_10m),
          precipitation: current.precipitation,
          rainChanceLabel,
          rainProbability: todayProb,
          conditionLabel: weatherLabelFromCode(code),
          conditionCode: code,
          days,
        };
      } catch {
        return null;
      }
    },
    600_000,
  );
}

export function derivePhaseInfo(
  startDate: string,
  harvestDate: string,
  latestStage?: string | null,
  referenceMs = Date.now(),
) {
  const startMs = new Date(startDate + 'T00:00:00+07:00').getTime();
  const harvestMs = new Date(harvestDate + 'T00:00:00+07:00').getTime();
  const totalSpan = Math.max(1, harvestMs - startMs);
  const elapsedMs = Math.max(0, referenceMs - startMs);
  const daysElapsed = Math.max(0, Math.floor(elapsedMs / 86400000));
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((elapsedMs / totalSpan) * 100)),
  );

  let phaseIndex = 0;
  const stageLower = (latestStage ?? '').toLowerCase();
  if (stageLower.includes('panen')) phaseIndex = 4;
  else if (
    stageLower.includes('generatif') ||
    stageLower.includes('bunga') ||
    stageLower.includes('buah')
  ) {
    phaseIndex = 3;
  } else if (
    stageLower.includes('vegetatif') ||
    stageLower.includes('tumbuh') ||
    stageLower.includes('pupuk') ||
    stageLower.includes('rawat')
  ) {
    phaseIndex = 2;
  } else if (stageLower.includes('tanam') || stageLower.includes('benih')) {
    phaseIndex = 1;
  } else if (stageLower.includes('siap') || stageLower.includes('lahan')) {
    phaseIndex = 0;
  } else {
    if (progressPercent >= 85) phaseIndex = 4;
    else if (progressPercent >= 60) phaseIndex = 3;
    else if (progressPercent >= 30) phaseIndex = 2;
    else if (progressPercent >= 10) phaseIndex = 1;
    else phaseIndex = 0;
  }

  return {
    daysElapsed,
    progressPercent,
    phaseIndex,
    phaseLabel: CULTIVATION_PHASES[phaseIndex],
  };
}

const loadFarmerDashboardData = cache((userId: string) =>
  cachedRead(`farmer:dashboard:${userId}`, async () => {
  const nowMs = Date.now();
  const todayLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(nowMs));

  const contractList = await cachedFarmerRecords(userId);
  const contractIds = contractList.map((row) => row.id);

  const [
    reportRows,
    tradeList,
    escrowRows,
    ledgerRows,
    planRows,
    agentRows,
    notificationItems,
    unreadCount,
  ] = await Promise.all([
    contractIds.length ? cachedFarmerReports(userId) : Promise.resolve([]),
    contractIds.length ? cachedFarmerTrades(userId) : Promise.resolve([]),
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
            entry: ledger,
            accountId: ledger.accountId,
          })
          .from(ledger)
          .innerJoin(accounts, eq(accounts.id, ledger.accountId))
          .where(inArray(accounts.contractId, contractIds))
          .orderBy(desc(ledger.createdAt))
          .limit(100)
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
    contractIds.length
      ? db()
          .select()
          .from(agentRuns)
          .where(inArray(agentRuns.contractId, contractIds))
          .orderBy(desc(agentRuns.createdAt))
          .limit(6)
      : Promise.resolve([]),
    cachedFarmerNotifications(userId),
    cachedFarmerUnread(userId),
  ]);

  const reportIds = reportRows.slice(0, 6).map((row) => row.report.id);

  const latestAttachments = reportIds.length
    ? await db()
        .select()
        .from(reportAttachments)
        .where(inArray(reportAttachments.reportId, reportIds))
        .orderBy(desc(reportAttachments.createdAt))
        .limit(6)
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

  const latestPhoto = latestAttachments[0]
    ? farmerAttachmentHref(
        latestAttachments[0].reportId,
        latestAttachments[0].id,
      )
    : null;

  const contractProgress = new Map(
    contractList.map((contract) => {
      const latestContractReport = reportRows.find(
        ({ report }) => report.contractId === contract.id,
      );
      return [
        contract.id,
        derivePhaseInfo(
          contract.start,
          contract.harvest,
          latestContractReport?.report.stage,
          nowMs,
        ),
      ];
    }),
  );

  return {
    nowMs,
    todayLabel,
    contracts: contractList,
    reports: reportRows,
    trades: tradeList,
    escrowRows,
    ledgerRows,
    planRows,
    agentRows,
    notifications: notificationItems,
    unreadCount,
    latestPhoto,
    contractProgress,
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

export function farmerDashboardData(scope: Scope) {
  return loadFarmerDashboardData(scope.userId);
}

export function farmerAttachmentHref(reportId: string, attachmentId: string) {
  const query = new URLSearchParams({
    role: 'farmer',
    view: '1',
  });
  return `/api/v1/farm-reports/${reportId}/attachments/${attachmentId}?${query.toString()}`;
}
