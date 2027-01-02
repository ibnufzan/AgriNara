import { notify } from './notifications';
import 'server-only';

import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import {
  accounts,
  assignments,
  contracts,
  ledger,
} from '@/db/schema/contracts';
import {
  companyMembers,
  companySuppliers,
  suppliers,
  users,
} from '@/db/schema/identity';
import {
  approvals,
  audit,
  farmReports,
  orders,
  procurement,
  productStock,
  type ProcurementItem,
} from '@/db/schema/operations';
import { records, type Scope, type Tx } from '@/server/repositories/contracts';
import { ContractError } from './contracts';
import { handleApprovalDecision } from '@/server/agent/approval-gateway';

export type SupplierScope = {
  role: 'supplier';
  userId: string;
  supplierId: string;
};
export type TradeScope = Scope | SupplierScope;
const uuid = z.uuid();

function requireRule(
  condition: unknown,
  message: string,
  status = 409,
): asserts condition {
  if (!condition) throw new ContractError(message, status);
}

export async function tradeRows(
  scope: TradeScope,
  prefetchedContractIds?: string[],
) {
  let filter;
  if (scope.role === 'supplier') {
    filter = eq(procurement.supplierId, scope.supplierId);
  } else {
    const contractIds =
      prefetchedContractIds ??
      (await records(scope)).map((row) => row.id);
    if (!contractIds.length) return [];
    filter = inArray(procurement.contractId, contractIds);
  }
  const rows = await db()
    .select({
      request: procurement,
      order: orders,
      supplier: suppliers.name,
      number: contracts.number,
    })
    .from(procurement)
    .innerJoin(suppliers, eq(procurement.supplierId, suppliers.id))
    .innerJoin(contracts, eq(contracts.id, procurement.contractId))
    .leftJoin(orders, eq(orders.requestId, procurement.id))
    .where(filter)
    .orderBy(desc(procurement.createdAt))
    .limit(100);
  return rows
    .filter((row) => scope.role !== 'supplier' || row.order)
    .map((row) => ({
      ...row,
      order:
        row.order && scope.role !== 'farmer'
          ? { ...row.order, voucher: null }
          : row.order,
    }));
}

export async function activeSupplier(userId: string) {
  const [supplier] = await db()
    .select({ id: suppliers.id })
    .from(suppliers)
    .innerJoin(users, eq(users.id, suppliers.userId))
    .where(
      and(
        eq(suppliers.userId, userId),
        eq(suppliers.status, 'active'),
        eq(users.status, 'active'),
      ),
    );
  return supplier;
}

export async function supplierCatalog(scope: SupplierScope) {
  return db()
    .select()
    .from(productStock)
    .where(eq(productStock.supplierId, scope.supplierId))
    .orderBy(productStock.name);
}

export async function saveProduct(
  scope: SupplierScope,
  input: unknown,
  id?: string,
) {
  const data = z
    .object({
      name: z.string().trim().min(1).max(180),
      unit: z.string().trim().min(1).max(30),
      unitPrice: z.string().regex(/^[1-9]\d{0,12}$/),
      available: z
        .string()
        .regex(/^\d{1,9}$/)
        .optional(),
    })
    .parse(input);
  const values = {
    name: data.name,
    unit: data.unit,
    unitPrice: BigInt(data.unitPrice),
  };
  const [product] = id
    ? await db()
        .update(productStock)
        .set({ ...values, available: data.available })
        .where(
          and(
            eq(productStock.id, id),
            eq(productStock.supplierId, scope.supplierId),
          ),
        )
        .returning()
    : await db()
        .insert(productStock)
        .values({
          ...values,
          available: data.available ?? '0',
          supplierId: scope.supplierId,
        })
        .returning();
  requireRule(product, 'Produk tidak ditemukan.', 404);
  return product;
}

