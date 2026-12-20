import { z } from 'zod';
import { api, body } from '@/server/auth/contract-api';
import { records, detail } from '@/server/repositories/contracts';
import { ContractError, mutate } from '@/server/services/contracts';
import { contractStatus } from '@/db/schema/contracts';

type Context = { params: Promise<{ path?: string[] }> };
export async function GET(request: Request, { params }: Context) {
  return api(request, async (scope) => {
    const { path = [] } = await params;
    if (!path.length) {
      const query = new URL(request.url).searchParams;
      const status = z
        .enum(contractStatus.enumValues)
        .optional()
        .parse(query.get('status') || undefined);
      return records(scope, { status, q: query.get('q')?.slice(0, 120) });
    }
    const item = await detail(scope, z.uuid().parse(path[0]));
    if (item && path.length === 1) return item;
    if (item && path.length === 2 && path[1] === 'amendments')
      return item.changes;
    if (item && path.length === 2 && path[1] === 'crop-plan') return item.plan;
    throw new ContractError('Kontrak tidak ditemukan.', 404);
  });
}
export async function POST(request: Request, { params }: Context) {
  return api(request, async (scope) => {
    const { path = [] } = await params;
    if (!path.length) return mutate(scope, 'create', await body(request));
    if (path.length !== 2)
      throw new ContractError('Rute tidak ditemukan.', 404);
    const action = z
      .enum([
        'send',
        'accept',
        'reject',
        'activate',
        'suspend',
        'resume',
        'cancel',
        'complete',
        'amendments',
        'harvest',
        'verify',
      ])
      .parse(path[1]);
    return mutate(
      scope,
      action,
      request.body ? await body(request) : {},
      path[0],
    );
  });
}
export async function PATCH(request: Request, { params }: Context) {
  return api(request, async (scope) => {
    const { path = [] } = await params;
    if (path.length !== 1)
      throw new ContractError('Rute tidak ditemukan.', 404);
    return mutate(scope, 'edit', await body(request), path[0]);
  });
}
