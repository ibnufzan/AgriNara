import 'server-only';

import { and, eq, ilike, sql } from 'drizzle-orm';
import { db } from '@/db';
import { accounts, contracts, farms } from '@/db/schema/contracts';
import { companySuppliers, suppliers } from '@/db/schema/identity';
import { productStock } from '@/db/schema/operations';
import {
  AgentGuardrailError,
  calculateHaversineKm,
  calculateTotalCost,
} from '../guardrails';
import { executeWithAudit, type AgentToolContext } from './types';

async function loadFarmCoordinates(ctx: AgentToolContext) {
  const [row] = await db()
    .select({
      latitude: farms.latitude,
      longitude: farms.longitude,
      farmName: farms.name,
    })
    .from(contracts)
    .innerJoin(farms, eq(farms.id, contracts.farmId))
    .where(
      and(
        eq(contracts.id, ctx.contractId),
        eq(contracts.companyId, ctx.companyId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AgentGuardrailError(
      'Lokasi lahan kontrak tidak ditemukan.',
      'FARM_NOT_FOUND',
      404,
    );
  }
  return {
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    farmName: row.farmName,
  };
}

export function searchPartnerKiosks(ctx: AgentToolContext) {
  return executeWithAudit(ctx, 'search_suppliers', {}, async () => {
    const farm = await loadFarmCoordinates(ctx);
    const rows = await db()
      .select({
        id: suppliers.id,
        name: suppliers.name,
        address: suppliers.address,
        latitude: suppliers.latitude,
        longitude: suppliers.longitude,
      })
      .from(companySuppliers)
      .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
      .where(
        and(
          eq(companySuppliers.companyId, ctx.companyId),
          eq(companySuppliers.partnershipStatus, 'active'),
          eq(suppliers.status, 'active'),
        ),
      )
      .orderBy(suppliers.name);

    return {
      farmName: farm.farmName,
      suppliers: rows.map((row) => {
        const distance = calculateHaversineKm(farm, {
          latitude: Number(row.latitude),
          longitude: Number(row.longitude),
        });
        return {
          id: row.id,
          name: row.name,
          address: row.address,
          distanceKm: distance.distanceKm,
          distanceNote: distance.note,
        };
      }),
    };
  });
}

export function checkInventory(
  ctx: AgentToolContext,
  input: { supplierId?: string; query?: string } = {},
) {
  return executeWithAudit(ctx, 'check_inventory', input, async () => {
    const term = input.query?.trim();
    const rows = await db()
      .select({
        productId: productStock.id,
        name: productStock.name,
        unit: productStock.unit,
        unitPrice: productStock.unitPrice,
        available: productStock.available,
        supplierId: suppliers.id,
        supplierName: suppliers.name,
      })
      .from(companySuppliers)
      .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
      .innerJoin(productStock, eq(productStock.supplierId, suppliers.id))
      .where(
        and(
          eq(companySuppliers.companyId, ctx.companyId),
          eq(companySuppliers.partnershipStatus, 'active'),
          eq(suppliers.status, 'active'),
          sql`${productStock.available} > 0`,
          input.supplierId ? eq(suppliers.id, input.supplierId) : undefined,
          term ? ilike(productStock.name, `%${term}%`) : undefined,
        ),
      )
      .orderBy(suppliers.name, productStock.name)
      .limit(100);

    return {
      products: rows.map((row) => ({
        productId: row.productId,
        name: row.name,
        unit: row.unit,
        unitPrice: String(row.unitPrice),
        available: Number(row.available),
        supplierId: row.supplierId,
        supplierName: row.supplierName,
      })),
    };
  });
}

export function compareSupplierOffers(
  ctx: AgentToolContext,
  input: {
    requests: Array<{
      productId?: string;
      productNameQuery?: string;
      quantity: number;
    }>;
  },
) {
  return executeWithAudit(ctx, 'compare_supplier_offers', input, async () => {
    if (!input.requests.length) {
      throw new AgentGuardrailError(
        'Minimal satu item kebutuhan harus disertakan untuk perbandingan.',
        'EMPTY_COMPARISON',
        400,
      );
    }

    const [farm, [escrow], partnerRows] = await Promise.all([
      loadFarmCoordinates(ctx),
      db()
        .select()
        .from(accounts)
        .where(eq(accounts.contractId, ctx.contractId))
        .limit(1),
      db()
        .select({
          id: suppliers.id,
          name: suppliers.name,
          address: suppliers.address,
          latitude: suppliers.latitude,
          longitude: suppliers.longitude,
        })
        .from(companySuppliers)
        .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
        .where(
          and(
            eq(companySuppliers.companyId, ctx.companyId),
            eq(companySuppliers.partnershipStatus, 'active'),
            eq(suppliers.status, 'active'),
          ),
        ),
    ]);

    const availableBudget = escrow && !escrow.closedAt ? escrow.available : 0n;
    const stockRows = await db()
      .select({
        id: productStock.id,
        supplierId: productStock.supplierId,
        name: productStock.name,
        unit: productStock.unit,
        unitPrice: productStock.unitPrice,
        available: productStock.available,
      })
      .from(companySuppliers)
      .innerJoin(productStock, eq(productStock.supplierId, companySuppliers.supplierId))
      .where(
        and(
          eq(companySuppliers.companyId, ctx.companyId),
          eq(companySuppliers.partnershipStatus, 'active'),
          sql`${productStock.available} > 0`,
        ),
      );

    type Candidate = {
      supplierId: string;
      supplierName: string;
      address: string;
      distanceKm: number;
      distanceNote: string;
      totalCost: bigint;
      minStockRatio: number;
      items: Array<{
        productId: string;
        name: string;
        unit: string;
        quantity: number;
        unitPrice: string;
        subtotal: string;
        availableStock: number;
      }>;
    };

    const candidates: Candidate[] = [];

    for (const partner of partnerRows) {
      const catalog = stockRows.filter((s) => s.supplierId === partner.id);
      const matchedItems: Candidate['items'] = [];
      const costLines: Array<{ unitPrice: bigint; quantity: number }> = [];
      let minStockRatio = Infinity;
      let complete = true;

      for (const req of input.requests) {
        const match = catalog.find((item) => {
          if (req.productId) return item.id === req.productId;
          if (req.productNameQuery) {
            return item.name
              .toLowerCase()
              .includes(req.productNameQuery.toLowerCase());
          }
          return false;
        });

        if (!match || Number(match.available) < req.quantity) {
          complete = false;
          break;
        }
        const subtotal = match.unitPrice * BigInt(req.quantity);
        costLines.push({ unitPrice: match.unitPrice, quantity: req.quantity });
        minStockRatio = Math.min(
          minStockRatio,
          Number(match.available) / req.quantity,
        );
        matchedItems.push({
          productId: match.id,
          name: match.name,
          unit: match.unit,
          quantity: req.quantity,
          unitPrice: String(match.unitPrice),
          subtotal: String(subtotal),
          availableStock: Number(match.available),
        });
      }

      if (!complete) continue;
      const totalCost = calculateTotalCost(costLines);
      if (totalCost > availableBudget) continue;

      const distance = calculateHaversineKm(farm, {
        latitude: Number(partner.latitude),
        longitude: Number(partner.longitude),
      });

      candidates.push({
        supplierId: partner.id,
        supplierName: partner.name,
        address: partner.address,
        distanceKm: distance.distanceKm,
        distanceNote: distance.note,
        totalCost,
        minStockRatio,
        items: matchedItems,
      });
    }

    if (!candidates.length) {
      return {
        availableBudget: String(availableBudget),
        candidates: [],
        note: 'Tidak ada kios mitra aktif yang memenuhi stok dan batas anggaran tersedia.',
      };
    }

    const minCost = Math.min(...candidates.map((c) => Number(c.totalCost)));
    const minDist = Math.min(...candidates.map((c) => c.distanceKm));
    const maxRatio = Math.max(...candidates.map((c) => c.minStockRatio));

    const scored = candidates
      .map((c) => {
        const priceScore = minCost > 0 ? minCost / Number(c.totalCost) : 1;
        const distScore = c.distanceKm > 0 ? minDist / c.distanceKm : 1;
        const stockScore = maxRatio > 0 ? c.minStockRatio / maxRatio : 1;
        const fulfillmentNeutral = 0.5;
        const score =
          Math.round(
            (priceScore * 0.4 +
              distScore * 0.25 +
              stockScore * 0.25 +
              fulfillmentNeutral * 0.1) *
              1000,
          ) / 1000;
        return {
          supplierId: c.supplierId,
          supplierName: c.supplierName,
          address: c.address,
          distanceKm: c.distanceKm,
          distanceNote: c.distanceNote,
          totalCost: String(c.totalCost),
          score,
          items: c.items,
        };
      })
      .sort((a, b) => b.score - a.score);

    return {
      availableBudget: String(availableBudget),
      scoringWeights: {
        price: 0.4,
        distance: 0.25,
        stockSufficiency: 0.25,
        fulfillmentBaseline: 0.1,
      },
      candidates: scored,
    };
  });
}