export async function createProcurement(
  scope: Scope,
  input: unknown,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  requireRule(scope.role === 'officer', 'Akses ditolak.', 403);
  const data = z
    .object({
      contractId: uuid,
      reportId: uuid,
      supplierId: uuid,
      rationale: z.string().trim().min(1).max(3000),
      items: z
        .array(
          z.object({
            productId: uuid,
            quantity: z.number().int().positive().max(1000000),
          }),
        )
        .min(1)
        .max(30),
    })
    .parse(input);
  requireRule(
    new Set(data.items.map((item) => item.productId)).size ===
      data.items.length,
    'Produk hanya boleh dicantumkan satu kali.',
    400,
  );
  return connection.transaction(async (tx) => {
    const [contract] = await records(scope, { id: data.contractId }, tx).for(
      'update',
      { of: contracts },
    );
    requireRule(
      contract?.status === 'ACTIVE',
      'Kontrak aktif tidak ditemukan.',
      404,
    );
    const [verified] = await tx
      .select()
      .from(farmReports)
      .where(
        and(
          eq(farmReports.id, data.reportId),
          eq(farmReports.contractId, contract.id),
          eq(farmReports.status, 'VERIFIED'),
        ),
      );
    requireRule(verified, 'Gunakan laporan kebun yang sudah diverifikasi.');
    const [partnership] = await tx
      .select()
      .from(companySuppliers)
      .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
      .where(
        and(
          eq(companySuppliers.companyId, contract.companyId),
          eq(companySuppliers.supplierId, data.supplierId),
          eq(companySuppliers.partnershipStatus, 'active'),
          eq(suppliers.status, 'active'),
        ),
      );
    requireRule(partnership, 'Kios bukan mitra aktif.');
    const stock = await tx
      .select()
      .from(productStock)
      .where(
        and(
          eq(productStock.supplierId, data.supplierId),
          inArray(
            productStock.id,
            data.items.map((item) => item.productId),
          ),
        ),
      );
    let total = 0n;
    const items = data.items.map((item) => {
      const product = stock.find((row) => row.id === item.productId);
      requireRule(product, 'Produk kios tidak ditemukan.', 404);
      requireRule(
        Number(product.available) >= item.quantity,
        'Stok kios tidak mencukupi.',
      );
      total += product.unitPrice * BigInt(item.quantity);
      return {
        ...item,
        unitPrice: String(product.unitPrice),
        name: product.name,
        unit: product.unit,
      };
    });
    requireRule(
      total <= contract.budget,
      'Pengadaan melebihi anggaran kontrak.',
    );
    const [row] = await tx
      .insert(procurement)
      .values({
        ...data,
        items,
        total,
        submittedBy: scope.userId,
      })
      .returning();
    await tx.insert(audit).values({
      companyId: contract.companyId,
      actorId: scope.userId,
      action: 'procurement.create',
      targetId: row.id,
    });
    await notify(tx, 'procurement.pending', {
      companyId: contract.companyId,
      id: contract.id,
      farmerId: contract.farmerId,
      detail: describeProcurement(items, total, contract.number),
    });
    return row;
  });
}

function describeProcurement(
  items: Array<{ name?: string; quantity: number | string; unit?: string }>,
  total: bigint,
  contractNumber: string,
  reason?: string,
) {
  const first = items[0];
  const label = first?.name?.trim() || 'Sarana produksi';
  const qty = first
    ? first.unit
      ? ` (${first.quantity} ${first.unit})`
      : ` (${first.quantity})`
    : '';
  const itemText = `${label}${qty}${items.length > 1 ? ` +${items.length - 1} item` : ''}`;
  const amountText = `Rp ${Number(total).toLocaleString('id-ID')}`;
  const base = `${itemText} · ${amountText} · ${contractNumber}`;
  const cleanReason = reason?.trim();
  return cleanReason ? `${base} · Catatan: ${cleanReason}` : base;
}

function snapshot(account: typeof accounts.$inferSelect) {
  return {
    total: String(account.total),
    available: String(account.available),
    reserved: String(account.reserved),
    disbursed: String(account.disbursed),
    returned: String(account.returned),
  };
}

