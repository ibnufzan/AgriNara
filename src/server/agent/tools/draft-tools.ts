import 'server-only';

import { createHash } from 'crypto';
import { and, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accounts, contracts } from '@/db/schema/contracts';
import {
  companyMembers,
  companySuppliers,
  suppliers,
  users,
} from '@/db/schema/identity';
import {
  audit,
  farmReports,
  procurement,
  productStock,
} from '@/db/schema/operations';
import { notify } from '@/server/services/notifications';
import {
  AgentGuardrailError,
  assertWithinBudget,
  calculateTotalCost,
} from '../guardrails';
import { executeWithAudit, type AgentToolContext } from './types';

const draftInputSchema = z.object({
  reportId: z.uuid(),
  supplierId: z.uuid(),
  rationale: z.string().trim().min(10).max(3000),
  items: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.number().int().positive().max(1000000),
      }),
    )
    .min(1)
    .max(30),
  alternatives: z.array(z.record(z.string(), z.unknown())).optional(),
  riskFactors: z.array(z.string().trim().min(1).max(300)).optional(),
});

export type CreateProcurementDraftInput = z.infer<typeof draftInputSchema>;

export function createProcurementDraft(
  ctx: AgentToolContext,
  rawInput: CreateProcurementDraftInput,
) {
  return executeWithAudit(ctx, 'create_procurement_draft', rawInput, async () => {
    const input = draftInputSchema.parse(rawInput);
    const uniqueIds = new Set(input.items.map((item) => item.productId));
    if (uniqueIds.size !== input.items.length) {
      throw new AgentGuardrailError(
        'Produk hanya boleh dicantumkan satu kali dalam satu draft.',
        'DUPLICATE_PRODUCT',
        400,
      );
    }

    return db().transaction(async (tx) => {
      const [contract] = await tx
        .select()
        .from(contracts)
        .where(
          and(
            eq(contracts.id, ctx.contractId),
            eq(contracts.companyId, ctx.companyId),
          ),
        )
        .for('update');

      if (!contract || contract.status !== 'ACTIVE') {
        throw new AgentGuardrailError(
          'Kontrak aktif tidak ditemukan.',
          'CONTRACT_NOT_ACTIVE',
          404,
        );
      }

      const [verifiedReport] = await tx
        .select()
        .from(farmReports)
        .where(
          and(
            eq(farmReports.id, input.reportId),
            eq(farmReports.contractId, contract.id),
            eq(farmReports.status, 'VERIFIED'),
          ),
        );

      if (!verifiedReport) {
        throw new AgentGuardrailError(
          'Draft pengadaan wajib memakai laporan kebun yang sudah VERIFIED.',
          'REPORT_NOT_VERIFIED',
          422,
        );
      }

      const [partnership] = await tx
        .select({ supplierId: suppliers.id })
        .from(companySuppliers)
        .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
        .where(
          and(
            eq(companySuppliers.companyId, contract.companyId),
            eq(companySuppliers.supplierId, input.supplierId),
            eq(companySuppliers.partnershipStatus, 'active'),
            eq(suppliers.status, 'active'),
          ),
        );

      if (!partnership) {
        throw new AgentGuardrailError(
          'Kios bukan mitra aktif perusahaan.',
          'SUPPLIER_NOT_ACTIVE',
          422,
        );
      }

      const [escrow] = await tx
        .select()
        .from(accounts)
        .where(eq(accounts.contractId, contract.id))
        .for('share');

      if (!escrow || escrow.closedAt) {
        throw new AgentGuardrailError(
          'Rekening escrow virtual kontrak tidak aktif.',
          'ESCROW_INACTIVE',
          422,
        );
      }

      const stockRows = await tx
        .select()
        .from(productStock)
        .where(
          and(
            eq(productStock.supplierId, input.supplierId),
            inArray(
              productStock.id,
              input.items.map((item) => item.productId),
            ),
          ),
        );

      const resolvedItems = input.items.map((item) => {
        const product = stockRows.find((row) => row.id === item.productId);
        if (!product) {
          throw new AgentGuardrailError(
            'Produk kios tidak ditemukan.',
            'PRODUCT_NOT_FOUND',
            404,
          );
        }
        if (Number(product.available) < item.quantity) {
          throw new AgentGuardrailError(
            `Stok "${product.name}" tidak mencukupi.`,
            'INSUFFICIENT_STOCK',
            422,
          );
        }
        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.unitPrice,
          name: product.name,
          unit: product.unit,
        };
      });

      const total = calculateTotalCost(
        resolvedItems.map((item) => ({
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        })),
      );
      assertWithinBudget(total, escrow.available);

      let submitterId = ctx.triggeredBy ?? null;
      if (!submitterId) {
        const [fallbackMember] = await tx
          .select({ userId: companyMembers.userId })
          .from(companyMembers)
          .innerJoin(users, eq(users.id, companyMembers.userId))
          .where(
            and(
              eq(companyMembers.companyId, contract.companyId),
              eq(companyMembers.status, 'active'),
              eq(users.status, 'active'),
            ),
          )
          .limit(1);
        submitterId = fallbackMember?.userId ?? null;
      }

      if (!submitterId) {
        throw new AgentGuardrailError(
          'Tidak ada aktor aktif perusahaan untuk mencatat pengajuan.',
          'ACTOR_NOT_FOUND',
          422,
        );
      }

      const persistedItems = resolvedItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: String(item.unitPrice),
        name: item.name,
        unit: item.unit,
      }));

      const draftHash = createHash('sha256')
        .update(
          JSON.stringify({
            contractId: contract.id,
            reportId: verifiedReport.id,
            supplierId: input.supplierId,
            items: persistedItems,
            total: String(total),
          }),
        )
        .digest('hex');

      const [draft] = await tx
        .insert(procurement)
        .values({
          contractId: contract.id,
          reportId: verifiedReport.id,
          supplierId: input.supplierId,
          items: persistedItems,
          total,
          rationale: input.rationale,
          submittedBy: submitterId,
        })
        .returning();

      await tx.insert(audit).values({
        companyId: contract.companyId,
        actorId: submitterId,
        action: 'agent.procurement_draft_created',
        targetId: draft.id,
      });

      await notify(tx, 'procurement.pending', {
        companyId: contract.companyId,
        id: contract.id,
        farmerId: contract.farmerId,
      });

      return {
        procurementRequestId: draft.id,
        version: draft.version,
        status: draft.status,
        total: String(draft.total),
        draftHash,
        items: persistedItems,
        alternatives: input.alternatives ?? [],
        riskFactors: input.riskFactors ?? [],
      };
    });
  });
}
