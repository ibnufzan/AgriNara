import { z } from 'zod';
import { api } from '@/server/auth/contract-api';
import { records, type Scope } from '@/server/repositories/contracts';
import { ContractError } from '@/server/services/contracts';
import { AgentGuardrailError } from '@/server/agent/guardrails';
import {
  getAgentRun,
  transitionAgentState,
} from '@/server/agent/state-manager';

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
    try {
      return await transitionAgentState({
        runId: run.id,
        companyId: actor.companyId,
        to: 'CANCELLED',
        resultSummary: 'Workflow dibatalkan oleh pengguna.',
      });
    } catch (error) {
      if (error instanceof AgentGuardrailError) {
        throw new ContractError(error.message, error.status);
      }
      throw error;
    }
  });
}
