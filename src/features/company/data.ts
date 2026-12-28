import 'server-only';

import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  accounts,
  assignments,
  contracts,
  farms,
  ledger,
} from '@/db/schema/contracts';
import {
  companies,
  companyFarmers,
  companyMembers,
  companySuppliers,
  farmers,
  suppliers,
  users,
} from '@/db/schema/identity';
import {
  audit,
  farmReports,
  orders,
  procurement,
  productStock,
} from '@/db/schema/operations';
import { listAgentRuns } from '@/server/agent/state-manager';
import { overview, records } from '@/server/repositories/contracts';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';
import { tradeRows } from '@/server/services/procurement';
import { weatherByCoordinates } from '@/server/services/weather';
import { cachedRead } from '@/server/read-cache';

let agentRunsTableReady = false;

export async function companyAgentRuns(companyId: string, limit: number) {
  return cachedRead(`company:agent-runs:${companyId}:${limit}`, async () => {
    if (!agentRunsTableReady) {
      const [schema] = await db().execute<{ ready: boolean }>(sql`
        select to_regclass('public.agent_runs') is not null as ready
      `);
      if (!schema?.ready) return null;
      agentRunsTableReady = true;
    }
    return listAgentRuns({ companyId, limit });
  });
}

export async function companyUnreadCount(companyId: string, userId: string) {
  return cachedRead(`company:unread:${companyId}:${userId}`, () =>
    unreadNotifications(userId, companyId),
  );
}

export async function companyNotificationsList(
  companyId: string,
  userId: string,
) {
  return cachedRead(`company:notifications:${companyId}:${userId}`, () =>
    listNotifications(userId, companyId),
  );
}

export async function companyTradesList(companyId: string, userId: string) {
  return cachedRead(`company:trades:${companyId}`, () =>
    tradeRows({ role: 'admin', companyId, userId }),
  );
}

export async function companyWeatherForecast(
  companyId: string,
  farmId: string,
  farmName: string,
  latitude: string,
  longitude: string,
) {
  return cachedRead(
    `company:weather:${companyId}:${farmId}`,
    () => weatherByCoordinates(farmName, latitude, longitude),
    600_000,
  );
}

export async function companyDashboard(companyId: string, userId: string) {
  return cachedRead(`company:dashboard:${companyId}:${userId}`, async () => {
  const [summary, stages, capital, parcels, runs, trade, inbox] =
    await Promise.all([
      overview(companyId),
      db().execute<{ stage: string; total: number }>(sql`
        select coalesce(latest.stage, 'Belum ada laporan') as stage,
          count(*)::integer as total
        from farms f
        join company_farmers cf
          on cf.company_id = f.company_id and cf.farmer_id = f.farmer_id
        left join lateral (
          select r.stage
          from farm_reports r
          join contracts c on c.id = r.contract_id
          where c.company_id = f.company_id and c.farm_id = f.id
            and c.status = 'ACTIVE' and r.status = 'VERIFIED'
          order by r.created_at desc, r.id desc
          limit 1
        ) latest on true
        where f.company_id = ${companyId} and f.status = 'active'
          and cf.partnership_status = 'active'
        group by 1
        order by 2 desc, 1
      `),
      db().execute<{ month: string; reserved: string; disbursed: string }>(sql`
        with months as (
          select generate_series(
            date_trunc('month', now() at time zone 'Asia/Jakarta') - interval '4 months',
            date_trunc('month', now() at time zone 'Asia/Jakarta'),
            interval '1 month'
          ) as month
        ), totals as (
          select date_trunc('month', t.created_at at time zone 'Asia/Jakarta') as month,
            sum(t.amount) filter (where t.transaction_type = 'RESERVE') as reserved,
            sum(t.amount) filter (where t.transaction_type = 'DISBURSE') as disbursed
          from escrow_transactions t
          join escrow_accounts a on a.id = t.escrow_account_id
          join contracts c on c.id = a.contract_id
          where c.company_id = ${companyId}
            and t.created_at >= ((select min(month) from months) at time zone 'Asia/Jakarta')
          group by 1
        )
        select to_char(month, 'YYYY-MM') as month,
          coalesce(reserved, 0)::text as reserved,
          coalesce(disbursed, 0)::text as disbursed
        from months left join totals using (month)
        order by months.month
      `),
      db().execute<{
        id: string;
        name: string;
        address: string;
        latitude: string;
        longitude: string;
      }>(sql`
        select id, name, address, latitude, longitude from farms
        where company_id = ${companyId} and status = 'active'
        order by name, id limit 50
      `),
      companyAgentRuns(companyId, 3),
      companyTradesList(companyId, userId),
      companyNotificationsList(companyId, userId),
    ]);
  return { ...summary, stages, capital, parcels, runs, trade, inbox };
  });
}

