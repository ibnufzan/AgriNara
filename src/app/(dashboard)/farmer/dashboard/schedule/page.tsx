import { dateLabel, money, statusNames } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import {
  FarmerScheduleClient,
  type FarmerBudidayaTab,
} from '@/features/farmer/schedule-client';

export default async function FarmerSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ contract?: string; tab?: string }>;
}) {
  const { scope } = await farmerContext();
  const [
    { contracts, planRows, reports, trades, latestPhoto, contractProgress },
    params,
  ] = await Promise.all([farmerDashboardData(scope), searchParams]);

  const rawTab = params.tab;
  const initialTab: FarmerBudidayaTab =
    rawTab === 'schedule' || rawTab === 'history' ? rawTab : 'progress';

  const selectedContract =
    contracts.find((c) => c.id === params.contract) ??
    contracts.find((c) => c.status === 'ACTIVE') ??
    contracts[0] ??
    null;

  const progress = selectedContract
    ? (contractProgress.get(selectedContract.id) ?? null)
    : null;

  const selectedPlan = selectedContract
    ? (planRows.find((p) => p.plan.contractId === selectedContract.id) ??
      planRows[0] ??
      null)
    : (planRows[0] ?? null);

  const activityLines = selectedPlan
    ? selectedPlan.plan.activities
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  const approvedTrades = trades
    .filter(({ request }) => request.status === 'APPROVED')
    .map(({ request, order, supplier, number }) => ({
      id: request.id,
      supplier,
      totalLabel: money(request.total),
      number,
      createdAtLabel: dateLabel(request.createdAt),
      status: order?.status ?? request.status,
    }));

  return (
    <>
      <div className="title">
        <div>
          <h1>Budidaya</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau jadwal, kegiatan, dan perkembangan budidaya lahan Anda.
          </p>
        </div>
      </div>

      <FarmerScheduleClient
        key={selectedContract?.id ?? 'none'}
        initialTab={initialTab}
        selectedContract={
          selectedContract
            ? {
                farm: selectedContract.farm,
                crop: selectedContract.crop,
                status: selectedContract.status,
                statusLabel: statusNames[selectedContract.status],
                harvestLabel: dateLabel(selectedContract.harvest),
                targetLabel: Number(selectedContract.target).toLocaleString(
                  'id-ID',
                ),
                unit: selectedContract.unit,
              }
            : null
        }
        progress={
          progress
            ? {
                phaseIndex: progress.phaseIndex,
                phaseLabel: progress.phaseLabel,
                daysElapsed: progress.daysElapsed,
                progressPercent: progress.progressPercent,
              }
            : null
        }
        latestPhoto={latestPhoto}
        selectedPlan={
          selectedPlan
            ? {
                name: selectedPlan.plan.name,
                crop: selectedPlan.crop,
                validator: selectedPlan.plan.validator,
                validatedAtLabel: dateLabel(selectedPlan.plan.validatedAt),
                source: selectedPlan.plan.source,
              }
            : null
        }
        activityLines={activityLines}
        reports={reports.map(({ report, farm, number }) => ({
          id: report.id,
          stage: report.stage,
          number,
          farm,
          createdAtLabel: dateLabel(report.createdAt),
          status: report.status,
        }))}
        approvedTrades={approvedTrades}
      />
    </>
  );
}
