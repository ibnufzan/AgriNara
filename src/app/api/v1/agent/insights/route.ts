import { api } from '@/server/auth/contract-api';
import { records, type Scope } from '@/server/repositories/contracts';
import { ContractError } from '@/server/services/contracts';
import { listAgentRuns } from '@/server/agent/state-manager';

function requireCompanyActor(scope: Scope) {
  if (scope.role === 'farmer' || !scope.companyId) {
    throw new ContractError('Akses ditolak.', 403);
  }
  return { ...scope, companyId: scope.companyId };
}

export async function GET(request: Request) {
  return api(request, async (scope) => {
    const actor = requireCompanyActor(scope);
    const allRuns = await listAgentRuns({
      companyId: actor.companyId,
      limit: 100,
    });

    const visibleRuns =
      actor.role === 'officer'
        ? await (async () => {
            const allowed = new Set(
              (await records(actor)).map((contract) => contract.id),
            );
            return allRuns.filter((run) => allowed.has(run.contractId));
          })()
        : allRuns;

    const counts = {
      totalRuns: visibleRuns.length,
      waitingApproval: 0,
      completed: 0,
      rejected: 0,
      failed: 0,
      activeRuns: 0,
    };

    for (const run of visibleRuns) {
      if (run.status === 'WAITING_APPROVAL') counts.waitingApproval += 1;
      else if (run.status === 'COMPLETED') counts.completed += 1;
      else if (run.status === 'REJECTED') counts.rejected += 1;
      else if (run.status === 'FAILED') counts.failed += 1;
      else if (run.status !== 'CANCELLED') counts.activeRuns += 1;
    }

    return {
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_MODEL?.trim(),
      ),
      modelName: process.env.GEMINI_MODEL?.trim() || null,
      counts,
      recentRuns: visibleRuns.slice(0, 10),
    };
  });
}
