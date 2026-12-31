import { z } from 'zod';
import { api, body } from '@/server/auth/contract-api';
import { records, type Scope } from '@/server/repositories/contracts';
import { ContractError } from '@/server/services/contracts';
import { AgentGuardrailError } from '@/server/agent/guardrails';
import { runProcurementAgent } from '@/server/agent/orchestrator';
import {
  listAgentRuns,
  type AgentRunStatus,
} from '@/server/agent/state-manager';
import { agentRunStatus } from '@/db/schema/agents';

export const maxDuration = 60;

function requireCompanyActor(scope: Scope) {
  if (scope.role === 'farmer' || !scope.companyId) {
    throw new ContractError('Akses ditolak.', 403);
  }
  return { ...scope, companyId: scope.companyId };
}

function handleAgentError(error: unknown): never {
  if (error instanceof AgentGuardrailError) {
    throw new ContractError(error.message, error.status);
  }
  throw error;
}

export async function GET(request: Request) {
  return api(request, async (scope) => {
    const actor = requireCompanyActor(scope);
    const params = new URL(request.url).searchParams;
    const contractId = params.get('contractId');
    const statusParam = params.get('status');
    const limitParam = params.get('limit');

    const status = statusParam
      ? (z.enum(agentRunStatus.enumValues).parse(statusParam) as AgentRunStatus)
      : undefined;
    const limit = limitParam
      ? z.coerce.number().int().min(1).max(100).parse(limitParam)
      : 25;

    const runs = await listAgentRuns({
      companyId: actor.companyId,
      contractId: contractId ? z.uuid().parse(contractId) : undefined,
      status,
      limit,
    });

    if (actor.role === 'officer') {
      const allowed = new Set(
        (await records(actor)).map((contract) => contract.id),
      );
      return runs.filter((run) => allowed.has(run.contractId));
    }

    return runs;
  });
}

const manualRunSchema = z.object({
  contractId: z.uuid(),
  reportId: z.uuid().optional(),
  revisionNote: z.string().trim().min(1).max(1500).optional(),
  triggerKey: z.string().trim().min(1).max(200).optional(),
});

export async function POST(request: Request) {
  return api(request, async (scope) => {
    const actor = requireCompanyActor(scope);
    const input = manualRunSchema.parse(await body(request));

    const [contract] = await records(actor, { id: input.contractId });
    if (!contract) {
      throw new ContractError('Kontrak tidak ditemukan.', 404);
    }

    const triggerKey =
      input.triggerKey ??
      `manual:${input.contractId}:${input.reportId ?? 'latest'}:${crypto.randomUUID()}`;

    try {
      return await runProcurementAgent({
        companyId: actor.companyId,
        contractId: input.contractId,
        reportId: input.reportId ?? null,
        triggeredBy: actor.userId,
        triggerType: 'MANUAL_RUN',
        triggerKey,
        revisionNote: input.revisionNote ?? null,
      });
    } catch (error) {
      handleAgentError(error);
    }
  });
}