export async function companyContractCounts(companyId: string) {
  return cachedRead(`company:contract-counts:${companyId}`, async () => {
  const rows = await db()
    .select({
      status: contracts.status,
      total: sql<number>`count(*)::integer`,
    })
    .from(contracts)
    .where(eq(contracts.companyId, companyId))
    .groupBy(contracts.status);

  const byStatus: Record<string, number> = {};
  let total = 0;
  for (const row of rows) {
    byStatus[row.status] = row.total;
    total += row.total;
  }
  return {
    total,
    active: byStatus.ACTIVE ?? 0,
    pending: (byStatus.PENDING_ACCEPTANCE ?? 0) + (byStatus.ACCEPTED ?? 0),
    completed: byStatus.COMPLETED ?? 0,
    draft: byStatus.DRAFT ?? 0,
    byStatus,
  };
  });
}

export async function companyPartnerMetrics(companyId: string) {
  return cachedRead(`company:partner-metrics:${companyId}`, async () => {
  const [farmerCrops, supplierStock, supplierRequests] = await Promise.all([
    db()
      .select({
        farmerId: contracts.farmerId,
        crop: contracts.crop,
      })
      .from(contracts)
      .where(eq(contracts.companyId, companyId)),
    db()
      .select({
        supplierId: companySuppliers.supplierId,
        totalProducts: sql<number>`count(${productStock.id})::integer`,
        lowStock: sql<number>`count(*) filter (where ${productStock.available} <= 5)::integer`,
      })
      .from(companySuppliers)
      .leftJoin(
        productStock,
        eq(productStock.supplierId, companySuppliers.supplierId),
      )
      .where(eq(companySuppliers.companyId, companyId))
      .groupBy(companySuppliers.supplierId),
    db()
      .select({
        supplierId: procurement.supplierId,
        openRequests: sql<number>`count(*)::integer`,
      })
      .from(procurement)
      .innerJoin(contracts, eq(contracts.id, procurement.contractId))
      .leftJoin(orders, eq(orders.requestId, procurement.id))
      .where(
        and(
          eq(contracts.companyId, companyId),
          sql`coalesce(${orders.status}::text, ${procurement.status}::text) in (
            'PENDING_APPROVAL', 'APPROVED', 'CREATED', 'CONFIRMED', 'PREPARING', 'READY'
          )`,
        ),
      )
      .groupBy(procurement.supplierId),
  ]);

  const cropsByFarmer = new Map<string, string[]>();
  for (const row of farmerCrops) {
    const existing = cropsByFarmer.get(row.farmerId) ?? [];
    if (!existing.includes(row.crop)) {
      existing.push(row.crop);
      cropsByFarmer.set(row.farmerId, existing);
    }
  }

  const stockBySupplier = new Map(
    supplierStock.map((row) => [
      row.supplierId,
      { totalProducts: row.totalProducts, lowStock: row.lowStock },
    ]),
  );

  const requestsBySupplier = new Map(
    supplierRequests.map((row) => [row.supplierId, row.openRequests]),
  );

  const totalLowStock = supplierStock.reduce(
    (sum, row) => sum + row.lowStock,
    0,
  );
  const totalOpenRequests = supplierRequests.reduce(
    (sum, row) => sum + row.openRequests,
    0,
  );

  return {
    cropsByFarmer,
    stockBySupplier,
    requestsBySupplier,
    totalLowStock,
    totalOpenRequests,
  };
  });
}

