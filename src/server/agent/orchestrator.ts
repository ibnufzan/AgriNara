import 'server-only';

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, stepCountIs, type ImagePart } from 'ai';
import {
  maxPhotoBytes,
  privatePhotoStorage,
} from '@/server/services/report-attachments';
import { buildAgentContext, type AgentContext } from './context-builder';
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
const MAX_SUMMARY_LENGTH = 450;
const MAX_VISION_PHOTOS = 3;

async function loadReportImages(
  attachments: NonNullable<AgentContext['report']>['attachments'],
): Promise<ImagePart[]> {
  if (!attachments.length) return [];
  let storage: ReturnType<typeof privatePhotoStorage>;
  try {
    storage = privatePhotoStorage();
  } catch {
    return [];
  }

  const loaded = await Promise.all(
    attachments.slice(0, MAX_VISION_PHOTOS).map(async (item) => {
      try {
        const signedUrl = await storage.readUrl(item.storagePath);
        const response = await fetch(signedUrl, {
          signal: AbortSignal.timeout(6000),
        });
        if (!response.ok) return null;
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength === 0 || buffer.byteLength > maxPhotoBytes) {
          return null;
        }
        return {
          type: 'image' as const,
          image: new Uint8Array(buffer),
          mediaType: item.fileType,
        };
      } catch {
        return null;
      }
    }),
  );

  return loaded.filter((part): part is NonNullable<typeof part> => part !== null);
}

function stripMarkdownLine(line: string): string {
  return line
    .replace(/^\s*#{1,6}\s+/, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*•]\s+/, '')
    .replace(/^(judul|penjelasan|ringkasan)\s*:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength);
  let lastSentenceEnd = -1;
  for (const match of slice.matchAll(/[.!?](?=\s|$)/g)) {
    if (match.index !== undefined) {
      lastSentenceEnd = match.index + 1;
    }
  }
  if (lastSentenceEnd >= Math.floor(maxLength * 0.45)) {
    return slice.slice(0, lastSentenceEnd).trimEnd();
  }
  const truncated = text.slice(0, maxLength - 3);
  const lastSpace = truncated.lastIndexOf(' ');
  const cut =
    lastSpace > maxLength * 0.6 ? truncated.slice(0, lastSpace) : truncated;
  return `${cut.trimEnd()}...`;
}

export function cleanSummary(
  text: string,
  maxLength = MAX_SUMMARY_LENGTH,
): string {
  const lines = text
    .split(/\r?\n+/)
    .map(stripMarkdownLine)
    .filter(Boolean);
  if (!lines.length) return '';
  if (lines.length === 1) return truncateText(lines[0], maxLength);

  const title = truncateText(lines[0].replace(/[.]+$/, ''), 70);
  const remaining = Math.max(80, maxLength - title.length - 1);
  const body = truncateText(lines.slice(1).join(' '), remaining);
  return `${title}\n${body}`;
}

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
    const userPrompt = buildProcurementUserPrompt(context, {
      revisionNote: input.revisionNote,
    });
    const imageParts = context.report?.attachments.length
      ? await loadReportImages(context.report.attachments)
      : [];

    const generation = imageParts.length
      ? await generateText({
          model,
          system: PROCUREMENT_SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: [{ type: 'text', text: userPrompt }, ...imageParts],
            },
          ],
          tools,
          stopWhen: stepCountIs(MAX_AGENT_STEPS),
        })
      : await generateText({
          model,
          system: PROCUREMENT_SYSTEM_PROMPT,
          prompt: userPrompt,
          tools,
          stopWhen: stepCountIs(MAX_AGENT_STEPS),
        });

    const rawSummary = generation.text.trim();
    const summary = rawSummary
      ? cleanSummary(rawSummary)
      : createdDraft
        ? 'Usulan pengadaan siap ditinjau\nRencana pengadaan sudah disusun dan menunggu persetujuan petugas lapangan.'
        : 'Analisis kebun selesai\nSaat ini belum diperlukan pengadaan sarana produksi baru.';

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
          analyzedPhotos: imageParts.length,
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
        analyzedPhotos: imageParts.length,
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
