'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { ChevronRight, MapPin, Sprout } from 'lucide-react';
import type { MapFarmMarker } from '@/components/maps/partnership-map';
import { RiskBadge } from '@/features/officer/badges';

const PartnershipMap = dynamic(
  () =>
    import('@/components/maps/partnership-map').then((m) => m.PartnershipMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] animate-pulse rounded-xl border border-[#dce5f0] bg-[#f4f8fb]" />
    ),
  },
);

const MonitoringCropContext = createContext<string>('Semua');

export type SerializedMonitoringItem = {
  id: string;
  farm: string;
  crop: string;
  farmer: string;
  address: string;
  harvestLabel: string;
  progressPercent: number;
  latestRisk: string | null;
};

export type MonitoringMapMarker = MapFarmMarker & {
  crop: string;
};

export function OfficerMonitoringShell({
  crops,
  initialCrop,
  items,
  root,
  mapSlot,
}: {
  crops: string[];
  initialCrop: string;
  items: SerializedMonitoringItem[];
  root: string;
  mapSlot: ReactNode;
}) {
  const [cropFilter, setCropFilter] = useState<string>(initialCrop);

  const filtered = items.filter(
    (c) => cropFilter === 'Semua' || c.crop === cropFilter,
  );

  return (
    <MonitoringCropContext.Provider value={cropFilter}>
      {crops.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {['Semua', ...crops].map((crop) => {
            const isCurrent = cropFilter === crop;
            return (
              <button
                key={crop}
                type="button"
                onClick={() => setCropFilter(crop)}
                aria-pressed={isCurrent}
                className={
                  'inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-4 py-1.5 text-xs font-semibold ' +
                  (isCurrent
                    ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                    : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                }
              >
                {crop === 'Semua' ? 'Semua Komoditas' : crop}
              </button>
            );
          })}
        </div>
      )}

      {mapSlot}

      {!filtered.length ? (
        <section className="panel">
          <div className="empty">
            <Sprout size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada lahan budidaya yang dipantau.
            </p>
            <small className="text-[#3b4a58]">
              Kartu progres pertumbuhan lahan akan muncul otomatis setelah
              kontrak petani binaan aktif.
            </small>
          </div>
        </section>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((c) => (
            <section
              key={c.id}
              className="panel !mb-0 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-[240px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base">
                    {c.farm} - {c.crop}
                  </h2>
                  {c.latestRisk ? (
                    <RiskBadge risk={c.latestRisk} />
                  ) : (
                    <span className="inline-flex rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a]">
                      Normal
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#3b4a58]">
                  Petani: <strong className="text-[#101719]">{c.farmer}</strong>{' '}
                  · {c.address} · Target panen {c.harvestLabel}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-xs text-[#3b4a58]">Pertumbuhan</span>
                  <div className="officer-progress-track">
                    <div
                      className="officer-progress-fill"
                      style={{ width: `${c.progressPercent}%` }}
                    />
                  </div>
                  <strong className="text-sm text-[#101719] tabular-nums">
                    {c.progressPercent}%
                  </strong>
                </div>
              </div>

              <Link
                href={`${root}/contracts/${c.id}`}
                className="text-link min-h-[40px] shrink-0 text-sm"
              >
                <span>Lihat Detail</span>
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </section>
          ))}
        </div>
      )}
    </MonitoringCropContext.Provider>
  );
}

export function OfficerMonitoringMapSection({
  markers,
}: {
  markers: MonitoringMapMarker[];
}) {
  const cropFilter = useContext(MonitoringCropContext);
  const filteredMarkers = markers.filter(
    (m) => cropFilter === 'Semua' || m.crop === cropFilter,
  );

  if (!filteredMarkers.length) return null;

  return (
    <section className="panel">
      <div className="mb-3 flex items-start gap-2.5">
        <MapPin
          size={20}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#08a630]"
        />
        <div>
          <h2>Peta Lahan Binaan</h2>
          <small className="mt-0.5 block text-[#3b4a58]">
            Sebaran koordinat lahan petani yang ditugaskan kepada Anda
            (OpenStreetMap).
          </small>
        </div>
      </div>
      <PartnershipMap farms={filteredMarkers} heightClass="h-[300px]" />
    </section>
  );
}
