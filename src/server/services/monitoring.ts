import { notify } from './notifications';
import 'server-only';

import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { contracts, farms } from '@/db/schema/contracts';
import { reportAttachments } from '@/db/schema/report-attachments';
import { farmReports, reportReviews } from '@/db/schema/operations';
import { records, type Scope, type Tx } from '@/server/repositories/contracts';
import { ContractError } from './contracts';
import { runProcurementAgent } from '@/server/agent/orchestrator';

const notes = z.string().trim().min(1).max(4000);

export async function reports(
  scope: Scope,
  contractId?: string,
  prefetchedContractIds?: string[],
) {
  const contractIds =
    prefetchedContractIds ??
    (await records(scope, { id: contractId })).map((row) => row.id);
  if (!contractIds.length) return [];
  return db()
    .select({ report: farmReports, farm: farms.name, number: contracts.number })
    .from(farmReports)
    .innerJoin(contracts, eq(contracts.id, farmReports.contractId))
    .innerJoin(farms, eq(farms.id, contracts.farmId))
    .where(inArray(farmReports.contractId, contractIds))
    .orderBy(desc(farmReports.createdAt))
    .limit(100);
}

export async function reportAction(
  scope: Scope,
  operation: string,
  input: unknown,
  id?: string,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const isRootDb = connection === db();
  let verifiedContext: { companyId: string; contractId: string; reportId: string } | null =
    null;
  const result = await connection.transaction(async (tx) => {
    const [existing] = id
      ? await tx
          .select()
          .from(farmReports)
          .where(eq(farmReports.id, id))
          .for('update')
      : [];
    if (id && !existing)
      throw new ContractError('Laporan tidak ditemukan.', 404);
    const record = z.record(z.string(), z.unknown()).parse(input);
    const contractId =
      existing?.contractId ?? z.uuid().parse(record.contractId);
    const [contract] = await records(scope, { id: contractId }, tx).for(
      'share',
      { of: contracts },
    );
    if (!contract) throw new ContractError('Laporan tidak ditemukan.', 404);
    const context = {
      companyId: contract.companyId,
      id: contractId,
      farmerId: contract.farmerId,
    };

    if (
      operation === 'create' ||
      operation === 'edit' ||
      operation === 'submit'
    ) {
      if (
        scope.role !== 'farmer' ||
        (existing && existing.authorId !== scope.userId)
      ) {
        throw new ContractError('Akses ditolak.', 403);
      }
      if (
        contract.status !== 'ACTIVE' ||
        (existing && !['DRAFT', 'REVISION_REQUESTED'].includes(existing.status))
      ) {
        throw new ContractError('Laporan tidak dapat diubah.');
      }
      if (operation === 'submit' && existing) {
        const [report] = await tx
          .update(farmReports)
          .set({ status: 'SUBMITTED', submittedAt: new Date() })
          .where(eq(farmReports.id, existing.id))
          .returning();
        await notify(
          tx,
          report.risk === 'HIGH' ? 'report.high_risk' : 'report.submitted',
          {
            ...context,
            detail: `${report.stage} · ${contract.number} (${contract.crop})`,
          },
        );
        return report;
      }
      const data = z
        .object({
          stage: z.string().trim().min(1).max(120),
          notes,
          risk: z.enum(['LOW', 'MEDIUM', 'HIGH']),
        })
        .parse(input);
      const [report] = existing
        ? await tx
            .update(farmReports)
            .set({ ...data, status: 'DRAFT' })
            .where(eq(farmReports.id, existing.id))
            .returning()
        : await tx
            .insert(farmReports)
            .values({
              ...data,
              contractId,
              authorId: scope.userId,
            })
            .returning();
      return report;
    }

    if (scope.role !== 'officer')
      throw new ContractError('Akses ditolak.', 403);
    if (
      !existing ||
      existing.status !== 'SUBMITTED' ||
      contract.status !== 'ACTIVE'
    ) {
      throw new ContractError('Laporan belum bisa diputuskan.');
    }
    const decision = z
      .enum(['VERIFIED', 'REJECTED', 'REVISION_REQUESTED'])
      .parse(operation);
    const [report] = await tx
      .update(farmReports)
      .set({ status: decision })
      .where(
        and(
          eq(farmReports.id, existing.id),
          eq(farmReports.status, 'SUBMITTED'),
        ),
      )
      .returning();
    const reviewNotes = notes.parse(record.notes);
    await tx.insert(reportReviews).values({
      reportId: existing.id,
      reviewerId: scope.userId,
      decision,
      notes: reviewNotes,
    });
    const event =
      decision === 'VERIFIED'
        ? 'report.verified'
        : decision === 'REJECTED'
          ? 'report.rejected'
          : 'report.revised';
    await notify(tx, event, {
      ...context,
      detail: `${report.stage} · ${contract.number} · Catatan: ${reviewNotes}`,
    });
    if (decision === 'VERIFIED') {
      verifiedContext = {
        companyId: contract.companyId,
        contractId,
        reportId: report.id,
      };
    }
    return report;
  });
  if (
    isRootDb &&
    verifiedContext &&
    process.env.GEMINI_API_KEY?.trim() &&
    process.env.GEMINI_MODEL?.trim()
  ) {
    const trigger = verifiedContext as {
      companyId: string;
      contractId: string;
      reportId: string;
    };
    try {
      await runProcurementAgent({
        companyId: trigger.companyId,
        contractId: trigger.contractId,
        reportId: trigger.reportId,
        triggeredBy: scope.userId,
        triggerType: 'FARM_REPORT_VERIFIED',
        triggerKey: `report-verified:${trigger.reportId}`,
      });
    } catch (error) {
      console.error(
        'Agent trigger error after report verification',
        error instanceof Error ? error.message : 'unknown',
      );
    }
  }
  return result;
}