async function moveResources(
  tx: Tx,
  request: typeof procurement.$inferSelect,
  orderId: string,
  userId: string,
  operation: 'RESERVE' | 'RELEASE' | 'DISBURSE',
) {
  const [account] = await tx
    .select()
    .from(accounts)
    .where(eq(accounts.contractId, request.contractId))
    .for('update');
  requireRule(account && !account.closedAt, 'Rekening virtual tidak aktif.');
  const reserving = operation === 'RESERVE';
  const releasing = operation === 'RELEASE';
  requireRule(
    (reserving ? account.available : account.reserved) >= request.total,
    'Saldo virtual tidak mencukupi.',
  );
  const [next] = await tx
    .update(accounts)
    .set({
      available:
        account.available +
        (reserving ? -request.total : releasing ? request.total : 0n),
      reserved: account.reserved + (reserving ? request.total : -request.total),
      disbursed:
        account.disbursed + (operation === 'DISBURSE' ? request.total : 0n),
    })
    .where(eq(accounts.id, account.id))
    .returning();
  for (const item of [...request.items].sort((a, b) =>
    a.productId.localeCompare(b.productId),
  )) {
    await moveStock(tx, request.supplierId, item, operation);
  }
  await tx.insert(ledger).values({
    accountId: account.id,
    reference: operation + ':' + orderId,
    kind: operation,
    amount: request.total,
    before: snapshot(account),
    after: snapshot(next),
    createdBy: userId,
  });
}

async function moveStock(
  tx: Tx,
  supplierId: string,
  item: ProcurementItem,
  operation: 'RESERVE' | 'RELEASE' | 'DISBURSE',
) {
  const reserving = operation === 'RESERVE';
  const releasing = operation === 'RELEASE';
  const qty = item.quantity;
  const [result] = await tx
    .update(productStock)
    .set({
      available: sql`${productStock.available} + ${reserving ? -qty : releasing ? qty : 0}`,
      reserved: sql`${productStock.reserved} + ${reserving ? qty : -qty}`,
    })
    .where(
      and(
        eq(productStock.id, item.productId),
        eq(productStock.supplierId, supplierId),
        reserving
          ? eq(productStock.unitPrice, BigInt(item.unitPrice))
          : undefined,
        sql`${reserving ? productStock.available : productStock.reserved} >= ${qty}`,
      ),
    )
    .returning({ id: productStock.id });
  requireRule(result, 'Stok atau harga berubah. Periksa kembali pengadaan.');
}

