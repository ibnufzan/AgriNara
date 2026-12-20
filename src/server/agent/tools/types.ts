import 'server-only';

import {
  AgentGuardrailError,
  assertToolAllowedInPhase,
  type AgentPhase,
} from '../guardrails';
import { recordToolCall } from '../state-manager';

export type AgentToolContext = {
  runId: string;
  companyId: string;
  contractId: string;
  reportId?: string | null;
  triggeredBy?: string | null;
  phase: AgentPhase;
};

export type ToolResult<T> = {
  success: boolean;
  data?: T;
  errorCode?: string;
  errorMessage?: string;
  timestamp: string;
  correlationId: string;
};

export async function executeWithAudit<TInput, TOutput>(
  ctx: AgentToolContext,
  toolName: string,
  input: TInput,
  fn: () => Promise<TOutput>,
): Promise<ToolResult<TOutput>> {
  const correlationId = crypto.randomUUID();
  const started = Date.now();
  try {
    assertToolAllowedInPhase(toolName, ctx.phase);
    const data = await fn();
    const durationMs = Date.now() - started;
    const result: ToolResult<TOutput> = {
      success: true,
      data,
      timestamp: new Date().toISOString(),
      correlationId,
    };
    await recordToolCall({
      agentRunId: ctx.runId,
      toolName,
      inputData: input,
      outputData: result,
      status: 'SUCCESS',
      durationMs,
    });
    return result;
  } catch (error) {
    const durationMs = Date.now() - started;
    const errorCode =
      error instanceof AgentGuardrailError ? error.code : 'TOOL_EXECUTION_ERROR';
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan saat menjalankan tool.';
    const result: ToolResult<TOutput> = {
      success: false,
      errorCode,
      errorMessage,
      timestamp: new Date().toISOString(),
      correlationId,
    };
    await recordToolCall({
      agentRunId: ctx.runId,
      toolName,
      inputData: input,
      outputData: result,
      status: 'FAILED',
      durationMs,
      errorMessage,
    });
    return result;
  }
}