export async function companyMonitoringData(companyId: string) {
  return cachedRead(`company:monitoring:${companyId}`, async () => {
  const rows = await db().execute<{
    farmId: string;
    farmName: string;
    address: string;
    area: string;
    latitude: string;
    longitude: string;
    farmerName: string;
    contractId: string | null;
    contractNumber: string | null;
    crop: string | null;
    stage: string | null;
    risk: string | null;
    reportStatus: string | null;
    reportDate: string | null;
  }>(sql`
    select
      f.id as "farmId",
      f.name as "farmName",
      f.address as "address",
      f.area_hectare::text as "area",
      f.latitude::text as "latitude",
      f.longitude::text as "longitude",
      u.full_name as "farmerName",
      latest_contract.id as "contractId",
      latest_contract.contract_number as "contractNumber",
      latest_contract.crop_type as "crop",
      latest_report.stage as "stage",
      latest_report.risk as "risk",
      latest_report.status::text as "reportStatus",
      latest_report.created_at::text as "reportDate"
    from farms f
    join company_farmers cf
      on cf.company_id = f.company_id and cf.farmer_id = f.farmer_id
    join farmers fr on fr.id = f.farmer_id
    join users u on u.id = fr.user_id
    left join lateral (
      select c.id, c.contract_number, c.crop_type
      from contracts c
      where c.company_id = f.company_id and c.farm_id = f.id
      order by (c.status = 'ACTIVE') desc, c.updated_at desc
      limit 1
    ) latest_contract on true
    left join lateral (
      select r.stage, r.risk, r.status, r.created_at
      from farm_reports r
      join contracts c on c.id = r.contract_id
      where c.company_id = f.company_id and c.farm_id = f.id
      order by (r.status = 'VERIFIED') desc, r.created_at desc
      limit 1
    ) latest_report on true
    where f.company_id = ${companyId} and f.status = 'active'
    order by f.name asc
  `);

  return Array.from(rows);
  });
}

export async function companyEscrowData(
  companyId: string,
  selectedAccountId?: string,
) {
  return cachedRead(
    `company:escrow:${companyId}:${selectedAccountId ?? 'all'}`,
    async () => {
  const [accountRows, recentTransactions] = await Promise.all([
    db()
      .select({
        account: accounts,
        contract: contracts.number,
        contractId: contracts.id,
        crop: contracts.crop,
        farmer: users.fullName,
      })
      .from(accounts)
      .innerJoin(contracts, eq(contracts.id, accounts.contractId))
      .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
      .innerJoin(users, eq(users.id, farmers.userId))
      .where(eq(contracts.companyId, companyId))
      .orderBy(desc(accounts.createdAt)),
    db()
      .select({
        id: ledger.id,
        kind: ledger.kind,
        amount: ledger.amount,
        reference: ledger.reference,
        createdAt: ledger.createdAt,
        contractNumber: contracts.number,
        accountId: accounts.id,
      })
      .from(ledger)
      .innerJoin(accounts, eq(accounts.id, ledger.accountId))
      .innerJoin(contracts, eq(contracts.id, accounts.contractId))
      .where(eq(contracts.companyId, companyId))
      .orderBy(desc(ledger.createdAt))
      .limit(12),
  ]);

  const selected = selectedAccountId
    ? accountRows.find(({ account }) => account.id === selectedAccountId)
    : undefined;

  const selectedEvents = selected
    ? await db()
        .select()
        .from(ledger)
        .where(eq(ledger.accountId, selected.account.id))
        .orderBy(desc(ledger.createdAt))
        .limit(100)
    : [];

  return { accountRows, recentTransactions, selected, selectedEvents };
    },
  );
}

