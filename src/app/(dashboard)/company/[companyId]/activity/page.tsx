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
  const [data, query] = await Promise.all([
    companyAiCenterData(companyId),
    searchParams,
  ]);
  const initialRunId = z.uuid().safeParse(query.run).data;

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
