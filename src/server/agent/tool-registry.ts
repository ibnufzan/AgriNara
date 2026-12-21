import 'server-only';

import { tool } from 'ai';
import { z } from 'zod';
import {
  createProcurementDraft,
  type CreateProcurementDraftInput,
} from './tools/draft-tools';
import {
  getContractDetails,
  getCropPlan,
  getEscrowBalance,
  getFarmProgress,
  getProcurementHistory,
  getProcurementPolicy,
  getWeatherForecast,
} from './tools/read-tools';
import {
  checkInventory,
  compareSupplierOffers,
  searchPartnerKiosks,
} from './tools/supplier-tools';
import type { AgentToolContext } from './tools/types';

export type CreatedDraftMetadata = {
  procurementRequestId: string;
  version: string;
  status: string;
  total: string;
  draftHash: string;
  items: unknown;
  alternatives: unknown;
  riskFactors: unknown;
};

export function createPlanningToolSet(
  ctx: AgentToolContext,
  onDraftCreated?: (draft: CreatedDraftMetadata) => void,
) {
  const planningCtx: AgentToolContext = { ...ctx, phase: 'planning' };

  return {
    get_contract_details: tool({
      description:
        'Mengambil detail kontrak aktif, komoditas, anggaran, dan koordinat lahan.',
      inputSchema: z.object({}),
      execute: async () => getContractDetails(planningCtx),
    }),

    get_farm_progress: tool({
      description:
        'Mengambil laporan perkembangan budidaya terbaru beserta hasil verifikasi.',
      inputSchema: z.object({
        reportId: z.uuid().optional(),
      }),
      execute: async (input) => getFarmProgress(planningCtx, input),
    }),

    get_crop_plan: tool({
      description:
        'Mengambil rencana budidaya tervalidasi sebagai acuan aktivitas.',
      inputSchema: z.object({}),
      execute: async () => getCropPlan(planningCtx),
    }),

    get_weather_forecast: tool({
      description:
        'Mengambil prakiraan cuaca aktual berbasis koordinat lahan (Open-Meteo).',
      inputSchema: z.object({}),
      execute: async () => getWeatherForecast(planningCtx),
    }),

    get_escrow_balance: tool({
      description:
        'Memeriksa saldo escrow virtual kontrak (total, tersedia, dicadangkan, tersalurkan).',
      inputSchema: z.object({}),
      execute: async () => getEscrowBalance(planningCtx),
    }),

    get_procurement_history: tool({
      description:
        'Mengambil riwayat pengadaan kontrak untuk mencegah pengadaan berulang.',
      inputSchema: z.object({}),
      execute: async () => getProcurementHistory(planningCtx),
    }),

    get_procurement_policy: tool({
      description: 'Mengambil kebijakan pengadaan milik perusahaan.',
      inputSchema: z.object({}),
      execute: async () => getProcurementPolicy(planningCtx),
    }),

    search_suppliers: tool({
      description:
        'Mencari kios mitra aktif perusahaan beserta estimasi jarak garis lurus Haversine.',
      inputSchema: z.object({}),
      execute: async () => searchPartnerKiosks(planningCtx),
    }),

    check_inventory: tool({
      description:
        'Memeriksa katalog produk, harga satuan, dan stok tersedia dari kios mitra aktif.',
      inputSchema: z.object({
        supplierId: z.uuid().optional(),
        query: z.string().trim().max(120).optional(),
      }),
      execute: async (input) => checkInventory(planningCtx, input),
    }),

    compare_supplier_offers: tool({
      description:
        'Membandingkan kios mitra secara deterministik berdasarkan harga (40%), jarak (25%), stok (25%), dan baseline (10%).',
      inputSchema: z.object({
        requests: z
          .array(
            z.object({
              productId: z.uuid().optional(),
              productNameQuery: z.string().trim().max(120).optional(),
              quantity: z.number().int().positive().max(1000000),
            }),
          )
          .min(1)
          .max(20),
      }),
      execute: async (input) => compareSupplierOffers(planningCtx, input),
    }),

    create_procurement_draft: tool({
      description:
        'Menyimpan draft pengadaan berstatus PENDING_APPROVAL untuk ditinjau petugas lapangan. Tidak mereservasi saldo.',
      inputSchema: z.object({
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
      }),
      execute: async (input: CreateProcurementDraftInput) => {
        const result = await createProcurementDraft(planningCtx, input);
        if (result.success && result.data && onDraftCreated) {
          onDraftCreated(result.data);
        }
        return result;
      },
    }),
  };
}