export async function decideProcurement(
  scope: Scope,
  id: string,
  operation: string,
  input: unknown,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  requireRule(scope.role === 'officer', 'Akses ditolak.', 403);
  const { version, reason } = z
    .object({
      version: uuid,
      reason: z.string().trim().min(1).max(2000),
    })
    .parse(input);
  const decision = z
    .enum(['APPROVED', 'REJECTED', 'REVISION_REQUESTED'])
    .parse(operation);
  const isRootDb = connection === db();
  let decisionCompanyId: string | null = null;
  const result = await connection.transaction(async (tx) => {
    const [request] = await tx
      .select()
      .from(procurement)
      .where(eq(procurement.id, id))
      .for('update');
    requireRule(request, 'Pengadaan tidak ditemukan.', 404);
    const [contract] = await records(scope, { id: request.contractId }, tx).for(
      'update',
      { of: contracts },
    );
    requireRule(contract, 'Pengadaan tidak ditemukan.', 404);
    requireRule(
      contract.status === 'ACTIVE' &&
        request.status === 'PENDING_APPROVAL' &&
        request.version === version,
      'Versi pengadaan sudah berubah.',
    );
    if (decision === 'APPROVED') {
      const [member] = await tx
        .select({ approvalLimit: companyMembers.approvalLimit })
        .from(companyMembers)
        .innerJoin(assignments, eq(assignments.officerId, companyMembers.id))
        .innerJoin(users, eq(users.id, companyMembers.userId))
        .where(
          and(
            eq(companyMembers.companyId, contract.companyId),
            eq(companyMembers.userId, scope.userId),
            eq(companyMembers.role, 'FIELD_OFFICER'),
            eq(companyMembers.status, 'active'),
            eq(users.status, 'active'),
            eq(assignments.farmerId, contract.farmerId),
            isNull(assignments.endedAt),
          ),
        )
        .for('share');
      requireRule(
        member?.approvalLimit != null && member.approvalLimit >= request.total,
        'Nilai pengadaan melebihi batas persetujuan Anda.',
        403,
      );
      const [partner] = await tx
        .select()
        .from(companySuppliers)
        .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
        .where(
          and(
            eq(companySuppliers.companyId, contract.companyId),
            eq(companySuppliers.supplierId, request.supplierId),
            eq(companySuppliers.partnershipStatus, 'active'),
            eq(suppliers.status, 'active'),
          ),
        )
        .for('share');
      requireRule(partner, 'Kemitraan kios sudah tidak aktif.');
      const [order] = await tx
        .insert(orders)
        .values({ requestId: id })
        .returning();
      await moveResources(tx, request, order.id, scope.userId, 'RESERVE');
    }
    await tx.insert(approvals).values({
      requestId: id,
      version,
      decision,
      reviewerId: scope.userId,
      reason,
    });
    await tx
      .update(procurement)
      .set({ status: decision })
      .where(eq(procurement.id, id));
    await tx.insert(audit).values({
      companyId: contract.companyId,
      actorId: scope.userId,
      action: 'procurement.' + decision.toLowerCase(),
      targetId: id,
    });
    const baseContext = {
      companyId: contract.companyId,
      id: contract.id,
      farmerId: contract.farmerId,
      supplierId: request.supplierId,
    };
    const event =
      decision === 'APPROVED'
        ? 'procurement.approved'
        : decision === 'REJECTED'
          ? 'procurement.rejected'
          : 'procurement.revision';
    await notify(tx, event, {
      ...baseContext,
      detail: describeProcurement(
        request.items,
        request.total,
        contract.number,
        reason,
      ),
    });
    if (decision === 'APPROVED') {
      await notify(tx, 'order.created', {
        ...baseContext,
        detail: describeProcurement(
          request.items,
          request.total,
          contract.number,
        ),
      });
    }
    decisionCompanyId = contract.companyId;
    return { id, status: decision };
  });
  if (isRootDb && decisionCompanyId) {
    try {
      await handleApprovalDecision({
        companyId: decisionCompanyId,
        procurementRequestId: id,
        expectedVersion: version,
        decision,
        reviewerId: scope.userId,
        reason,
      });
    } catch (error) {
      console.error(
        'Agent approval sync error',
        error instanceof Error ? error.message : 'unknown',
      );
    }
  }
  return result;
}

const orderTransitions = {
  confirm: ['CREATED', 'CONFIRMED'],
  prepare: ['CONFIRMED', 'PREPARING'],
  ready: ['PREPARING', 'READY'],
  handover: ['READY', 'HANDED_OVER'],
  'confirm-receipt': ['HANDED_OVER', 'RECEIVED'],
  reject: ['CREATED', 'REJECTED'],
} as const;

