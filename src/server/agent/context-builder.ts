import 'server-only';

import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { accounts, contracts, farms, plans } from '@/db/schema/contracts';
import { companies, farmers, users } from '@/db/schema/identity';
import { farmReports, procurement } from '@/db/schema/operations';
import { reportAttachments } from '@/db/schema/report-attachments';
import { fieldWeather } from '@/server/services/weather';
import {
  AgentGuardrailError,
  assertSameTenant,
  assertValidAgentContext,
  wrapUntrustedData,
} from './guardrails';

export type AgentContext = {
  company: {
    id: string;
    name: string;
    procurementPolicy: Record<string, unknown>;
  };
  contract: {
    id: string;
    number: string;
    crop: string;
    variety: string | null;
    start: string;
    harvest: string;
    target: string;
    unit: string;
    budget: string;
    status: string;
    terms: { delivery: string; price: string };
  };
  farm: {
    id: string;
    name: string;
    address: string;
    latitude: string;
    longitude: string;
    area: string;
  };
  farmer: {
    id: string;
    fullName: string;
  };
  cropPlan: {
    name: string;
    source: string;
    validator: string;
    validatedAt: string;
    activities: string;
  } | null;
  escrow: {
    accountId: string;
    total: string;
    available: string;
    reserved: string;
    disbursed: string;
    returned: string;
    closedAt: string | null;
  } | null;
  report: {
    id: string;
    stage: string;
    risk: string;
    status: string;
    safeNotes: string;
    submittedAt: string | null;
    createdAt: string;
    attachments: Array<{
      id: string;
      storagePath: string;
      fileType: string;
      fileSize: number;
    }>;
  } | null;
  weather: Awaited<ReturnType<typeof fieldWeather>>;
  recentProcurements: Array<{
    id: string;
    supplierId: string;
    status: string;
    total: string;
    createdAt: string;
    items: unknown;
  }>;
  gatheredAt: string;
};

export async function buildAgentContext(input: {
  companyId: string;
  contractId: string;
  reportId?: string | null;
}): Promise<AgentContext> {
  assertValidAgentContext(input);

  const [row] = await db()
    .select({
      contract: contracts,
      farm: farms,
      farmer: farmers,
      farmerUser: users,
      company: companies,
    })
    .from(contracts)
    .innerJoin(farms, eq(farms.id, contracts.farmId))
    .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
    .innerJoin(users, eq(users.id, farmers.userId))
    .innerJoin(companies, eq(companies.id, contracts.companyId))
    .where(eq(contracts.id, input.contractId))
    .limit(1);

  if (!row) {
    throw new AgentGuardrailError(
      'Kontrak tidak ditemukan untuk konteks agent.',
      'CONTRACT_NOT_FOUND',
      404,
    );
  }
  assertSameTenant(input.companyId, row.contract.companyId);

  const [[plan], [escrow], reportRows, recentRows, weather] = await Promise.all([
    db()
      .select()
      .from(plans)
      .where(eq(plans.contractId, row.contract.id))
      .limit(1),
    db()
      .select()
      .from(accounts)
      .where(eq(accounts.contractId, row.contract.id))
      .limit(1),
    input.reportId
      ? db()
          .select()
          .from(farmReports)
          .where(
            and(
              eq(farmReports.id, input.reportId),
              eq(farmReports.contractId, row.contract.id),
            ),
          )
          .limit(1)
      : db()
          .select()
          .from(farmReports)
          .where(eq(farmReports.contractId, row.contract.id))
          .orderBy(desc(farmReports.createdAt))
          .limit(1),
    db()
      .select()
      .from(procurement)
      .where(eq(procurement.contractId, row.contract.id))
      .orderBy(desc(procurement.createdAt))
      .limit(5),
    fieldWeather(row.contract.companyId, row.farm.id),
  ]);

  const report = reportRows[0] ?? null;
  const attachments =
    report && report.status !== 'DRAFT'
      ? await db()
          .select({
            id: reportAttachments.id,
            storagePath: reportAttachments.storagePath,
            fileType: reportAttachments.fileType,
            fileSize: reportAttachments.fileSize,
          })
          .from(reportAttachments)
          .where(eq(reportAttachments.reportId, report.id))
          .orderBy(reportAttachments.createdAt)
          .limit(3)
      : [];

  return {
    company: {
      id: row.company.id,
      name: row.company.name,
      procurementPolicy:
        row.company.procurementPolicy &&
        typeof row.company.procurementPolicy === 'object'
          ? (row.company.procurementPolicy as Record<string, unknown>)
          : {},
    },
    contract: {
      id: row.contract.id,
      number: row.contract.number,
      crop: row.contract.crop,
      variety: row.contract.variety,
      start: String(row.contract.start),
      harvest: String(row.contract.harvest),
      target: String(row.contract.target),
      unit: row.contract.unit,
      budget: String(row.contract.budget),
      status: row.contract.status,
      terms: row.contract.terms,
    },
    farm: {
      id: row.farm.id,
      name: row.farm.name,
      address: row.farm.address,
      latitude: String(row.farm.latitude),
      longitude: String(row.farm.longitude),
      area: String(row.farm.area),
    },
    farmer: {
      id: row.farmer.id,
      fullName: row.farmerUser.fullName,
    },
    cropPlan: plan
      ? {
          name: plan.name,
          source: plan.source,
          validator: plan.validator,
          validatedAt: String(plan.validatedAt),
          activities: plan.activities,
        }
      : null,
    escrow: escrow
      ? {
          accountId: escrow.id,
          total: String(escrow.total),
          available: String(escrow.available),
          reserved: String(escrow.reserved ?? 0n),
          disbursed: String(escrow.disbursed ?? 0n),
          returned: String(escrow.returned ?? 0n),
          closedAt: escrow.closedAt ? escrow.closedAt.toISOString() : null,
        }
      : null,
    report: report
      ? {
          id: report.id,
          stage: report.stage,
          risk: report.risk,
          status: report.status,
          safeNotes: wrapUntrustedData('farm_report_notes', report.notes),
          submittedAt: report.submittedAt
            ? report.submittedAt.toISOString()
            : null,
          createdAt: report.createdAt.toISOString(),
          attachments,
        }
      : null,
    weather,
    recentProcurements: recentRows.map((item) => ({
      id: item.id,
      supplierId: item.supplierId,
      status: item.status,
      total: String(item.total),
      createdAt: item.createdAt.toISOString(),
      items: item.items,
    })),
    gatheredAt: new Date().toISOString(),
  };
}
