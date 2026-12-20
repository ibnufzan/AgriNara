import 'server-only';

import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { accounts, contracts, farms, plans } from '@/db/schema/contracts';
import { companies } from '@/db/schema/identity';
import { farmReports, procurement, reportReviews } from '@/db/schema/operations';
import { fieldWeather } from '@/server/services/weather';
import { AgentGuardrailError, wrapUntrustedData } from '../guardrails';
import { executeWithAudit, type AgentToolContext } from './types';

async function loadScopedContract(ctx: AgentToolContext) {
  const [contract] = await db()
    .select()
    .from(contracts)
    .where(
      and(
        eq(contracts.id, ctx.contractId),
        eq(contracts.companyId, ctx.companyId),
      ),
    )
    .limit(1);
  if (!contract) {
    throw new AgentGuardrailError(
      'Kontrak tidak ditemukan dalam cakupan perusahaan.',
      'CONTRACT_NOT_FOUND',
      404,
    );
  }
  return contract;
}

export function getContractDetails(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'get_contract_details', {}, async () => {
    const contract = await loadScopedContract(ctx);
    const [farm] = await db()
      .select()
      .from(farms)
      .where(eq(farms.id, contract.farmId))
      .limit(1);
    return {
      id: contract.id,
      number: contract.number,
      crop: contract.crop,
      variety: contract.variety,
      start: String(contract.start),
      harvest: String(contract.harvest),
      target: String(contract.target),
      unit: contract.unit,
      budget: String(contract.budget),
      status: contract.status,
      terms: contract.terms,
      farm: farm
        ? {
            id: farm.id,
            name: farm.name,
            address: farm.address,
            latitude: String(farm.latitude),
            longitude: String(farm.longitude),
            area: String(farm.area),
          }
        : null,
    };
  });
}

export function getFarmProgress(
  ctx: AgentToolContext,
  input: { reportId?: string } = {},
) {
  return executeWithAudit(ctx, 'get_farm_progress', input, async () => {
    await loadScopedContract(ctx);
    const targetReportId = input.reportId ?? ctx.reportId ?? undefined;
    const rows = await db()
      .select()
      .from(farmReports)
      .where(
        targetReportId
          ? and(
              eq(farmReports.id, targetReportId),
              eq(farmReports.contractId, ctx.contractId),
            )
          : eq(farmReports.contractId, ctx.contractId),
      )
      .orderBy(desc(farmReports.createdAt))
      .limit(5);

    const reportsWithReviews = await Promise.all(
      rows.map(async (report) => {
        const reviews = await db()
          .select({
            decision: reportReviews.decision,
            notes: reportReviews.notes,
            createdAt: reportReviews.createdAt,
          })
          .from(reportReviews)
          .where(eq(reportReviews.reportId, report.id))
          .orderBy(desc(reportReviews.createdAt))
          .limit(3);
        return {
          id: report.id,
          stage: report.stage,
          risk: report.risk,
          status: report.status,
          safeNotes: wrapUntrustedData('farm_report_notes', report.notes),
          submittedAt: report.submittedAt?.toISOString() ?? null,
          createdAt: report.createdAt.toISOString(),
          reviews: reviews.map((rev) => ({
            decision: rev.decision,
            notes: rev.notes,
            createdAt: rev.createdAt.toISOString(),
          })),
        };
      }),
    );

    return { reports: reportsWithReviews };
  });
}

export function getCropPlan(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'get_crop_plan', {}, async () => {
    await loadScopedContract(ctx);
    const [plan] = await db()
      .select()
      .from(plans)
      .where(eq(plans.contractId, ctx.contractId))
      .limit(1);
    if (!plan) return { plan: null };
    return {
      plan: {
        id: plan.id,
        name: plan.name,
        source: plan.source,
        validator: plan.validator,
        validatedAt: String(plan.validatedAt),
        activities: plan.activities,
      },
    };
  });
}

export function getWeatherForecast(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'get_weather_forecast', {}, async () => {
    const contract = await loadScopedContract(ctx);
    const weather = await fieldWeather(ctx.companyId, contract.farmId);
    if (!weather) {
      return {
        available: false,
        note: 'Data prakiraan cuaca Open-Meteo tidak tersedia saat ini.',
        weather: null,
      };
    }
    return {
      available: true,
      note: 'Prakiraan cuaca bersifat estimasi, bukan kepastian.',
      weather,
    };
  });
}

export function getEscrowBalance(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'get_escrow_balance', {}, async () => {
    await loadScopedContract(ctx);
    const [account] = await db()
      .select()
      .from(accounts)
      .where(eq(accounts.contractId, ctx.contractId))
      .limit(1);
    if (!account) {
      return { active: false, account: null };
    }
    return {
      active: !account.closedAt,
      account: {
        id: account.id,
        total: String(account.total),
        available: String(account.available),
        reserved: String(account.reserved ?? 0n),
        disbursed: String(account.disbursed ?? 0n),
        returned: String(account.returned ?? 0n),
      },
    };
  });
}

export function getProcurementHistory(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'get_procurement_history', {}, async () => {
    await loadScopedContract(ctx);
    const rows = await db()
      .select()
      .from(procurement)
      .where(eq(procurement.contractId, ctx.contractId))
      .orderBy(desc(procurement.createdAt))
      .limit(10);
    return {
      items: rows.map((row) => ({
        id: row.id,
        reportId: row.reportId,
        supplierId: row.supplierId,
        status: row.status,
        total: String(row.total),
        items: row.items,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  });
}

export function getProcurementPolicy(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'get_procurement_policy', {}, async () => {
    const [company] = await db()
      .select({ procurementPolicy: companies.procurementPolicy })
      .from(companies)
      .where(eq(companies.id, ctx.companyId))
      .limit(1);
    return {
      policy:
        company?.procurementPolicy &&
        typeof company.procurementPolicy === 'object'
          ? company.procurementPolicy
          : {},
    };
  });
}
