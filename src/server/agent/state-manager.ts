import 'server-only';

import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import {
  agentRuns,
  agentToolCalls,
  type agentRunStatus,
  type agentToolStatus,
  type agentTriggerType,
} from '@/db/schema/agents';
import type { Tx } from '@/server/repositories/contracts';
import {
  AgentGuardrailError,
  assertSameTenant,
  assertValidAgentContext,
  sanitizeForLog,
} from './guardrails';

export type AgentRunStatus = (typeof agentRunStatus.enumValues)[number];
export type AgentTriggerType = (typeof agentTriggerType.enumValues)[number];
export type AgentToolStatus = (typeof agentToolStatus.enumValues)[number];
export type AgentRunRecord = typeof agentRuns.$inferSelect;
export type AgentToolCallRecord = typeof agentToolCalls.$inferSelect;

type DbConnection = Tx | ReturnType<typeof db>;

const ALLOWED_TRANSITIONS: Record<AgentRunStatus, readonly AgentRunStatus[]> = {
  QUEUED: ['ANALYZING', 'CANCELLED', 'FAILED'],
  ANALYZING: [
    'PLANNING',
    'WAITING_VERIFICATION',
    'WAITING_APPROVAL',
    'COMPLETED',
    'FAILED',
    'CANCELLED',
  ],
  PLANNING: [
    'WAITING_APPROVAL',
    'REVISION_REQUIRED',
    'COMPLETED',
    'FAILED',
    'CANCELLED',
  ],
  WAITING_VERIFICATION: ['ANALYZING', 'CANCELLED', 'FAILED'],
  WAITING_APPROVAL: [
    'APPROVED',
    'REJECTED',
    'REVISION_REQUIRED',
    'CANCELLED',
    'FAILED',
  ],
  REVISION_REQUIRED: ['PLANNING', 'ANALYZING', 'CANCELLED', 'FAILED'],
  APPROVED: ['EXECUTING', 'FAILED', 'CANCELLED'],
  EXECUTING: ['WAITING_SUPPLIER', 'COMPLETED', 'FAILED'],
  WAITING_SUPPLIER: ['COMPLETED', 'FAILED', 'CANCELLED'],
  COMPLETED: [],
  REJECTED: [],
  FAILED: ['QUEUED'],
  CANCELLED: [],
};

const TERMINAL_STATUSES = new Set<AgentRunStatus>([
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
]);