export async function changeOrder(
  scope: TradeScope,
  id: string,
  action: string,
  input: unknown,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const operation = z
    .enum([
      'confirm',
      'prepare',
      'ready',
      'handover',
      'confirm-receipt',
      'reject',
      'cancel',
    ])
    .parse(action);
  return connection.transaction(async (tx) => {
    const [row] = await tx
      .select({ order: orders, request: procurement, contract: contracts })
      .from(orders)
      .innerJoin(procurement, eq(procurement.id, orders.requestId))
      .innerJoin(contracts, eq(contracts.id, procurement.contractId))
      .where(eq(orders.id, id))
      .for('update', { of: [orders, contracts] });
    requireRule(row, 'Pesanan tidak ditemukan.', 404);
    const { order, request, contract } = row;

    if (operation === 'cancel' || operation === 'confirm-receipt') {
      const role = operation === 'cancel' ? 'admin' : 'farmer';
      requireRule(
        scope.role === role &&
          (await records(scope, { id: contract.id }, tx)).length,
        'Pesanan tidak ditemukan.',
        404,
      );
    } else {
      requireRule(
        scope.role === 'supplier' && scope.supplierId === request.supplierId,
        'Pesanan tidak ditemukan.',
        404,
      );
    }

    let status: typeof order.status;
    const values: Partial<typeof orders.$inferInsert> = {};
    if (operation === 'cancel') {
      requireRule(
        ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(order.status),
        'Pesanan tidak dapat dibatalkan.',
      );
      status = 'CANCELLED';
    } else {
      const [from, to] = orderTransitions[operation];
      requireRule(order.status === from, 'Status pesanan sudah berubah.');
      status = to;
    }
    if (operation === 'confirm') {
      values.voucher = crypto.randomUUID();
      values.voucherExpiresAt = new Date(Date.now() + 7 * 86400000);
    }
    if (operation === 'handover') {
      const code = z.object({ voucher: uuid }).parse(input).voucher;
      requireRule(
        order.voucher === code &&
          order.voucherExpiresAt &&
          order.voucherExpiresAt > new Date(),
        'Voucher salah atau sudah kedaluwarsa.',
      );
    }
    if (status === 'CANCELLED' || status === 'REJECTED') {
      await moveResources(tx, request, order.id, scope.userId, 'RELEASE');
    }
    if (status === 'RECEIVED') {
      await moveResources(tx, request, order.id, scope.userId, 'DISBURSE');
    }
    const [next] = await tx
      .update(orders)
      .set({ ...values, status })
      .where(eq(orders.id, order.id))
      .returning();
    await tx.insert(audit).values({
      companyId: contract.companyId,
      actorId: scope.userId,
      action: 'order.' + operation,
      targetId: order.id,
    });
    const context = {
      companyId: contract.companyId,
      id: contract.id,
      farmerId: contract.farmerId,
      supplierId: request.supplierId,
      detail: describeProcurement(
        request.items,
        request.total,
        contract.number,
      ),
    };
    if (operation === 'confirm') {
      await notify(tx, 'order.confirmed', context);
      await notify(tx, 'voucher.ready', context);
    }
    if (operation === 'handover') await notify(tx, 'order.handover', context);
    if (operation === 'confirm-receipt')
      await notify(tx, 'order.settled', context);
    return scope.role === 'farmer' ? next : { ...next, voucher: null };
  });
}

export async function procurementOptions(scope: Scope, contractId: string) {
  if (scope.role !== 'officer' || !scope.companyId)
    return { stock: [], verified: [] };
  const [contract] = await records(scope, { id: contractId });
  if (contract?.status !== 'ACTIVE') return { stock: [], verified: [] };
  const [stock, verified] = await Promise.all([
    db()
      .select({
        id: productStock.id,
        name: productStock.name,
        unit: productStock.unit,
        price: productStock.unitPrice,
        supplierId: suppliers.id,
        supplier: suppliers.name,
      })
      .from(companySuppliers)
      .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
      .innerJoin(productStock, eq(productStock.supplierId, suppliers.id))
      .where(
        and(
          eq(companySuppliers.companyId, contract.companyId),
          eq(companySuppliers.partnershipStatus, 'active'),
          eq(suppliers.status, 'active'),
          sql`${productStock.available} > 0`,
        ),
      )
      .orderBy(suppliers.name, productStock.name),
    db()
      .select({
        id: farmReports.id,
        stage: farmReports.stage,
        date: farmReports.createdAt,
      })
      .from(farmReports)
      .where(
        and(
          eq(farmReports.contractId, contractId),
          eq(farmReports.status, 'VERIFIED'),
        ),
      )
      .orderBy(desc(farmReports.createdAt)),
  ]);
  return { stock, verified };
}
