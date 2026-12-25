import { dateLabel, money, statusNames } from '@/features/contracts/model';
import {
  FarmerContractsClient,
  type FarmerContractTab,
  type SerializedFarmerContract,
} from '@/features/farmer/contracts-client';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';

export default async function FarmerContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ contract?: string; tab?: string }>;
}) {
  const { scope } = await farmerContext();
  const [{ contracts, planRows, contractProgress }, params] = await Promise.all([
    farmerDashboardData(scope),
    searchParams,
  ]);

  const rawTab = params.tab;
  const initialTab: FarmerContractTab =
    rawTab === 'terms' || rawTab === 'docs' ? rawTab : 'detail';

  const selected =
    contracts.find((c) => c.id === params.contract) ??
    contracts.find((c) => c.status === 'ACTIVE') ??
    contracts[0] ??
    null;

  const serializedContracts: SerializedFarmerContract[] = contracts.map(
    (item) => {
      const progress = contractProgress.get(item.id);
      const selectedPlan = planRows.find((p) => p.plan.contractId === item.id);
      return {
        id: item.id,
        number: item.number,
        status: item.status,
        statusLabel: statusNames[item.status],
        crop: item.crop,
        variety: item.variety,
        areaLabel: Number(item.area).toLocaleString('id-ID'),
        phaseLabel: progress?.phaseLabel ?? 'Persiapan',
        startLabel: dateLabel(item.start),
        harvestLabel: dateLabel(item.harvest),
        company: item.company,
        farm: item.farm,
        address: item.address,
        targetLabel: Number(item.target).toLocaleString('id-ID'),
        unit: item.unit,
        budgetLabel: money(item.budget),
        officer: item.officer,
        deliveryTerms: item.terms.delivery,
        priceTerms: item.terms.price,
        actualYieldLabel:
          item.actualYield !== null
            ? Number(item.actualYield).toLocaleString('id-ID')
            : null,
        verifiedBy: item.verifiedBy,
        plan: selectedPlan
          ? {
              name: selectedPlan.plan.name,
              validator: selectedPlan.plan.validator,
              validatedAtLabel: dateLabel(selectedPlan.plan.validatedAt),
              source: selectedPlan.plan.source,
              activities: selectedPlan.plan.activities,
            }
          : null,
      };
    },
  );

  return (
    <FarmerContractsClient
      key={selected?.id ?? 'none'}
      contracts={serializedContracts}
      initialContractId={selected?.id ?? null}
      initialTab={initialTab}
    />
  );
}
