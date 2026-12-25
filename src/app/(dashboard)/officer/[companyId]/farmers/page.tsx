import { statusNames } from '@/features/contracts/model';
import { officerContext, officerContractsList } from '@/features/officer/data';
import {
  OfficerFarmersClient,
  type SerializedOfficerFarmer,
} from '@/features/officer/farmers-client';

export default async function OfficerFarmersPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ q?: string; crop?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [contracts, sp] = await Promise.all([
    officerContractsList(scope),
    searchParams,
  ]);

  const crops = Array.from(new Set(contracts.map((c) => c.crop))).sort();
  const root = `/officer/${companyId}`;

  const items: SerializedOfficerFarmer[] = contracts.map((c) => ({
    id: c.id,
    farmer: c.farmer,
    initials:
      c.farmer
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('') || 'PT',
    farm: c.farm,
    address: c.address,
    crop: c.crop,
    areaLabel: Number(c.area).toLocaleString('id-ID'),
    status: c.status,
    statusLabel: statusNames[c.status],
  }));

  return (
    <>
      <div className="title">
        <div>
          <h1>Petani Binaan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola daftar petani binaan dan kontrak lahan di wilayah kerja Anda.
          </p>
        </div>
      </div>

      <OfficerFarmersClient
        items={items}
        crops={crops}
        initialQuery={sp.q ?? ''}
        initialCrop={sp.crop ?? 'Semua'}
        root={root}
      />
    </>
  );
}