export async function companyAiCenterData(companyId: string) {
  return cachedRead(`company:ai-center:${companyId}`, async () => {
  const [runs, activeContracts] = await Promise.all([
    companyAgentRuns(companyId, 60),
    db()
      .select({
        id: contracts.id,
        number: contracts.number,
        crop: contracts.crop,
        farmName: farms.name,
        farmerName: users.fullName,
      })
      .from(contracts)
      .innerJoin(farms, eq(farms.id, contracts.farmId))
      .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
      .innerJoin(users, eq(users.id, farmers.userId))
      .where(
        and(eq(contracts.companyId, companyId), eq(contracts.status, 'ACTIVE')),
      )
      .orderBy(desc(contracts.updatedAt))
      .limit(50),
  ]);

  const contractIds = Array.from(
    new Set((runs ?? []).map((run) => run.contractId)),
  );
  const contractLookup = contractIds.length
    ? await db()
        .select({
          id: contracts.id,
          number: contracts.number,
          crop: contracts.crop,
          farmName: farms.name,
          farmerName: users.fullName,
        })
        .from(contracts)
        .innerJoin(farms, eq(farms.id, contracts.farmId))
        .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
        .innerJoin(users, eq(users.id, farmers.userId))
        .where(inArray(contracts.id, contractIds))
    : [];

  const contractMap = new Map(contractLookup.map((item) => [item.id, item]));

  const dayFormatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
  });
  const labelFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  });

  const now = new Date();
  const trendMap = new Map<string, { label: string; count: number }>();
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(now.getTime() - offset * 86400000);
    const key = dayFormatter.format(day);
    trendMap.set(key, { label: labelFormatter.format(day), count: 0 });
  }

  for (const run of runs ?? []) {
    const key = dayFormatter.format(run.createdAt);
    const bucket = trendMap.get(key);
    if (bucket) bucket.count += 1;
  }

  const enrichedRuns = (runs ?? []).map((run) => {
    const meta = contractMap.get(run.contractId);
    return {
      id: run.id,
      contractId: run.contractId,
      contractNumber: meta?.number ?? 'Kontrak',
      crop: meta?.crop ?? 'Budidaya',
      farmName: meta?.farmName ?? 'Lahan mitra',
      farmerName: meta?.farmerName ?? 'Petani',
      triggerType: run.triggerType,
      modelName: run.modelName,
      status: run.status,
      resultSummary: run.resultSummary,
      errorMessage: run.errorMessage,
      createdAt: run.createdAt.toISOString(),
      completedAt: run.completedAt ? run.completedAt.toISOString() : null,
    };
  });

  const total = enrichedRuns.length;
  const recommendations = enrichedRuns.filter((run) =>
    ['WAITING_APPROVAL', 'PLANNING', 'REVISION_REQUIRED', 'APPROVED'].includes(
      run.status,
    ),
  ).length;
  const automated = enrichedRuns.filter(
    (run) => run.triggerType !== 'MANUAL_RUN',
  ).length;
  const succeeded = enrichedRuns.filter((run) =>
    ['COMPLETED', 'APPROVED', 'WAITING_APPROVAL', 'WAITING_SUPPLIER'].includes(
      run.status,
    ),
  ).length;

  return {
    schemaReady: runs !== null,
    runs: enrichedRuns,
    trend: Array.from(trendMap.values()),
    stats: {
      total,
      recommendations,
      automated,
      succeeded,
      successRate: total ? Math.round((succeeded / total) * 100) : 0,
    },
    activeContracts,
  };
  });
}

export async function companyReportCounts(companyId: string) {
  return cachedRead(`company:report-counts:${companyId}`, async () => {
  const [counts, aiRuns] = await Promise.all([
    db().execute<{
      contracts: number;
      reports: number;
      escrow: number;
      procurements: number;
      officers: number;
      farmers: number;
    }>(sql`
      select
        (select count(*)::integer from contracts where company_id = ${companyId}) as contracts,
        (select count(*)::integer from farm_reports r join contracts c on c.id = r.contract_id where c.company_id = ${companyId}) as reports,
        (select count(*)::integer from escrow_accounts a join contracts c on c.id = a.contract_id where c.company_id = ${companyId}) as escrow,
        (select count(*)::integer from procurement_requests p join contracts c on c.id = p.contract_id where c.company_id = ${companyId}) as procurements,
        (select count(*)::integer from company_members where company_id = ${companyId} and role = 'FIELD_OFFICER') as officers,
        (select count(*)::integer from company_farmers where company_id = ${companyId}) as farmers
    `),
    companyAgentRuns(companyId, 100),
  ]);

  return {
    ...(counts[0] ?? {
      contracts: 0,
      reports: 0,
      escrow: 0,
      procurements: 0,
      officers: 0,
      farmers: 0,
    }),
    agentRuns: aiRuns?.length ?? 0,
  };
  });
}

export async function companySupplierDirectory(companyId: string) {
  return cachedRead(`company:supplier-directory:${companyId}`, () =>
    db()
      .select({
        id: companySuppliers.id,
        supplierId: suppliers.id,
        name: suppliers.name,
        address: suppliers.address,
        phone: suppliers.phone,
        status: companySuppliers.partnershipStatus,
      })
      .from(companySuppliers)
      .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
      .where(eq(companySuppliers.companyId, companyId))
      .orderBy(suppliers.name),
  );
}

export async function companyFarmReportsCount(companyId: string) {
  return cachedRead(`company:farm-reports-count:${companyId}`, async () => {
    const [row] = await db()
      .select({ total: sql<number>`count(*)::integer` })
      .from(farmReports)
      .innerJoin(contracts, eq(contracts.id, farmReports.contractId))
      .where(eq(contracts.companyId, companyId));
    return row?.total ?? 0;
  });
}

