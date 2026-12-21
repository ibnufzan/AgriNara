'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ChevronRight,
  CloudRain,
  Droplets,
  ExternalLink,
  FlaskConical,
  Leaf,
  MapPin,
  Package,
  Sprout,
  Thermometer,
} from 'lucide-react';
import { OperationForm } from '@/features/operations/form';

export type MonitoringFarmItem = {
  farmId: string;
  farmName: string;
  address: string;
  area: string;
  latitude: string;
  longitude: string;
  farmerName: string;
  contractId: string | null;
  contractNumber: string | null;
  crop: string | null;
  stage: string | null;
  risk: string | null;
  reportStatus: string | null;
  reportDate: string | null;
};

export type WeatherSnapshot = {
  farm: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  precipitation: number;
} | null;

export type ProcurementViewItem = {
  id: string;
  contractId: string;
  contractNumber: string;
  supplier: string;
  total: string;
  rationale: string;
  createdAtLabel: string;
  requestStatus: string;
  orderId: string | null;
  orderStatus: string | null;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    unit: string;
    unitPrice: string;
  }>;
};

function stageTone(stage: string | null) {
  const s = (stage ?? '').toLowerCase();
  if (!s) return 'neutral';
  if (s.includes('vegetatif') || s.includes('tanam') || s.includes('semai')) {
    return 'green';
  }
  if (s.includes('generatif') || s.includes('panen') || s.includes('berbuah')) {
    return 'amber';
  }
  return 'blue';
}

function formatRupiah(value: string) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(BigInt(value));
}

/* =========================================================================
   Screen #5: Monitoring Budidaya
   ========================================================================= */
