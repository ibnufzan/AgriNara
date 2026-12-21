import 'server-only';

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, stepCountIs } from 'ai';
import { buildAgentContext } from './context-builder';
import {
  AgentGuardrailError,
  sanitizeForLog,
} from './guardrails';
import {
  PROCUREMENT_SYSTEM_PROMPT,
  buildProcurementUserPrompt,
} from './prompts/procurement';
import {
  createOrGetAgentRun,
  transitionAgentState,
  type AgentRunRecord,
  type AgentTriggerType,
} from './state-manager';
import {
  createPlanningToolSet,
  type CreatedDraftMetadata,
} from './tool-registry';

const MAX_AGENT_STEPS = 8;

function resolveGoogleModel(modelName: string) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AgentGuardrailError(
      'GEMINI_API_KEY belum dikonfigurasi pada environment.',
      'API_KEY_MISSING',
      500,
    );
  }
  const google = createGoogleGenerativeAI({ apiKey });
  return google(modelName);
}

export async function runProcurementAgent(input: {
  companyId: string;
  contractId: string;
  reportId?: string | null;
  triggeredBy?: string | null;
  triggerType: AgentTriggerType;
  triggerKey: string;
  revisionNote?: string | null;
  modelName?: string;
}): Promise<{ run: AgentRunRecord; created: boolean }> {
  const { run: initialRun, created } = await createOrGetAgentRun({
    companyId: input.companyId,
    contractId: input.contractId,
    reportId: input.reportId ?? null,
    triggeredBy: input.triggeredBy ?? null,
    triggerType: input.triggerType,
    triggerKey: input.triggerKey,
    modelName: input.modelName,
  });

  if (
    !created &&
    initialRun.status !== 'QUEUED' &&
    initialRun.status !== 'REVISION_REQUIRED'
  ) {
    return { run: initialRun, created: false };
  }

  let currentRun = initialRun;

  try {
    currentRun = await transitionAgentState({
      runId: currentRun.id,
      companyId: input.companyId,
      to: 'ANALYZING',
    });

    const context = await buildAgentContext({
      companyId: input.companyId,
      contractId: input.contractId,
      reportId: input.reportId ?? null,
    });

    currentRun = await transitionAgentState({
      runId: currentRun.id,
      companyId: input.companyId,
      to: 'PLANNING',
      contextSnapshot: context as unknown as Record<string, unknown>,
    });

    let createdDraft: CreatedDraftMetadata | null = null;
    const tools = createPlanningToolSet(
      {
        runId: currentRun.id,
        companyId: input.companyId,
        contractId: input.contractId,
        reportId: input.reportId ?? null,
        triggeredBy: input.triggeredBy ?? null,
        phase: 'planning',
      },
      (draft) => {
        createdDraft = draft;
      },
    );

    const model = resolveGoogleModel(currentRun.modelName);
    const generation = await generateText({
      model,
      system: PROCUREMENT_SYSTEM_PROMPT,
      prompt: buildProcurementUserPrompt(context, {
        revisionNote: input.revisionNote,
      }),
      tools,
      stopWhen: stepCountIs(MAX_AGENT_STEPS),
    });

    const summary =
      generation.text.trim() ||
      (createdDraft
        ? 'Draft pengadaan berhasil dibuat dan menunggu persetujuan petugas.'
        : 'Analisis selesai tanpa membuat draft pengadaan baru.');

    if (createdDraft) {
      const draft = createdDraft as CreatedDraftMetadata;
      const finishedRun = await transitionAgentState({
        runId: currentRun.id,
        companyId: input.companyId,
        to: 'WAITING_APPROVAL',
        resultSummary: summary,
        stateDataPatch: {
          procurementRequestId: draft.procurementRequestId,
          version: draft.version,
          draftHash: draft.draftHash,
          total: draft.total,
          alternatives: draft.alternatives,
          riskFactors: draft.riskFactors,
          steps: generation.steps.length,
          usage: sanitizeForLog(generation.usage),
        },
      });
      return { run: finishedRun, created };
    }

    const finishedRun = await transitionAgentState({
      runId: currentRun.id,
      companyId: input.companyId,
      to: 'COMPLETED',
      resultSummary: summary,
      stateDataPatch: {
        draftCreated: false,
        steps: generation.steps.length,
        usage: sanitizeForLog(generation.usage),
      },
    });
    return { run: finishedRun, created };
  } catch (error) {
    const safeMessage =
      error instanceof Error
        ? error.message.slice(0, 500)
        : 'Terjadi kesalahan saat menjalankan orkestrasi agent.';
    try {
      const failedRun = await transitionAgentState({
        runId: currentRun.id,
        companyId: input.companyId,
        to: 'FAILED',
        errorMessage: safeMessage,
      });
      return { run: failedRun, created };
    } catch {
      return { run: currentRun, created };
    }
  }
}
