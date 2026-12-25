import { Suspense } from 'react';
import { z } from 'zod';
import { AiCommandCenterClient } from '@/features/company/ai-center-client';
import { companyAiCenterData } from '@/features/company/data';
import { requireCompany } from '@/server/auth/route-access';

async function AiCenterContent({
  companyId,
  initialRunId,
}: {
  companyId: string;
  initialRunId?: string;
}) {
  const data = await companyAiCenterData(companyId);

  return (
    <AiCommandCenterClient
      companyId={companyId}
      schemaReady={data.schemaReady}
      runs={data.runs}
      trend={data.trend}
      stats={data.stats}
      activeContracts={data.activeContracts}
      initialRunId={initialRunId}
    />
  );
}

export default async function ActivityPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ run?: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const initialRunId = z.uuid().safeParse((await searchParams).run).data;

  return (
    <>
      <div className="title">
        <div>
          <h1>AI Command Center</h1>
          <p>Pusat kendali dan eksekusi Agentic AI untuk kemitraan.</p>
        </div>
      </div>

      <Suspense
        fallback={
          <section className="panel">
            <p className="hint">Memuat AI Command Center...</p>
          </section>
        }
      >
        <AiCenterContent companyId={companyId} initialRunId={initialRunId} />
      </Suspense>
    </>
  );
}