export async function reportDetailsBatch(
  scope: Scope,
  reportList: Array<typeof farmReports.$inferSelect>,
) {
  if (!reportList.length) return [];
  const reportIds = reportList.map((r) => r.id);
  const [reviews, attachments] = await Promise.all([
    db()
      .select()
      .from(reportReviews)
      .where(inArray(reportReviews.reportId, reportIds))
      .orderBy(desc(reportReviews.createdAt)),
    db()
      .select({
        id: reportAttachments.id,
        reportId: reportAttachments.reportId,
        fileType: reportAttachments.fileType,
        fileSize: reportAttachments.fileSize,
        createdAt: reportAttachments.createdAt,
      })
      .from(reportAttachments)
      .where(inArray(reportAttachments.reportId, reportIds))
      .orderBy(reportAttachments.createdAt),
  ]);

  const reviewsByReport = new Map<string, typeof reviews>();
  for (const rev of reviews) {
    const list = reviewsByReport.get(rev.reportId) ?? [];
    list.push(rev);
    reviewsByReport.set(rev.reportId, list);
  }
  const attachmentsByReport = new Map<
    string,
    Array<{
      id: string;
      fileType: string;
      fileSize: number;
      createdAt: Date;
    }>
  >();
  for (const att of attachments) {
    const list = attachmentsByReport.get(att.reportId) ?? [];
    list.push({
      id: att.id,
      fileType: att.fileType,
      fileSize: att.fileSize,
      createdAt: att.createdAt,
    });
    attachmentsByReport.set(att.reportId, list);
  }

  return reportList.map((report) => ({
    ...report,
    reviews: reviewsByReport.get(report.id) ?? [],
    attachments:
      report.status === 'DRAFT' && report.authorId !== scope.userId
        ? []
        : (attachmentsByReport.get(report.id) ?? []),
  }));
}

export async function reportDetail(scope: Scope, id: string) {
  const [report] = await db()
    .select()
    .from(farmReports)
    .where(eq(farmReports.id, id));
  if (!report || !(await records(scope, { id: report.contractId })).length) {
    throw new ContractError('Laporan tidak ditemukan.', 404);
  }
  const hideAttachments =
    report.status === 'DRAFT' && report.authorId !== scope.userId;
  const [reviews, attachments] = await Promise.all([
    db()
      .select()
      .from(reportReviews)
      .where(eq(reportReviews.reportId, id))
      .orderBy(desc(reportReviews.createdAt)),
    hideAttachments
      ? Promise.resolve([])
      : db()
          .select({
            id: reportAttachments.id,
            fileType: reportAttachments.fileType,
            fileSize: reportAttachments.fileSize,
            createdAt: reportAttachments.createdAt,
          })
          .from(reportAttachments)
          .where(eq(reportAttachments.reportId, id))
          .orderBy(reportAttachments.createdAt),
  ]);
  return { ...report, reviews, attachments };
}
