'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { ChevronRight, MapPin, Sprout } from 'lucide-react';
import type { MapFarmMarker } from '@/components/maps/partnership-map';

const PartnershipMap = dynamic(
  () =>
    import('@/components/maps/partnership-map').then((m) => m.PartnershipMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] animate-pulse rounded-xl border border-[#dce5f0] bg-[#f4f8fb]" />
    ),
  },
);

const MonitoringFilterContext = createContext<{
  crop: string;
  farm: string;
}>({ crop: 'Semua', farm: 'Semua' });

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
  farmName?: string;
};

function statusPillForRisk(risk: string | null) {
  if (risk === 'HIGH') {
    return { label: 'Risiko Tinggi', cls: 'bg-[#fee2e2] text-[#9e351c]' };
  }
  if (risk === 'MEDIUM') {
    return { label: 'Waspada', cls: 'bg-[#fff1d4] text-[#8a5300]' };
  }
  return { label: 'Normal', cls: 'bg-[#def8e2] text-[#08752a]' };
}

const THUMB_SOURCES = ['/images/lahan.webp', '/images/kebun.webp'];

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
  const [view, setView] = useState<'list' | 'map'>('list');
  const [cropFilter, setCropFilter] = useState<string>(initialCrop);
  const [farmFilter, setFarmFilter] = useState<string>('Semua');

  const farms = Array.from(new Set(items.map((item) => item.farm))).sort();

  const filtered = items.filter((c) => {
    const matchCrop = cropFilter === 'Semua' || c.crop === cropFilter;
    const matchFarm = farmFilter === 'Semua' || c.farm === farmFilter;
    return matchCrop && matchFarm;
  });

  return (
    <MonitoringFilterContext.Provider
      value={{ crop: cropFilter, farm: farmFilter }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <label className="sr-only" htmlFor="officer-mon-farm">
            Filter lahan
          </label>
          <select
            id="officer-mon-farm"
            value={farmFilter}
            onChange={(event) => setFarmFilter(event.target.value)}
            className="officer-select"
          >
            <option value="Semua">Semua Lahan</option>
            {farms.map((farm) => (
              <option key={farm} value={farm}>
                {farm}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="officer-mon-crop">
            Filter komoditas
          </label>
          <select
            id="officer-mon-crop"
            value={cropFilter}
            onChange={(event) => setCropFilter(event.target.value)}
            className="officer-select"
          >
            <option value="Semua">Semua Komoditas</option>
            {crops.map((crop) => (
              <option key={crop} value={crop}>
                {crop}
              </option>
            ))}
          </select>
        </div>

        <div
          className="officer-seg"
          role="tablist"
          aria-label="Mode tampilan monitoring"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'list'}
            onClick={() => setView('list')}
            className="officer-seg-btn"
          >
            Monitoring Lahan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'map'}
            onClick={() => setView('map')}
            className="officer-seg-btn"
          >
            Peta Lahan
          </button>
        </div>
      </div>

      {view === 'map' ? (
        mapSlot ?? (
          <section className="panel">
            <div className="empty">
              <MapPin size={28} aria-hidden="true" className="text-[#08a630]" />
              <p className="font-medium text-[#101719]">
                Koordinat peta lahan belum tersedia.
              </p>
              <small className="text-[#3b4a58]">
                Lengkapi koordinat lahan pada kontrak kemitraan untuk
                menampilkan titik lokasi di peta.
              </small>
            </div>
          </section>
        )
      ) : !filtered.length ? (
        <section className="panel">
          <div className="empty">
            <Sprout size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada lahan budidaya yang sesuai filter.
            </p>
            <small className="text-[#3b4a58]">
              Kartu progres pertumbuhan lahan akan muncul otomatis setelah
              kontrak petani binaan aktif.
            </small>
          </div>
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((c, idx) => {
            const pill = statusPillForRisk(c.latestRisk);
            const thumbSrc = THUMB_SOURCES[idx % THUMB_SOURCES.length];
            return (
              <section
                key={c.id}
                className="panel mb-0! flex flex-wrap items-center gap-4 p-4!"
              >
                <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-[#d6ecdc] bg-[#edf9f0] max-[640px]:h-36 max-[640px]:w-full">
                  <Image
                    src={thumbSrc}
                    alt={`Kondisi ${c.farm}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 144px"
                    className="object-cover"
                  />
                </div>

                <div className="w-full min-w-0 sm:min-w-[220px] sm:flex-1">
                  <h2 className="text-base font-bold text-[#101719]">
                    {c.farm} - {c.crop}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#3b4a58]">
                    Petani:{' '}
                    <strong className="text-[#101719]">{c.farmer}</strong> ·{' '}
                    {c.address} · Target panen {c.harvestLabel}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs font-medium text-[#3b4a58]">
                      Pertumbuhan
                    </span>
                    <div className="officer-progress-track h-2.5!">
                      <div
                        className="officer-progress-fill"
                        style={{ width: `${c.progressPercent}%` }}
                      />
                    </div>
                    <strong className="min-w-[40px] text-right text-sm font-bold text-[#101719] tabular-nums">
                      {c.progressPercent}%
                    </strong>
                  </div>
                </div>

                <div className="flex shrink-0 flex-row items-center justify-between gap-3 max-[640px]:w-full sm:flex-col sm:items-end">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${pill.cls}`}
                  >
                    {pill.label}
                  </span>
                  <Link
                    href={`${root}/contracts/${c.id}`}
                    className="text-link inline-flex min-h-[36px] items-center gap-1 text-sm"
                  >
                    <span>Lihat Detail</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </MonitoringFilterContext.Provider>
  );
}

export function OfficerMonitoringMapSection({
  markers,
}: {
  markers: MonitoringMapMarker[];
}) {
  const { crop, farm } = useContext(MonitoringFilterContext);
  const filteredMarkers = markers.filter((m) => {
    const matchCrop = crop === 'Semua' || m.crop === crop;
    const matchFarm = farm === 'Semua' || m.name.startsWith(`${farm} -`);
    return matchCrop && matchFarm;
  });

  if (!filteredMarkers.length) {
    return (
      <section className="panel">
        <div className="empty">
          <MapPin size={28} aria-hidden="true" className="text-[#08a630]" />
          <p className="font-medium text-[#101719]">
            Tidak ada titik lahan untuk filter ini.
          </p>
          <small className="text-[#3b4a58]">
            Ubah pilihan lahan atau komoditas untuk melihat sebaran lokasi di
            peta.
          </small>
        </div>
      </section>
    );
  }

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
      <PartnershipMap farms={filteredMarkers} heightClass="h-[380px]" />
    </section>
  );
}
