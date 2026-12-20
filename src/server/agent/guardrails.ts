import 'server-only';

import { z } from 'zod';

export type AgentPhase = 'planning' | 'execution';

export const EXECUTION_ONLY_TOOLS = new Set([
  'reserve_escrow_balance',
  'create_purchase_order',
  'reserve_inventory',
  'generate_voucher',
]);

const SENSITIVE_KEY_PATTERN =
  /api[-_]?key|secret|token|password|authorization|cookie|voucher|code[-_]?hash|private[-_]?key/i;

const MAX_LOG_STRING_LENGTH = 2000;
const MAX_LOG_DEPTH = 6;

const uuidSchema = z.uuid();

export class AgentGuardrailError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code = 'GUARDRAIL_VIOLATION', status = 403) {
    super(message);
    this.name = 'AgentGuardrailError';
    this.code = code;
    this.status = status;
  }
}

export function isExecutionTool(toolName: string): boolean {
  return EXECUTION_ONLY_TOOLS.has(toolName);
}

export function assertToolAllowedInPhase(
  toolName: string,
  phase: AgentPhase,
): void {
  if (phase === 'planning' && isExecutionTool(toolName)) {
    throw new AgentGuardrailError(
      `Tool eksekusi "${toolName}" tidak diizinkan pada fase planning ` +
        'tanpa persetujuan manusia.',
      'EXECUTION_TOOL_BLOCKED',
      403,
    );
  }
}

export function assertSameTenant(
  expectedCompanyId: string,
  actualCompanyId: string,
): void {
  if (expectedCompanyId !== actualCompanyId) {
    throw new AgentGuardrailError(
      'Akses lintas perusahaan ditolak oleh guardrail.',
      'CROSS_TENANT_BLOCKED',
      403,
    );
  }
}

export function assertValidAgentContext(context: {
  companyId: string;
  contractId: string;
  triggeredBy?: string | null;
}): void {
  if (!uuidSchema.safeParse(context.companyId).success) {
    throw new AgentGuardrailError(
      'companyId pada konteks agent tidak valid.',
      'INVALID_CONTEXT',
      400,
    );
  }
  if (!uuidSchema.safeParse(context.contractId).success) {
    throw new AgentGuardrailError(
      'contractId pada konteks agent tidak valid.',
      'INVALID_CONTEXT',
      400,
    );
  }
  if (
    context.triggeredBy != null &&
    !uuidSchema.safeParse(context.triggeredBy).success
  ) {
    throw new AgentGuardrailError(
      'triggeredBy pada konteks agent tidak valid.',
      'INVALID_CONTEXT',
      400,
    );
  }
}

export function sanitizeUntrustedText(text: string, maxLength = 2000): string {
  const cleaned = text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength)}... [dipotong]`;
}

export function wrapUntrustedData(label: string, text: string): string {
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeText = sanitizeUntrustedText(text).replaceAll(
    '</untrusted_data>',
    '[/untrusted_data]',
  );
  return `<untrusted_data label="${safeLabel}">\n${safeText}\n</untrusted_data>`;
}

export function sanitizeForLog(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') {
    if (value.length <= MAX_LOG_STRING_LENGTH) return value;
    return `${value.slice(0, MAX_LOG_STRING_LENGTH)}... [truncated]`;
  }
  if (depth >= MAX_LOG_DEPTH) return '[max-depth]';
  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => sanitizeForLog(item, depth + 1));
  }
  if (typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        output[key] = '[REDACTED]';
      } else {
        output[key] = sanitizeForLog(entry, depth + 1);
      }
    }
    return output;
  }
  return String(value);
}

export function calculateLineSubtotal(
  unitPrice: bigint,
  quantity: number,
): bigint {
  if (unitPrice <= 0n) {
    throw new AgentGuardrailError(
      'Harga satuan harus lebih besar dari nol.',
      'INVALID_PRICE',
      422,
    );
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new AgentGuardrailError(
      'Kuantitas harus bilangan bulat positif.',
      'INVALID_QUANTITY',
      422,
    );
  }
  return unitPrice * BigInt(quantity);
}

export function calculateTotalCost(
  items: Array<{ unitPrice: bigint; quantity: number }>,
): bigint {
  if (!items.length) {
    throw new AgentGuardrailError(
      'Daftar item pengadaan tidak boleh kosong.',
      'EMPTY_ITEMS',
      422,
    );
  }
  return items.reduce(
    (sum, item) => sum + calculateLineSubtotal(item.unitPrice, item.quantity),
    0n,
  );
}

export function assertWithinBudget(total: bigint, available: bigint): void {
  if (total > available) {
    throw new AgentGuardrailError(
      'Estimasi biaya melebihi saldo escrow tersedia.',
      'BUDGET_EXCEEDED',
      422,
    );
  }
}

export function calculateHaversineKm(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
): { distanceKm: number; note: string } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const lat1 = toRad(from.latitude);
  const lat2 = toRad(to.latitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(earthRadiusKm * c * 100) / 100;
  return {
    distanceKm,
    note: 'Jarak garis lurus (Haversine), bukan jarak tempuh jalan.',
  };
}
