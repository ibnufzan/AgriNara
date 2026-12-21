import 'server-only';

import type { Tx } from '@/server/repositories/contracts';
import { db } from '@/db';
import {
  transitionAgentState,
  type AgentRunRecord,
} from './state-manager';

export async function executeApprovedDecision(
  input: {
    runId: string;
    companyId: string;
    procurementRequestId: string;
    orderId?: string | null;
    reviewerId: string;
    reason: string;
  },
  connection: Tx | ReturnType<typeof db> = db(),
): Promise<AgentRunRecord> {
  await transitionAgentState(
    {
      runId: input.runId,
      companyId: input.companyId,
      to: 'APPROVED',
      stateDataPatch: {
        approvalDecision: 'APPROVED',
        reviewerId: input.reviewerId,
        approvalReason: input.reason,
        decidedAt: new Date().toISOString(),
      },
    },
    connection,
  );

  await transitionAgentState(
    {
      runId: input.runId,
      companyId: input.companyId,
      to: 'EXECUTING',
      stateDataPatch: {
        executionStartedAt: new Date().toISOString(),
        procurementRequestId: input.procurementRequestId,
      },
    },
    connection,
  );

  return transitionAgentState(
    {
      runId: input.runId,
      companyId: input.companyId,
      to: 'COMPLETED',
      resultSummary:
        'Pengadaan telah disetujui petugas lapangan, saldo escrow dicadangkan, ' +
        'dan pesanan telah diteruskan ke kios mitra.',
      stateDataPatch: {
        orderId: input.orderId ?? null,
        executedAt: new Date().toISOString(),
      },
    },
    connection,
  );
}
