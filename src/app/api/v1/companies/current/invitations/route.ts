import { api, body } from '@/server/auth/contract-api';
import {
  activationProvider,
  requireActivationConfiguration,
} from '@/server/auth/activation-delivery';
import { issueActivation } from '@/server/services/activation';
import { ContractError } from '@/server/services/contracts';

export function POST(request: Request) {
  return api(request, async (scope) => {
    if (scope.role !== 'admin' || !scope.companyId) {
      throw new ContractError('Akses ditolak.', 403);
    }
    const input = await body(request);
    requireActivationConfiguration();
    return issueActivation(
      { companyId: scope.companyId, userId: scope.userId },
      input,
      activationProvider(),
    );
  });
}
