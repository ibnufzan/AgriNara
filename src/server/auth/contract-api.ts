import { z } from 'zod';
import { companyAccess, profile } from './access';
import type { Scope } from '@/server/repositories/contracts';
import { activeSupplier, type TradeScope } from '@/server/services/procurement';
import { ContractError } from '@/server/services/contracts';
import { invalidateOperationalCache } from '@/server/read-cache';

export async function api(
  request: Request,
  handler: (scope: Scope) => Promise<unknown>,
) {
  return respond(request, false, handler);
}

export function operationsApi(
  request: Request,
  handler: (scope: TradeScope) => Promise<unknown>,
) {
  return respond(request, true, handler);
}

async function respond(
  request: Request,
  allowSupplier: boolean,
  handler:
    | ((scope: Scope) => Promise<unknown>)
    | ((scope: TradeScope) => Promise<unknown>),
) {
  try {
    const user = await profile();
    if (!user) throw new ContractError('Silakan masuk.', 401);
    if (user.status !== 'active')
      throw new ContractError('Akun nonaktif.', 403);
    const url = new URL(request.url);
    if (allowSupplier && url.searchParams.get('role') === 'supplier') {
      const supplier = await activeSupplier(user.id);
      if (!supplier) throw new ContractError('Akses ditolak.', 403);
      const result = await (handler as (scope: TradeScope) => Promise<unknown>)(
        {
          role: 'supplier',
          userId: user.id,
          supplierId: supplier.id,
        },
      );
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        invalidateOperationalCache();
      }
      return json(result);
    }
    const role = z
      .enum(['admin', 'farmer', 'officer'])
      .parse(url.searchParams.get('role') ?? 'admin');
    const scope: Scope = { role, userId: user.id };
    if (role !== 'farmer') {
      const companyId = z.uuid().parse(url.searchParams.get('companyId'));
      const membership = await companyAccess(
        companyId,
        role === 'admin' ? 'COMPANY_ADMIN' : 'FIELD_OFFICER',
      );
      if (!membership) throw new ContractError('Akses ditolak.', 403);
      scope.companyId = companyId;
    }
    const data = await handler(scope);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      invalidateOperationalCache();
    }
    return json(data);
  } catch (error) {
    const requestId = crypto.randomUUID();
    const status =
      error instanceof ContractError
        ? error.status
        : error instanceof z.ZodError || error instanceof SyntaxError
          ? 400
          : 500;
    if (status === 500) console.error('Contract API error', requestId);
    const message =
      error instanceof ContractError
        ? error.message
        : status === 400
          ? 'Periksa isian dan tanggal kontrak.'
          : 'Data tidak dapat diproses. Coba lagi.';
    return Response.json(
      {
        success: false,
        error: { code: 'REQUEST_' + status, message },
        requestId,
      },
      { status },
    );
  }
}

function json(data: unknown) {
  return new Response(
    JSON.stringify({ success: true, data }, (_, value) =>
      typeof value === 'bigint' ? value.toString() : value,
    ),
    {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'private, no-store',
      },
    },
  );
}

export async function body(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    throw new ContractError('Gunakan JSON.', 415);
  return z.record(z.string(), z.unknown()).parse(await request.json());
}