export async function companySettingsProfile(companyId: string) {
  return cachedRead(`company:settings-profile:${companyId}`, async () => {
    const [row] = await db()
      .select()
      .from(companies)
      .where(eq(companies.id, companyId));
    return row ?? null;
  });
}

export async function companyFarmerCrops(companyId: string) {
  return cachedRead(`company:farmer-crops:${companyId}`, async () => {
    const farmerCrops = await db()
      .select({
        farmerId: contracts.farmerId,
        crop: contracts.crop,
      })
      .from(contracts)
      .where(eq(contracts.companyId, companyId));

    const cropsByFarmer = new Map<string, string[]>();
    for (const row of farmerCrops) {
      const existing = cropsByFarmer.get(row.farmerId) ?? [];
      if (!existing.includes(row.crop)) {
        existing.push(row.crop);
        cropsByFarmer.set(row.farmerId, existing);
      }
    }
    return cropsByFarmer;
  });
}

export async function companySupplierMetrics(companyId: string) {
  return cachedRead(`company:supplier-metrics:${companyId}`, async () => {
    const [supplierStock, supplierRequests] = await Promise.all([
      db()
        .select({
          supplierId: companySuppliers.supplierId,
          totalProducts: sql<number>`count(${productStock.id})::integer`,
          lowStock: sql<number>`count(*) filter (where ${productStock.available} <= 5)::integer`,
        })
        .from(companySuppliers)
        .leftJoin(
          productStock,
          eq(productStock.supplierId, companySuppliers.supplierId),
        )
        .where(eq(companySuppliers.companyId, companyId))
        .groupBy(companySuppliers.supplierId),
      db()
        .select({
          supplierId: procurement.supplierId,
          openRequests: sql<number>`count(*)::integer`,
        })
        .from(procurement)
        .innerJoin(contracts, eq(contracts.id, procurement.contractId))
        .leftJoin(orders, eq(orders.requestId, procurement.id))
        .where(
          and(
            eq(contracts.companyId, companyId),
            sql`coalesce(${orders.status}::text, ${procurement.status}::text) in (
              'PENDING_APPROVAL', 'APPROVED', 'CREATED', 'CONFIRMED', 'PREPARING', 'READY'
            )`,
          ),
        )
        .groupBy(procurement.supplierId),
    ]);

    const stockBySupplier = new Map(
      supplierStock.map((row) => [
        row.supplierId,
        { totalProducts: row.totalProducts, lowStock: row.lowStock },
      ]),
    );
    const requestsBySupplier = new Map(
      supplierRequests.map((row) => [row.supplierId, row.openRequests]),
    );

    const totalLowStock = supplierStock.reduce(
      (sum, row) => sum + row.lowStock,
      0,
    );
    const totalOpenRequests = supplierRequests.reduce(
      (sum, row) => sum + row.openRequests,
      0,
    );

    return {
      stockBySupplier,
      requestsBySupplier,
      totalLowStock,
      totalOpenRequests,
    };
  });
}

export async function companyOfficersDirectory(companyId: string) {
  return cachedRead(`company:officers-dir:${companyId}`, async () => {
    const [officers, farmerCounts] = await Promise.all([
      db()
        .select({
          id: companyMembers.id,
          name: users.fullName,
          email: users.email,
          status: companyMembers.status,
          pending: sql<boolean>`exists (
            select 1 from invitations i where i.company_id=${companyId}
            and i.target_user_id=${companyMembers.userId}
            and i.target_role='FIELD_OFFICER' and i.accepted_at is null and i.revoked_at is null
          )`,
          approvalLimit: companyMembers.approvalLimit,
        })
        .from(companyMembers)
        .innerJoin(users, eq(users.id, companyMembers.userId))
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.role, 'FIELD_OFFICER'),
          ),
        )
        .orderBy(users.fullName),
      db()
        .select({
          officerId: assignments.officerId,
          total: sql<number>`count(*)::integer`,
        })
        .from(assignments)
        .where(
          and(
            eq(assignments.companyId, companyId),
            isNull(assignments.endedAt),
          ),
        )
        .groupBy(assignments.officerId),
    ]);

    const countByOfficer = new Map(
      farmerCounts.map((row) => [row.officerId, row.total]),
    );

    return officers.map((officer) => ({
      ...officer,
      farmerCount: countByOfficer.get(officer.id) ?? 0,
    }));
  });
}

