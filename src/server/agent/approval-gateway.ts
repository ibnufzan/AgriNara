import 'server-only';

import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { agentRuns } from '@/db/schema/agents';
import { orders, procurement } from '@/db/schema/operations';
import type { Tx } from '@/server/repositories/contracts';
import { executeApprovedDecision } from './executor';
import { AgentGuardrailError } from './guardrails';
import {
  transitionAgentState,
  type AgentRunRecord,
} from './state-manager';

export type HumanApprovalDecision =
  | 'APPROVED'
  | 'REJECTED'
  | 'REVISION_REQUESTED';

export async function findAgentRunByProcurementId(
  companyId: string,
  procurementRequestId: string,
  connection: Tx | ReturnType<typeof db> = db(),
): Promise<AgentRunRecord | null> {
  const [run] = await connection
    .select()
    .from(agentRuns)
    .where(
      and(
        eq(agentRuns.companyId, companyId),
        sql`${agentRuns.stateData}->>'procurementRequestId' = ${procurementRequestId}`,
      ),
    )
    .orderBy(desc(agentRuns.createdAt))
    .limit(1);
  return run ?? null;
}

export async function handleApprovalDecision(
  input: {
    companyId: string;
    procurementRequestId: string;
    expectedVersion: string;
    decision: HumanApprovalDecision;
    reviewerId: string;
    reason: string;
  },
  connection: Tx | ReturnType<typeof db> = db(),
): Promise<AgentRunRecord | null> {
  const run = await findAgentRunByProcurementId(
    input.companyId,
    input.procurementRequestId,
    connection,
  );
  if (!run) {
    return null;
  }

  if (run.status !== 'WAITING_APPROVAL') {
    return run;
  }

  const [requestRow] = await connection
    .select({
      id: procurement.id,
      version: procurement.version,
      status: procurement.status,
    })
    .from(procurement)
    .where(eq(procurement.id, input.procurementRequestId))
    .limit(1);

  if (!requestRow) {
    throw new AgentGuardrailError(
      'Draft pengadaan tidak ditemukan.',
      'PROCUREMENT_NOT_FOUND',
      404,
    );
  }

  if (requestRow.version !== input.expectedVersion) {
    throw new AgentGuardrailError(
      'Versi draft pengadaan tidak sesuai dengan keputusan persetujuan.',
      'VERSION_MISMATCH',
      409,
    );
  }

  if (input.decision === 'APPROVED') {
    const [orderRow] = await connection
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.requestId, input.procurementRequestId))
      .limit(1);

    return executeApprovedDecision(
      {
        runId: run.id,
        companyId: input.companyId,
        procurementRequestId: input.procurementRequestId,
        orderId: orderRow?.id ?? null,
        reviewerId: input.reviewerId,
        reason: input.reason,
      },
      connection,
    );
  }

  if (input.decision === 'REJECTED') {
    return transitionAgentState(
      {
        runId: run.id,
        companyId: input.companyId,
        to: 'REJECTED',
        resultSummary: `Rekomendasi pengadaan ditolak petugas: ${input.reason}`,
        stateDataPatch: {
          approvalDecision: 'REJECTED',
          reviewerId: input.reviewerId,
          approvalReason: input.reason,
          decidedAt: new Date().toISOString(),
        },
      },
      connection,
    );
  }

  return transitionAgentState(
    {
      runId: run.id,
      companyId: input.companyId,
      to: 'REVISION_REQUIRED',
      resultSummary: `Petugas meminta revisi rekomendasi: ${input.reason}`,
      stateDataPatch: {
        approvalDecision: 'REVISION_REQUESTED',
        reviewerId: input.reviewerId,
        revisionReason: input.reason,
        decidedAt: new Date().toISOString(),
      },
    },
    connection,
  );
}