export function canTransition(
  from: AgentRunStatus,
  to: AgentRunStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function resolveModelName(override?: string): string {
  const model = (override ?? process.env.GEMINI_MODEL ?? '').trim();
  if (!model) {
    throw new AgentGuardrailError(
      'GEMINI_MODEL belum dikonfigurasi pada environment.',
      'MODEL_NOT_CONFIGURED',
      500,
    );
  }
  return model;
}

export async function createOrGetAgentRun(
  input: {
    companyId: string;
    contractId: string;
    reportId?: string | null;
    triggeredBy?: string | null;
    triggerType: AgentTriggerType;
    triggerKey: string;
    modelName?: string;
    contextSnapshot?: Record<string, unknown> | null;
    stateData?: Record<string, unknown> | null;
  },
  connection: DbConnection = db(),
): Promise<{ run: AgentRunRecord; created: boolean }> {
  assertValidAgentContext(input);
  const triggerKey = input.triggerKey.trim();
  if (!triggerKey) {
    throw new AgentGuardrailError(
      'triggerKey wajib diisi untuk idempotency.',
      'INVALID_TRIGGER_KEY',
      400,
    );
  }
  const modelName = resolveModelName(input.modelName);
  const [inserted] = await connection
    .insert(agentRuns)
    .values({
      companyId: input.companyId,
      contractId: input.contractId,
      reportId: input.reportId ?? null,
      triggeredBy: input.triggeredBy ?? null,
      triggerType: input.triggerType,
      triggerKey,
      modelName,
      status: 'QUEUED',
      contextSnapshot: input.contextSnapshot
        ? sanitizeForLog(input.contextSnapshot)
        : null,
      stateData: input.stateData ? sanitizeForLog(input.stateData) : null,
    })
    .onConflictDoNothing({ target: agentRuns.triggerKey })
    .returning();

  if (inserted) {
    return { run: inserted, created: true };
  }

  const [existing] = await connection
    .select()
    .from(agentRuns)
    .where(eq(agentRuns.triggerKey, triggerKey))
    .limit(1);

  if (!existing) {
    throw new AgentGuardrailError(
      'Gagal membuat atau mengambil agent run.',
      'AGENT_RUN_CONFLICT',
      409,
    );
  }
  assertSameTenant(input.companyId, existing.companyId);
  return { run: existing, created: false };
}

export async function getAgentRun(
  runId: string,
  companyId?: string,
  connection: DbConnection = db(),
): Promise<AgentRunRecord | null> {
  const [run] = await connection
    .select()
    .from(agentRuns)
    .where(
      companyId
        ? and(eq(agentRuns.id, runId), eq(agentRuns.companyId, companyId))
        : eq(agentRuns.id, runId),
    )
    .limit(1);
  return run ?? null;
}

export async function listAgentRuns(
  filter: {
    companyId: string;
    contractId?: string;
    status?: AgentRunStatus;
    limit?: number;
  },
  connection: DbConnection = db(),
): Promise<AgentRunRecord[]> {
  const limit = Math.min(Math.max(filter.limit ?? 25, 1), 100);
  return connection
    .select()
    .from(agentRuns)
    .where(
      and(
        eq(agentRuns.companyId, filter.companyId),
        filter.contractId
          ? eq(agentRuns.contractId, filter.contractId)
          : undefined,
        filter.status ? eq(agentRuns.status, filter.status) : undefined,
      ),
    )
    .orderBy(desc(agentRuns.createdAt))
    .limit(limit);
}

export async function transitionAgentState(
  input: {
    runId: string;
    companyId: string;
    to: AgentRunStatus;
    contextSnapshot?: Record<string, unknown>;
    stateDataPatch?: Record<string, unknown>;
    resultSummary?: string;
    errorMessage?: string | null;
  },
  connection: DbConnection = db(),
): Promise<AgentRunRecord> {
  return connection.transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(agentRuns)
      .where(
        and(
          eq(agentRuns.id, input.runId),
          eq(agentRuns.companyId, input.companyId),
        ),
      )
      .for('update');

    if (!current) {
      throw new AgentGuardrailError(
        'Agent run tidak ditemukan.',
        'AGENT_RUN_NOT_FOUND',
        404,
      );
    }

    if (!canTransition(current.status, input.to)) {
      throw new AgentGuardrailError(
        `Transisi status tidak valid: ${current.status} -> ${input.to}.`,
        'INVALID_STATE_TRANSITION',
        409,
      );
    }

    const now = new Date();
    const existingState =
      current.stateData && typeof current.stateData === 'object'
        ? (current.stateData as Record<string, unknown>)
        : {};
    const nextStateData = input.stateDataPatch
      ? {
          ...existingState,
          ...(sanitizeForLog(input.stateDataPatch) as Record<string, unknown>),
        }
      : current.stateData;

    const [updated] = await tx
      .update(agentRuns)
      .set({
        status: input.to,
        contextSnapshot: input.contextSnapshot
          ? sanitizeForLog(input.contextSnapshot)
          : current.contextSnapshot,
        stateData: nextStateData,
        resultSummary: input.resultSummary ?? current.resultSummary,
        errorMessage:
          input.errorMessage !== undefined
            ? input.errorMessage
            : input.to === 'QUEUED'
              ? null
              : current.errorMessage,
        retryCount:
          current.status === 'FAILED' && input.to === 'QUEUED'
            ? current.retryCount + 1
            : current.retryCount,
        startedAt:
          input.to === 'ANALYZING' && !current.startedAt
            ? now
            : current.startedAt,
        completedAt: TERMINAL_STATUSES.has(input.to)
          ? now
          : current.completedAt,
      })
      .where(eq(agentRuns.id, current.id))
      .returning();

    return updated;
  });
}

export async function recordToolCall(
  input: {
    agentRunId: string;
    toolName: string;
    inputData: unknown;
    outputData?: unknown;
    status: AgentToolStatus;
    durationMs?: number;
    errorMessage?: string | null;
  },
  connection: DbConnection = db(),
): Promise<AgentToolCallRecord> {
  const [row] = await connection
    .insert(agentToolCalls)
    .values({
      agentRunId: input.agentRunId,
      toolName: input.toolName,
      inputData: sanitizeForLog(input.inputData) ?? {},
      outputData:
        input.outputData !== undefined
          ? sanitizeForLog(input.outputData)
          : null,
      status: input.status,
      durationMs: input.durationMs ?? null,
      errorMessage: input.errorMessage ?? null,
    })
    .returning();

  return row;
}

export async function listToolCalls(
  agentRunId: string,
  companyId: string,
  connection: DbConnection = db(),
): Promise<AgentToolCallRecord[]> {
  const run = await getAgentRun(agentRunId, companyId, connection);
  if (!run) {
    throw new AgentGuardrailError(
      'Agent run tidak ditemukan.',
      'AGENT_RUN_NOT_FOUND',
      404,
    );
  }
  return connection
    .select()
    .from(agentToolCalls)
    .where(eq(agentToolCalls.agentRunId, agentRunId))
    .orderBy(agentToolCalls.createdAt);
}
