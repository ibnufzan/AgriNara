import 'server-only';

import { timingSafeEqual } from 'node:crypto';
import { and, eq, inArray, isNull, lt, sql } from 'drizzle-orm';
import { db } from '@/db';
import { agentRuns } from '@/db/schema/agents';
import { contracts, farms } from '@/db/schema/contracts';
import { invitations, orders } from '@/db/schema/operations';
import { runProcurementAgent } from '@/server/agent/orchestrator';
import { transitionAgentState } from '@/server/agent/state-manager';
import { weatherByCoordinates } from '@/server/services/weather';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

export function verifyCronRequest(request: Request): Response | null {
  const configured = process.env.CRON_SECRET?.trim();
  if (!configured) {
    return Response.json(
      {
        success: false,
        error: { message: 'CRON_SECRET belum dikonfigurasi pada server.' },
      },
      { status: 503, headers: NO_STORE },
    );
  }

  const authHeader = request.headers.get('authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : '';
  const candidate =
    bearer || (request.headers.get('x-cron-secret') ?? '').trim();

  const expectedBuf = Buffer.from(configured);
  const actualBuf = Buffer.from(candidate);
  const valid =
    expectedBuf.length === actualBuf.length &&
    timingSafeEqual(expectedBuf, actualBuf);

  if (!valid) {
    return Response.json(
      { success: false, error: { message: 'Akses cron tidak valid.' } },
      { status: 401, headers: NO_STORE },
    );
  }
  return null;
}

export async function runScheduledMonitoring() {
  const active = await db()
    .select({
      contractId: contracts.id,
      companyId: contracts.companyId,
      farmName: farms.name,
      latitude: farms.latitude,
      longitude: farms.longitude,
    })
    .from(contracts)
    .innerJoin(farms, eq(farms.id, contracts.farmId))
    .where(and(eq(contracts.status, 'ACTIVE'), eq(farms.status, 'active')))
    .limit(30);

  const todayKey = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
  }).format(new Date());

  const geminiReady = Boolean(
    process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_MODEL?.trim(),
  );

  let checked = 0;
  let weatherAlerts = 0;
  let aiTriggered = 0;

  for (const item of active) {
    const forecast = await weatherByCoordinates(
      item.farmName,
      item.latitude,
      item.longitude,
    );
    if (!forecast) continue;
    checked += 1;
    if (!forecast.highRainAlert) continue;

    weatherAlerts += 1;
    if (geminiReady) {
      try {
        const res = await runProcurementAgent({
          companyId: item.companyId,
          contractId: item.contractId,
          triggerType: 'WEATHER_RISK_DETECTION',
          triggerKey: `weather-risk:${item.contractId}:${todayKey}`,
        });
        if (res.created) aiTriggered += 1;
      } catch (error) {
        console.error(
          'Scheduled weather agent run failed',
          error instanceof Error ? error.message : 'unknown',
        );
      }
    }
  }

  return {
    evaluatedContracts: active.length,
    weatherChecked: checked,
    highRainAlerts: weatherAlerts,
    aiTriggered,
    executedAt: new Date().toISOString(),
  };
}

export async function runExpireResources() {
  const now = new Date();

  const expiredInvitations = await db()
    .update(invitations)
    .set({ revokedAt: now })
    .where(
      and(
        isNull(invitations.acceptedAt),
        isNull(invitations.revokedAt),
        lt(invitations.expiresAt, now),
      ),
    )
    .returning({ id: invitations.id });

  const expiredVouchers = await db()
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        inArray(orders.status, ['CONFIRMED', 'PREPARING', 'READY']),
        lt(orders.voucherExpiresAt, now),
      ),
    );

  return {
    revokedInvitations: expiredInvitations.length,
    expiredActiveVouchers: expiredVouchers.length,
    executedAt: now.toISOString(),
  };
}

export async function runReconcileWorkflows() {
  const [schema] = await db().execute<{ ready: boolean }>(sql`
    select to_regclass('public.agent_runs') is not null as ready
  `);
  if (!schema?.ready) {
    return {
      schemaReady: false,
      markedFailed: 0,
      requeued: 0,
      executedAt: new Date().toISOString(),
    };
  }

  const staleCutoff = new Date(Date.now() - 15 * 60 * 1000);
  const staleRuns = await db()
    .select({ id: agentRuns.id, companyId: agentRuns.companyId })
    .from(agentRuns)
    .where(
      and(
        inArray(agentRuns.status, ['ANALYZING', 'PLANNING', 'EXECUTING']),
        lt(agentRuns.updatedAt, staleCutoff),
      ),
    )
    .limit(50);

  let markedFailed = 0;
  for (const run of staleRuns) {
    try {
      await transitionAgentState({
        runId: run.id,
        companyId: run.companyId,
        to: 'FAILED',
        errorMessage:
          'Eksekusi agen melewati batas waktu 15 menit dan ditandai gagal oleh rekonsiliasi otomatis.',
      });
      markedFailed += 1;
    } catch {
      // Ignore concurrent state transition
    }
  }

  const retryCandidates = await db()
    .select({
      id: agentRuns.id,
      companyId: agentRuns.companyId,
      contractId: agentRuns.contractId,
      reportId: agentRuns.reportId,
      triggeredBy: agentRuns.triggeredBy,
      triggerType: agentRuns.triggerType,
      triggerKey: agentRuns.triggerKey,
      modelName: agentRuns.modelName,
    })
    .from(agentRuns)
    .where(
      and(eq(agentRuns.status, 'FAILED'), sql`${agentRuns.retryCount} < 3`),
    )
    .limit(5);

  const geminiReady = Boolean(
    process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_MODEL?.trim(),
  );

  let requeued = 0;
  let reexecuted = 0;
  for (const run of retryCandidates) {
    try {
      await transitionAgentState({
        runId: run.id,
        companyId: run.companyId,
        to: 'QUEUED',
      });
      requeued += 1;
      if (geminiReady) {
        await runProcurementAgent({
          companyId: run.companyId,
          contractId: run.contractId,
          reportId: run.reportId,
          triggeredBy: run.triggeredBy,
          triggerType: run.triggerType,
          triggerKey: run.triggerKey,
          modelName: run.modelName,
        });
        reexecuted += 1;
      }
    } catch (error) {
      console.error(
        'Cron workflow retry failed',
        error instanceof Error ? error.message : 'unknown',
      );
    }
  }

  return {
    schemaReady: true,
    markedFailed,
    requeued,
    reexecuted,
    executedAt: new Date().toISOString(),
  };
}
