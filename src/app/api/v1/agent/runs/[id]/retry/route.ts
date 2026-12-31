import { z } from 'zod';
import { api } from '@/server/auth/contract-api';
import { records, type Scope } from '@/server/repositories/contracts';
import { ContractError } from '@/server/services/contracts';
import { AgentGuardrailError } from '@/server/agent/guardrails';
import { runProcurementAgent } from '@/server/agent/orchestrator';
import {
  getAgentRun,
  transitionAgentState,
} from '@/server/agent/state-manager';

export const maxDuration = 60;

type Context = { params: Promise<{ id: string }> };

function requireCompanyActor(scope: Scope) {
  if (scope.role === 'farmer' || !scope.companyId) {
    throw new ContractError('Akses ditolak.', 403);
  }
  return { ...scope, companyId: scope.companyId };
}

export async function POST(request: Request, { params }: Context) {
  return api(request, async (scope) => {
    const actor = requireCompanyActor(scope);
    const runId = z.uuid().parse((await params).id);
    const run = await getAgentRun(runId, actor.companyId);
    if (!run) {
      throw new ContractError('Agent run tidak ditemukan.', 404);
    }
    if (actor.role === 'officer') {
      const [contract] = await records(actor, { id: run.contractId });
      if (!contract) {
        throw new ContractError('Agent run tidak ditemukan.', 404);
      }
    }
    let revisionNote: string | null = null;
    try {
      const contentType = request.headers.get('content-type') ?? '';
      if (contentType.startsWith('application/json')) {
        const raw = z
          .object({ revisionNote: z.string().trim().min(1).max(1500).optional() })
          .safeParse(await request.json());
        if (raw.success && raw.data.revisionNote) {
          revisionNote = raw.data.revisionNote;
        }
      }
    } catch {
      // Allow empty body for legacy retry calls
    }

    if (run.status === 'REVISION_REQUIRED' && !revisionNote) {
      const state =
        run.stateData && typeof run.stateData === 'object'
          ? (run.stateData as Record<string, unknown>)
          : {};
      if (typeof state.revisionReason === 'string' && state.revisionReason.trim()) {
        revisionNote = state.revisionReason.trim();
      }
    }

    if (run.status !== 'FAILED' && run.status !== 'REVISION_REQUIRED') {
      throw new ContractError(
        'Hanya analisis berstatus FAILED atau REVISION_REQUIRED yang dapat dijalankan ulang.',
        409,
      );
    }

    try {
      if (run.status === 'FAILED') {
        await transitionAgentState({
          runId: run.id,
          companyId: actor.companyId,
          to: 'QUEUED',
        });
      }
      return await runProcurementAgent({
        companyId: actor.companyId,
        contractId: run.contractId,
        reportId: run.reportId,
        triggeredBy: actor.userId,
        triggerType: run.triggerType,
        triggerKey: run.triggerKey,
        revisionNote,
        modelName: run.modelName,
      });
    } catch (error) {
      if (error instanceof AgentGuardrailError) {
        throw new ContractError(error.message, error.status);
      }
      throw error;
    }
  });
}
