import { officerAgentInsights, officerContext } from '@/features/officer/data';
import { OfficerInsightsClient } from '@/features/officer/insights-client';

export default async function OfficerAiInsightsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const insights = await officerAgentInsights(scope);

  return (
    <>
      <div className="title">
        <div>
          <h1>Insight AI AgriNara</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Analisis cerdas, rekomendasi, jejak tool calling, dan peringatan
            untuk wilayah binaan Anda.
          </p>
        </div>
      </div>

      <OfficerInsightsClient companyId={companyId} insights={insights} />
    </>
  );
}
