import { z } from 'zod';
import { AiCommandCenterClient } from '@/features/company/ai-center-client';
import { companyAiCenterData } from '@/features/company/data';
import { requireCompany } from '@/server/auth/route-access';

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
  const data = await companyAiCenterData(companyId);

  return (
    <>
      <div className="title">
        <div>
          <h1>AI Command Center</h1>
          <p>Pusat kendali dan eksekusi Agentic AI untuk kemitraan.</p>
        </div>
      </div>

      <AiCommandCenterClient
        companyId={companyId}
        schemaReady={data.schemaReady}
        runs={data.runs}
        trend={data.trend}
        stats={data.stats}
        activeContracts={data.activeContracts}
        initialRunId={initialRunId}
      />
    </>
  );
}
