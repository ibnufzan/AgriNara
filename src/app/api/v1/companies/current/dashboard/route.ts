import { api } from '@/server/auth/contract-api';
import { overview } from '@/server/repositories/contracts';
import { ContractError } from '@/server/services/contracts';
export function GET(request: Request) {
  return api(request, async (scope) => {
    if (scope.role !== 'admin' || !scope.companyId)
      throw new ContractError('Akses ditolak.', 403);
    return overview(scope.companyId);
  });
}