export function MonitoringView({
  companyId,
  farms,
  selectedFarmId,
  weather,
}: {
  companyId: string;
  farms: MonitoringFarmItem[];
  selectedFarmId: string | null;
  weather: WeatherSnapshot;
}) {
  const [mode, setMode] = useState<'list' | 'map'>('list');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [activeFarmId, setActiveFarmId] = useState<string>(
    selectedFarmId ?? farms[0]?.farmId ?? '',
  );

  const stages = Array.from(
    new Set(
      farms
        .map((item) => item.stage)
        .filter((stage): stage is string => Boolean(stage)),
    ),
  );

  const filtered = farms.filter((item) => {
    if (stageFilter === 'ALL') return true;
    if (stageFilter === 'NONE') return !item.stage;
    return item.stage === stageFilter;
  });

  const activeFarm =
    filtered.find((item) => item.farmId === activeFarmId) ??
    filtered[0] ??
    null;

  // Normalize coordinates into safe 18%-82% pin positions on the map panel
  const lats = filtered.map((f) => Number(f.latitude));
  const lngs = filtered.map((f) => Number(f.longitude));
  const minLat = lats.length ? Math.min(...lats) : 0;
  const maxLat = lats.length ? Math.max(...lats) : 0;
  const minLng = lngs.length ? Math.min(...lngs) : 0;
  const maxLng = lngs.length ? Math.max(...lngs) : 0;

  function pinPosition(item: MonitoringFarmItem, index: number) {
    const lat = Number(item.latitude);
    const lng = Number(item.longitude);
    const x =
      maxLng > minLng
        ? 18 + ((lng - minLng) / (maxLng - minLng)) * 64
        : 28 + ((index * 23) % 48);
    const y =
      maxLat > minLat
        ? 80 - ((lat - minLat) / (maxLat - minLat)) * 60
        : 28 + ((index * 19) % 44);
    return { left: `${x}%`, top: `${y}%` };
  }

  return (
    <section className="panel">
      {/* Controls Row matching Screen #5 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="company-seg"
          role="tablist"
          aria-label="Mode tampilan monitoring budidaya"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'list'}
            onClick={() => setMode('list')}
            className="company-seg-btn"
          >
            Monitoring Lahan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'map'}
            onClick={() => setMode('map')}
            className="company-seg-btn"
          >
            Peta Kemitraan
          </button>
        </div>

        <label className="!flex !flex-row items-center gap-2 text-xs font-semibold text-[#3b4a58]">
          <span className="sr-only">Filter fase budidaya</span>
          <select
            value={stageFilter}
            onChange={(event) => setStageFilter(event.target.value)}
            aria-label="Filter fase budidaya"
            className="!min-h-[40px] !rounded-xl !py-1.5 text-sm font-semibold"
          >
            <option value="ALL">Semua Fase ({farms.length})</option>
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
            <option value="NONE">Belum ada laporan</option>
          </select>
        </label>
      </div>

      {!filtered.length ? (
        <div className="empty">
          <Leaf size={30} aria-hidden="true" className="text-[#08a630]" />
          <p className="font-semibold text-[#101719]">
            Belum ada lahan yang sesuai filter ini.
          </p>
          <small>
            Tambahkan lahan petani di menu Petani Mitra atau pilih Semua Fase.
          </small>
        </div>
      ) : (
        <div
          className={
            'mt-4 grid gap-4 ' +
            (mode === 'list'
              ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)] lg:items-start'
              : 'grid-cols-1')
          }
        >
          {/* Left: Farm monitoring list matching Screen #5 */}
          {mode === 'list' && (
            <div className="space-y-3">
              {filtered.map((item) => {
                const isSelected = activeFarm?.farmId === item.farmId;
                const title = item.farmName.toLowerCase().startsWith('lahan')
                  ? item.farmName
                  : `Lahan ${item.farmName}`;
                const tone = stageTone(item.stage);
                return (
                  <button
                    key={item.farmId}
                    type="button"
                    onClick={() => setActiveFarmId(item.farmId)}
                    className={
                      'flex min-h-[78px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ' +
                      (isSelected
                        ? 'border-[#118c27] bg-[#f2fbf4]'
                        : 'border-[#dce5f0] bg-white hover:border-[#bfe4c8]')
                    }
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#cce9d4] bg-[#def8e2] text-[#08752a]"
                        aria-hidden="true"
                      >
                        <Sprout size={22} />
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-[15px] font-bold text-[#101719]">
                          {title}
                        </strong>
                        <p className="mt-0.5 truncate text-xs text-[#3b4a58]">
                          {item.crop ?? 'Belum ada kontrak'} ·{' '}
                          {Number(item.area).toLocaleString('id-ID', {
                            maximumFractionDigits: 2,
                          })}{' '}
                          Ha · {item.farmerName}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`company-status company-status-${tone}`}
                      >
                        {item.stage ?? 'Belum lapor'}
                      </span>
                      <ChevronRight
                        size={17}
                        aria-hidden="true"
                        className="text-[#3b4a58]"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Right: Visual Farmland Map & Weather Card matching Screen #5 */}
          <div className="space-y-3">
            <div className="company-map-stage">
              {/* Interactive Farm Pins */}
              {filtered.map((item, index) => {
                const pos = pinPosition(item, index);
                const isSelected = activeFarm?.farmId === item.farmId;
                return (
                  <button
                    key={item.farmId}
                    type="button"
                    onClick={() => setActiveFarmId(item.farmId)}
                    style={pos}
                    aria-label={`Pilih lokasi ${item.farmName}`}
                    className={
                      'absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 p-2 shadow-md transition-transform ' +
                      (isSelected
                        ? 'z-10 scale-115 border-white bg-[#28a141] text-white'
                        : 'border-white/90 bg-white/90 text-[#08752a] hover:scale-105')
                    }
                  >
                    <MapPin size={16} aria-hidden="true" />
                  </button>
                );
              })}

              {/* Top-right OpenStreetMap external link */}
              {activeFarm && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${activeFarm.latitude}&mlon=${activeFarm.longitude}#map=15/${activeFarm.latitude}/${activeFarm.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Buka lokasi ${activeFarm.farmName} di OpenStreetMap`}
                  className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#08752a] shadow-sm hover:bg-white"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              )}

              {/* Bottom Selected Farm Overlay */}
              {activeFarm && (
                <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/25 bg-[#042d1d]/88 p-3.5 text-white backdrop-blur-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-bold">
                        {activeFarm.farmName}
                      </strong>
                      <p className="mt-0.5 text-xs text-[#d6efe0]">
                        {activeFarm.farmerName} · {activeFarm.address}
                      </p>
                      <p className="mt-1 text-[11px] text-[#bfe2cd] tabular-nums">
                        Koordinat: {activeFarm.latitude}, {activeFarm.longitude}{' '}
                        ·{' '}
                        {Number(activeFarm.area).toLocaleString('id-ID', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        Ha
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeFarm.contractId && (
                        <Link
                          href={`/company/${companyId}/contracts/${activeFarm.contractId}`}
                          className="inline-flex min-h-[34px] items-center rounded-lg bg-[#28a141] px-2.5 text-xs font-semibold text-white hover:bg-[#1e8a35] hover:no-underline"
                        >
                          Kontrak
                        </Link>
                      )}
                      <Link
                        href={`/company/${companyId}/operations?view=monitoring&farm=${activeFarm.farmId}`}
                        className="inline-flex min-h-[34px] items-center rounded-lg border border-white/30 bg-white/15 px-2.5 text-xs font-semibold text-white hover:bg-white/25 hover:no-underline"
                      >
                        Cek Cuaca
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Real Weather Snapshot (Open-Meteo) */}
            {weather && (
              <div className="rounded-2xl border border-[#cce9d4] bg-[#f3fbf5] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs font-bold text-[#08752a]">
                    Cuaca Lahan · {weather.farm}
                  </strong>
                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#3b4a58] hover:text-[#08752a]"
                  >
                    Open-Meteo
                  </a>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-xl border border-[#dceee1] bg-white px-2.5 py-2">
                    <span className="inline-flex items-center gap-1 text-[#3b4a58]">
                      <Thermometer size={13} aria-hidden="true" /> Suhu
                    </span>
                    <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
                      {weather.temperature_2m} °C
                    </strong>
                  </div>
                  <div className="rounded-xl border border-[#dceee1] bg-white px-2.5 py-2">
                    <span className="inline-flex items-center gap-1 text-[#3b4a58]">
                      <Droplets size={13} aria-hidden="true" /> Kelembapan
                    </span>
                    <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
                      {weather.relative_humidity_2m}%
                    </strong>
                  </div>
                  <div className="rounded-xl border border-[#dceee1] bg-white px-2.5 py-2">
                    <span className="inline-flex items-center gap-1 text-[#3b4a58]">
                      <CloudRain size={13} aria-hidden="true" /> Hujan
                    </span>
                    <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
                      {weather.precipitation} mm
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* =========================================================================
   Screen #7: Pengadaan
   ========================================================================= */
const statusMeta: Record<
  string,
  { label: string; tone: string; bucket: 'pending' | 'processing' | 'done' | 'other' }
> = {
  PENDING_APPROVAL: { label: 'Menunggu', tone: 'amber', bucket: 'pending' },
  REVISION_REQUESTED: { label: 'Perlu Revisi', tone: 'amber', bucket: 'pending' },
  APPROVED: { label: 'Disetujui', tone: 'blue', bucket: 'processing' },
  CREATED: { label: 'Diproses', tone: 'blue', bucket: 'processing' },
  CONFIRMED: { label: 'Diproses', tone: 'blue', bucket: 'processing' },
  PREPARING: { label: 'Disiapkan', tone: 'blue', bucket: 'processing' },
  READY: { label: 'Siap Diambil', tone: 'green', bucket: 'processing' },
  HANDED_OVER: { label: 'Diserahkan', tone: 'green', bucket: 'processing' },
  RECEIVED: { label: 'Selesai', tone: 'green', bucket: 'done' },
  REJECTED: { label: 'Ditolak', tone: 'red', bucket: 'other' },
  CANCELLED: { label: 'Dibatalkan', tone: 'red', bucket: 'other' },
};

function itemCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('pestisida') || lower.includes('herbisida') || lower.includes('fungisida')) {
    return { Icon: FlaskConical, bg: 'bg-[#fff1d4]', color: 'text-[#cf8100]' };
  }
  if (lower.includes('benih') || lower.includes('bibit')) {
    return { Icon: Sprout, bg: 'bg-[#def8e2]', color: 'text-[#0a9b26]' };
  }
  return { Icon: Package, bg: 'bg-[#eaf5fc]', color: 'text-[#007bcf]' };
}

export function ProcurementView({
  companyId,
  rows,
}: {
  companyId: string;
  rows: ProcurementViewItem[];
}) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'processing' | 'done'>(
    'all',
  );
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = {
    all: rows.length,
    pending: rows.filter(
      (r) => statusMeta[r.orderStatus ?? r.requestStatus]?.bucket === 'pending',
    ).length,
    processing: rows.filter(
      (r) =>
        statusMeta[r.orderStatus ?? r.requestStatus]?.bucket === 'processing',
    ).length,
    done: rows.filter(
      (r) => statusMeta[r.orderStatus ?? r.requestStatus]?.bucket === 'done',
    ).length,
  };

  const filtered = rows.filter((row) => {
    if (filter === 'all') return true;
    const status = row.orderStatus ?? row.requestStatus;
    return statusMeta[status]?.bucket === filter;
  });

  const tabs = [
    { key: 'all', label: 'Semua', count: counts.all },
    { key: 'pending', label: 'Menunggu', count: counts.pending },
    { key: 'processing', label: 'Diproses', count: counts.processing },
    { key: 'done', label: 'Selesai', count: counts.done },
  ] as const;

  return (
    <section className="panel">
      {/* Filter tabs + action matching Screen #7 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="company-pill-tabs"
          role="tablist"
          aria-label="Filter status pengadaan"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className="company-pill-tab"
            >
              <span>{tab.label}</span>
              <span className="tabular-nums">({tab.count})</span>
            </button>
          ))}
        </div>

        <Link href={`/company/${companyId}/activity`} className="primary shrink-0">
          Lihat Rekomendasi AI
        </Link>
      </div>

      {!filtered.length ? (
        <div className="empty">
          <Package size={30} aria-hidden="true" className="text-[#08a630]" />
          <p className="font-semibold text-[#101719]">
            Belum ada pengadaan pada status ini.
          </p>
          <small>
            Permintaan pengadaan dibuat dari rekomendasi Agen AI atau petugas
            lapangan berdasarkan laporan budidaya terverifikasi.
          </small>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {filtered.map((row) => {
            const effectiveStatus = row.orderStatus ?? row.requestStatus;
            const badge = statusMeta[effectiveStatus] ?? {
              label: effectiveStatus,
              tone: 'neutral',
            };
            const firstItem = row.items[0];
            const title = firstItem?.name ?? `Pengadaan ${row.contractNumber}`;
            const extraCount = row.items.length > 1 ? ` (+${row.items.length - 1} item)` : '';
            const { Icon, bg, color } = itemCategoryIcon(title);
            const isOpen = openId === row.id;
            const canCancel =
              row.orderId &&
              row.orderStatus &&
              ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(
                row.orderStatus,
              );

            return (
              <div
                key={row.id}
                id={'pengadaan-' + row.id}
                className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white transition-colors hover:border-[#bfe4c8]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : row.id)}
                  className="flex min-h-[78px] w-full cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}
                      aria-hidden="true"
                    >
                      <Icon size={22} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-[15px] font-bold text-[#101719]">
                        {title}
                        {extraCount}
                      </strong>
                      <p className="mt-0.5 text-xs text-[#3b4a58]">
                        {firstItem
                          ? `${firstItem.quantity} ${firstItem.unit} · `
                          : ''}
                        {row.supplier} · {row.contractNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <strong className="text-sm font-bold text-[#101719] tabular-nums">
                      {formatRupiah(row.total)}
                    </strong>
                    <span
                      className={`company-status company-status-${badge.tone}`}
                    >
                      {badge.label}
                    </span>
                    <ChevronRight
                      size={17}
                      aria-hidden="true"
                      className={
                        'text-[#3b4a58] transition-transform ' +
                        (isOpen ? 'rotate-90' : '')
                      }
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-[#e8eff5] bg-[#fafcfb] px-4 py-4">
                    <p className="text-xs text-[#3b4a58]">
                      <strong className="text-[#101719]">Tanggal:</strong>{' '}
                      {row.createdAtLabel} ·{' '}
                      <Link
                        href={`/company/${companyId}/contracts/${row.contractId}`}
                        className="text-link"
                      >
                        Kontrak {row.contractNumber}
                      </Link>
                    </p>
                    <p className="mt-2 rounded-xl border border-[#dce5f0] bg-white p-3 text-xs leading-relaxed text-[#101719]">
                      {row.rationale}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {row.items.map((item) => (
                        <li
                          key={item.productId}
                          className="flex items-center justify-between rounded-lg border border-[#dce5f0] bg-white px-3 py-2"
                        >
                          <span className="font-semibold text-[#101719]">
                            {item.name} ({item.quantity} {item.unit})
                          </span>
                          <span className="text-[#3b4a58] tabular-nums">
                            {formatRupiah(item.unitPrice)} / {item.unit}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {canCancel && (
                      <div className="mt-3">
                        <OperationForm
                          url={`/api/v1/orders/${row.orderId}/cancel?role=admin&companyId=${companyId}`}
                          label="Batalkan pesanan"
                          confirm="Batalkan pesanan dan lepaskan reservasi saldo escrow?"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
