import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accounts, contracts, ledger } from '@/db/schema/contracts';
import { audit } from '@/db/schema/operations';
import { body, operationsApi } from '@/server/auth/contract-api';
import { records, overview, type Scope } from '@/server/repositories/contracts';
import { ContractError } from '@/server/services/contracts';
import { changePartner, partnerData } from '@/server/services/partners';
import {
  reportAction,
  reportDetail,
  reports,
} from '@/server/services/monitoring';
import {
  changeOrder,
  createProcurement,
  decideProcurement,
  saveProduct,
  supplierCatalog,
  tradeRows,
  type TradeScope,
} from '@/server/services/procurement';

export const maxDuration = 60;

type Context = { params: Promise<{ resource: string; path?: string[] }> };
const uuid = z.uuid();
const missing = () => new ContractError('Data tidak ditemukan.', 404);

function admin(scope: TradeScope) {
  if (scope.role !== 'admin' || !scope.companyId) {
    throw new ContractError('Akses ditolak.', 403);
  }
  return { companyId: scope.companyId, userId: scope.userId };
}

function growerScope(scope: TradeScope): Scope {
  if (scope.role === 'supplier') throw new ContractError('Akses ditolak.', 403);
  return scope;
}

async function escrow(scope: Scope, path: string[]) {
  if (path[0] === 'summary' && scope.role === 'admin' && scope.companyId) {
    return (await overview(scope.companyId)).stats;
  }
  if (path[0] !== 'accounts') throw missing();
  const allowed = await records(scope);
  if (path[1]) uuid.parse(path[1]);
  const rows = await db()
    .select({ account: accounts, number: contracts.number })
    .from(accounts)
    .innerJoin(contracts, eq(contracts.id, accounts.contractId))
    .where(
      and(
        path[1] ? eq(accounts.id, path[1]) : undefined,
        inArray(
          contracts.id,
          allowed.map((contract) => contract.id),
        ),
      ),
    );
  const accessible = rows;
  if (!path[1]) return accessible;
  if (!accessible.length) throw missing();
  if (path[2] === 'transactions') {
    return db()
      .select()
      .from(ledger)
      .where(eq(ledger.accountId, path[1]))
      .orderBy(desc(ledger.createdAt))
      .limit(100);
  }
  return accessible[0];
}

export async function GET(request: Request, { params }: Context) {
  return operationsApi(request, async (scope) => {
    const { resource, path = [] } = await params;
    const [key] = path;
    if (resource === 'partners') return partnerData(admin(scope).companyId);
    if (resource === 'audit-logs') {
      return db()
        .select()
        .from(audit)
        .where(eq(audit.companyId, admin(scope).companyId))
        .orderBy(desc(audit.createdAt))
        .limit(100);
    }
    if (resource === 'farm-reports') {
      const actor = growerScope(scope);
      const filter = new URL(request.url).searchParams.get('contractId');
      return key
        ? reportDetail(actor, uuid.parse(key))
        : reports(actor, filter ? uuid.parse(filter) : undefined);
    }
    if (resource === 'escrow') return escrow(growerScope(scope), path);
    if (resource === 'products' || resource === 'inventories') {
      if (scope.role !== 'supplier')
        throw new ContractError('Akses ditolak.', 403);
      const catalog = await supplierCatalog(scope);
      if (!key) return catalog;
      const product = catalog.find((item) => item.id === key);
      if (!product) throw missing();
      return product;
    }
    if (
      [
        'orders',
        'procurement-requests',
        'approvals',
        'vouchers',
        'settlements',
      ].includes(resource)
    ) {
      const items = await tradeRows(scope);
      const filtered = items.filter((item) => {
        if (resource === 'orders') return Boolean(item.order);
        if (resource === 'vouchers') return Boolean(item.order?.voucher);
        if (resource === 'settlements')
          return item.order?.status === 'RECEIVED';
        return true;
      });
      if (!key) return filtered;
      const row = filtered.find(
        (item) =>
          (resource === 'approvals' || resource === 'procurement-requests'
            ? item.request.id
            : item.order?.id) === key,
      );
      if (!row) throw missing();
      return row;
    }
    throw missing();
  });
}

export async function POST(request: Request, { params }: Context) {
  return operationsApi(request, async (scope) => {
    const { resource, path = [] } = await params;
    const [key, action] = path;
    const input = await body(request);
    if (resource === 'partners' && key && key !== 'invite')
      return changePartner(admin(scope), key, input);
    if (resource === 'company-suppliers') {
      return key && ['approve', 'deactivate'].includes(action)
        ? changePartner(admin(scope), 'supplier-status', {
            id: key,
            status: action === 'approve' ? 'active' : 'inactive',
          })
        : changePartner(admin(scope), 'supplier-add', input);
    }
    if (resource === 'farm-reports') {
      const actor = growerScope(scope);
      if (!key) return reportAction(actor, 'create', input);
      const actions = {
        submit: 'submit',
        verify: 'VERIFIED',
        reject: 'REJECTED',
        'request-revision': 'REVISION_REQUESTED',
      } as const;
      const operation = actions[action as keyof typeof actions];
      if (!operation) throw missing();
      return reportAction(actor, operation, input, uuid.parse(key));
    }
    if (resource === 'procurement-requests' && !key) {
      return createProcurement(growerScope(scope), input);
    }
    if (resource === 'approvals' && key && action) {
      const decisions = {
        approve: 'APPROVED',
        reject: 'REJECTED',
        'request-revision': 'REVISION_REQUESTED',
      } as const;
      const decision = decisions[action as keyof typeof decisions];
      if (!decision) throw missing();
      return decideProcurement(
        growerScope(scope),
        uuid.parse(key),
        decision,
        input,
      );
    }
    if (resource === 'orders' && key && action) {
      return changeOrder(scope, uuid.parse(key), action, input);
    }
    if (
      resource === 'vouchers' &&
      key &&
      ['handover', 'confirm-receipt'].includes(action)
    ) {
      return changeOrder(scope, uuid.parse(key), action, input);
    }
    if (scope.role === 'supplier' && resource === 'products' && !key) {
      return saveProduct(scope, input);
    }
    if (
      scope.role === 'supplier' &&
      resource === 'inventories' &&
      key &&
      action === 'adjust'
    ) {
      const catalog = await supplierCatalog(scope);
      const row = catalog.find((entry) => entry.id === uuid.parse(key));
      if (!row) throw missing();
      return saveProduct(
        scope,
        {
          ...input,
          name: row.name,
          unit: row.unit,
          unitPrice: String(row.unitPrice),
        },
        row.id,
      );
    }
    throw missing();
  });
}

export async function PATCH(request: Request, { params }: Context) {
  return operationsApi(request, async (scope) => {
    const { resource, path = [] } = await params;
    const id = uuid.parse(path[0]);
    if (resource === 'products' && scope.role === 'supplier') {
      return saveProduct(scope, await body(request), id);
    }
    if (resource === 'farm-reports') {
      return reportAction(growerScope(scope), 'edit', await body(request), id);
    }
    throw missing();
  });
}
