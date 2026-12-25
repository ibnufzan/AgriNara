import { Suspense } from 'react';
import { dateLabel } from '@/features/contracts/model';
import {
  computeContractProgress,
  officerContext,
  officerContractsList,
  officerFarmCoords,
  officerReportsList,
} from '@/features/officer/data';
import {
  OfficerMonitoringMapSection,
  OfficerMonitoringShell,
  type MonitoringMapMarker,
  type SerializedMonitoringItem,
} from '@/features/officer/monitoring-client';

type MarkerSource = {
  id: string;
  farmId: string;
  farm: string;
  crop: string;
  farmer: string;
  address: string;
  badge: string;
  href: string;
};

async function OfficerMonitoringMapLoader({
  companyId,
  markerSources,
}: {
  companyId: string;
  markerSources: MarkerSource[];
}) {
  const farmCoords = await officerFarmCoords(
    companyId,
    markerSources.map((source) => source.farmId),
  );
  const coordByFarmId = new Map(farmCoords.map((row) => [row.id, row]));

  const markers: MonitoringMapMarker[] = markerSources
    .map((source) => {
      const coord = coordByFarmId.get(source.farmId);
      if (!coord) return null;
      const lat = Number(coord.latitude);
      const lng = Number(coord.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return {
        id: source.id,
        name: `${source.farm} - ${source.crop}`,
        latitude: lat,
        longitude: lng,
        subtitle: `Petani: ${source.farmer} · ${source.address}`,
        badge: source.badge,
        href: source.href,
        crop: source.crop,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return <OfficerMonitoringMapSection markers={markers} />;
}

export default async function OfficerMonitoringPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ crop?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [contracts, reports, sp] = await Promise.all([
    officerContractsList(scope),
    officerReportsList(scope),
    searchParams,
  ]);

  const initialCrop = sp.crop ?? 'Semua';
  const crops = Array.from(new Set(contracts.map((c) => c.crop))).sort();
  const root = `/officer/${companyId}`;

  const latestReportByContract = new Map<
    string,
    (typeof reports)[number]['report']
  >();
  for (const { report } of reports) {
    if (!latestReportByContract.has(report.contractId)) {
      latestReportByContract.set(report.contractId, report);
    }
  }

  const items: SerializedMonitoringItem[] = contracts.map((c) => {
    const latest = latestReportByContract.get(c.id);
    return {
      id: c.id,
      farm: c.farm,
      crop: c.crop,
      farmer: c.farmer,
      address: c.address,
      harvestLabel: dateLabel(c.harvest),
      progressPercent: computeContractProgress(c.start, c.harvest),
      latestRisk: latest ? latest.risk : null,
    };
  });

  const markerSources: MarkerSource[] = contracts.map((c) => {
    const latest = latestReportByContract.get(c.id);
    return {
      id: c.id,
      farmId: c.farmId,
      farm: c.farm,
      crop: c.crop,
      farmer: c.farmer,
      address: c.address,
      badge: latest ? latest.stage : 'Belum ada laporan',
      href: `${root}/contracts/${c.id}`,
    };
  });

  return (
    <>
      <div className="title">
        <div>
          <h1>Monitoring Budidaya</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau perkembangan, kondisi, dan lokasi lahan petani binaan.
          </p>
        </div>
      </div>

      <OfficerMonitoringShell
        crops={crops}
        initialCrop={initialCrop}
        items={items}
        root={root}
        mapSlot={
          markerSources.length > 0 ? (
            <Suspense
              fallback={
                <section className="panel">
                  <div className="h-[300px] animate-pulse rounded-xl border border-[#dce5f0] bg-[#f4f8fb]" />
                </section>
              }
            >
              <OfficerMonitoringMapLoader
                companyId={companyId}
                markerSources={markerSources}
              />
            </Suspense>
          ) : null
        }
      />
    </>
  );
}