export async function companyFarmersDirectory(companyId: string) {
  return cachedRead(`company:farmers-dir:${companyId}`, async () => {
    const [growers, officers, parcels] = await Promise.all([
      db()
        .select({
          id: farmers.id,
          name: users.fullName,
          address: farmers.address,
          status: companyFarmers.partnershipStatus,
          officerId: assignments.officerId,
        })
        .from(companyFarmers)
        .innerJoin(farmers, eq(farmers.id, companyFarmers.farmerId))
        .innerJoin(users, eq(users.id, farmers.userId))
        .leftJoin(
          assignments,
          and(
            eq(assignments.companyId, companyId),
            eq(assignments.farmerId, farmers.id),
            isNull(assignments.endedAt),
          ),
        )
        .where(eq(companyFarmers.companyId, companyId))
        .orderBy(users.fullName),
      companyOfficersDirectory(companyId),
      db().select().from(farms).where(eq(farms.companyId, companyId)),
    ]);

    return { growers, officers, parcels };
  });
}

export async function companyContractsAll(companyId: string, userId: string) {
  return cachedRead(`company:contracts:${companyId}`, () =>
    records({ role: 'admin', companyId, userId }),
  );
}

export async function companyEscrowBase(companyId: string) {
  return cachedRead(`company:escrow-base:${companyId}`, async () => {
    const [accountRows, recentTransactions] = await Promise.all([
      db()
        .select({
          account: accounts,
          contract: contracts.number,
          contractId: contracts.id,
          crop: contracts.crop,
          farmer: users.fullName,
        })
        .from(accounts)
        .innerJoin(contracts, eq(contracts.id, accounts.contractId))
        .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
        .innerJoin(users, eq(users.id, farmers.userId))
        .where(eq(contracts.companyId, companyId))
        .orderBy(desc(accounts.createdAt)),
      db()
        .select({
          id: ledger.id,
          kind: ledger.kind,
          amount: ledger.amount,
          reference: ledger.reference,
          createdAt: ledger.createdAt,
          contractNumber: contracts.number,
          accountId: accounts.id,
        })
        .from(ledger)
        .innerJoin(accounts, eq(accounts.id, ledger.accountId))
        .innerJoin(contracts, eq(contracts.id, accounts.contractId))
        .where(eq(contracts.companyId, companyId))
        .orderBy(desc(ledger.createdAt))
        .limit(12),
    ]);

    return { accountRows, recentTransactions };
  });
}

export async function companyEscrowEvents(accountId: string) {
  return cachedRead(`company:escrow-events:${accountId}`, () =>
    db()
      .select()
      .from(ledger)
      .where(eq(ledger.accountId, accountId))
      .orderBy(desc(ledger.createdAt))
      .limit(100),
  );
}

export async function companyReportsOverview(companyId: string) {
  return cachedRead(`company:reports-overview:${companyId}`, async () => {
    const [
      contractRows,
      farmRows,
      reportRows,
      procurementRows,
      auditRows,
      agentRuns,
    ] = await Promise.all([
      db()
        .select({
          id: contracts.id,
          number: contracts.number,
          crop: contracts.crop,
          variety: contracts.variety,
          target: contracts.target,
          unit: contracts.unit,
          budget: contracts.budget,
          status: contracts.status,
          start: contracts.start,
          harvest: contracts.harvest,
          createdAt: contracts.createdAt,
          updatedAt: contracts.updatedAt,
          farmId: farms.id,
          farmName: farms.name,
          farmAddress: farms.address,
          farmArea: farms.area,
          farmerName: users.fullName,
          escrowTotal: accounts.total,
          escrowAvailable: accounts.available,
          escrowReserved: accounts.reserved,
          escrowDisbursed: accounts.disbursed,
          escrowReturned: accounts.returned,
          escrowClosedAt: accounts.closedAt,
        })
        .from(contracts)
        .innerJoin(farms, eq(farms.id, contracts.farmId))
        .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
        .innerJoin(users, eq(users.id, farmers.userId))
        .leftJoin(accounts, eq(accounts.contractId, contracts.id))
        .where(eq(contracts.companyId, companyId))
        .orderBy(desc(contracts.updatedAt)),
      db()
        .select({
          id: farms.id,
          name: farms.name,
          address: farms.address,
          area: farms.area,
        })
        .from(farms)
        .where(and(eq(farms.companyId, companyId), eq(farms.status, 'active')))
        .orderBy(farms.name),
      db()
        .select({
          id: farmReports.id,
          contractId: farmReports.contractId,
          contractNumber: contracts.number,
          farmId: farms.id,
          farmName: farms.name,
          crop: contracts.crop,
          stage: farmReports.stage,
          risk: farmReports.risk,
          status: farmReports.status,
          notes: farmReports.notes,
          createdAt: farmReports.createdAt,
        })
        .from(farmReports)
        .innerJoin(contracts, eq(contracts.id, farmReports.contractId))
        .innerJoin(farms, eq(farms.id, contracts.farmId))
        .where(eq(contracts.companyId, companyId))
        .orderBy(desc(farmReports.createdAt))
        .limit(200),
      db()
        .select({
          id: procurement.id,
          contractId: procurement.contractId,
          contractNumber: contracts.number,
          farmId: farms.id,
          farmName: farms.name,
          supplierName: suppliers.name,
          total: procurement.total,
          requestStatus: procurement.status,
          orderStatus: orders.status,
          items: procurement.items,
          createdAt: procurement.createdAt,
        })
        .from(procurement)
        .innerJoin(contracts, eq(contracts.id, procurement.contractId))
        .innerJoin(farms, eq(farms.id, contracts.farmId))
        .innerJoin(suppliers, eq(suppliers.id, procurement.supplierId))
        .leftJoin(orders, eq(orders.requestId, procurement.id))
        .where(eq(contracts.companyId, companyId))
        .orderBy(desc(procurement.createdAt))
        .limit(150),
      db()
        .select({
          id: audit.id,
          action: audit.action,
          actorName: users.fullName,
          targetId: audit.targetId,
          createdAt: audit.createdAt,
        })
        .from(audit)
        .innerJoin(users, eq(users.id, audit.actorId))
        .where(eq(audit.companyId, companyId))
        .orderBy(desc(audit.createdAt))
        .limit(60),
      companyAgentRuns(companyId, 30),
    ]);

    return {
      contracts: contractRows.map((row) => ({
        id: row.id,
        number: row.number,
        crop: row.crop,
        variety: row.variety,
        target: Number(row.target),
        unit: row.unit,
        budget: Number(row.budget),
        status: row.status,
        start: String(row.start),
        harvest: String(row.harvest),
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        farmId: row.farmId,
        farmName: row.farmName,
        farmAddress: row.farmAddress,
        farmArea: Number(row.farmArea),
        farmerName: row.farmerName,
        escrowTotal: Number(row.escrowTotal ?? row.budget),
        escrowAvailable: Number(row.escrowAvailable ?? 0n),
        escrowReserved: Number(row.escrowReserved ?? 0n),
        escrowDisbursed: Number(row.escrowDisbursed ?? 0n),
        escrowReturned: Number(row.escrowReturned ?? 0n),
        escrowClosed: Boolean(row.escrowClosedAt),
      })),
      farms: farmRows.map((row) => ({
        id: row.id,
        name: row.name,
        address: row.address,
        area: Number(row.area),
      })),
      reports: reportRows.map((row) => ({
        id: row.id,
        contractId: row.contractId,
        contractNumber: row.contractNumber,
        farmId: row.farmId,
        farmName: row.farmName,
        crop: row.crop,
        stage: row.stage,
        risk: row.risk,
        status: row.status,
        notes: row.notes,
        createdAt: row.createdAt.toISOString(),
      })),
      procurements: procurementRows.map((row) => ({
        id: row.id,
        contractId: row.contractId,
        contractNumber: row.contractNumber,
        farmId: row.farmId,
        farmName: row.farmName,
        supplierName: row.supplierName,
        total: Number(row.total),
        status: row.orderStatus ?? row.requestStatus,
        itemName: row.items[0]?.name ?? 'Pengadaan sarana',
        itemCount: row.items.length,
        createdAt: row.createdAt.toISOString(),
      })),
      auditLogs: auditRows.map((row) => ({
        id: row.id,
        action: row.action,
        actorName: row.actorName,
        targetId: row.targetId,
        createdAt: row.createdAt.toISOString(),
      })),
      agentRuns: (agentRuns ?? []).map((run) => ({
        id: run.id,
        triggerType: run.triggerType,
        modelName: run.modelName,
        status: run.status,
        resultSummary: run.resultSummary ?? '',
        createdAt: run.createdAt.toISOString(),
      })),
    };
  });
}
