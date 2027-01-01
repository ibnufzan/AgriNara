import { Suspense } from 'react';
import Link from 'next/link';
import { DashboardRouteLoading } from '@/components/dashboard-route-loading';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudRain,
  Compass,
  Droplets,
  FileText,
  Leaf,
  Maximize2,
  Plus,
  ShieldAlert,
  Sprout,
  Sun,
  Ticket,
  Wallet,
  Wind,
} from 'lucide-react';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import {
  farmerContext,
  farmerDashboardData,
  farmerWeatherForecast,
} from '@/features/farmer/data';
import { FarmerFarmPicker } from '@/features/farmer/ui';

function WeatherIcon({ code, size = 20 }: { code: number; size?: number }) {
  if (code === 0)
    return <Sun size={size} aria-hidden="true" className="text-[#cf8100]" />;
  if (code <= 3)
    return <Cloud size={size} aria-hidden="true" className="text-[#3b4a58]" />;
  return (
    <CloudRain size={size} aria-hidden="true" className="text-[#007bcf]" />
  );
}

const timeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

async function FarmerHomeContent({
  requestedId,
}: {
  requestedId?: string;
}) {
  const { scope } = await farmerContext();
  const data = await farmerDashboardData(scope);
  const {
    contracts,
    reports,
    trades,
    planRows,
    agentRows,
    notifications,
    latestPhoto,
    contractProgress,
    escrowTotals,
  } = data;

  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');
  const selectedContract =
    contracts.find((c) => c.id === requestedId) ??
    activeContracts[0] ??
    contracts[0] ??
    null;

  const root = '/farmer/dashboard';
  const progress = selectedContract
    ? contractProgress.get(selectedContract.id)
    : null;

  const activeVouchers = trades.filter(
    ({ order }) =>
      order &&
      ['CONFIRMED', 'PREPARING', 'READY', 'HANDED_OVER'].includes(order.status),
  );
  const primaryVoucher = activeVouchers[0] ?? null;

  const selectedPlan = selectedContract
    ? planRows.find((p) => p.plan.contractId === selectedContract.id) ??
      planRows[0]
    : planRows[0];
  const scheduleLines = selectedPlan
    ? selectedPlan.plan.activities
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const recommendations: Array<{
    key: string;
    title: string;
    detail: string;
    badge: string;
    tone: string;
    iconTone: string;
    href: string;
  }> = [];

  for (const run of agentRows.slice(0, 2)) {
    if (run.resultSummary) {
      recommendations.push({
        key: 'agent-' + run.id,
        title: 'Analisis Agen AgriNara',
        detail: run.resultSummary,
        badge:
          run.status === 'WAITING_APPROVAL' ? 'Perlu Persetujuan' : 'Disarankan',
        tone:
          run.status === 'WAITING_APPROVAL'
            ? 'bg-[#fff1d4] text-[#8a5300]'
            : 'bg-[#def8e2] text-[#08752a]',
        iconTone: 'bg-[#def8e2] text-[#0a9b26]',
        href: root + '/reports',
      });
    }
  }

  for (const trade of trades
    .filter(({ request }) => request.status === 'PENDING_APPROVAL')
    .slice(0, 1)) {
    const firstItem = trade.request.items[0];
    recommendations.push({
      key: 'proc-' + trade.request.id,
      title: 'Pengadaan sarana produksi',
      detail: firstItem
        ? `${firstItem.name ?? 'Sarana produksi'} (${firstItem.quantity} ${firstItem.unit ?? ''})`
        : trade.request.rationale,
      badge: 'Perlu Persetujuan',
      tone: 'bg-[#fff1d4] text-[#8a5300]',
      iconTone: 'bg-[#def8e2] text-[#0a9b26]',
      href: root + '/vouchers',
    });
  }

  const revisionCount = reports.filter(
    ({ report }) => report.status === 'REVISION_REQUESTED',
  ).length;
  if (revisionCount > 0) {
    recommendations.push({
      key: 'report-rev',
      title: 'Perbaikan laporan budidaya',
      detail: `${revisionCount} laporan diminta revisi oleh petugas lapangan.`,
      badge: 'Perhatian',
      tone: 'bg-[#fee2e2] text-[#9e351c]',
      iconTone: 'bg-[#fff1d4] text-[#cf8100]',
      href: root + '/reports',
    });
  }

  const recentActivities: Array<{
    id: string;
    title: string;
    meta: string;
    href: string;
  }> = [
    ...notifications.slice(0, 3).map((n) => ({
      id: 'ntf-' + n.id,
      title: n.title,
      meta: timeFmt.format(n.createdAt) + ' WIB',
      href: n.href,
    })),
    ...reports.slice(0, 3).map(({ report, farm }) => ({
      id: 'rep-' + report.id,
      title: `Laporan ${report.stage}`,
      meta: `${farm} · ${timeFmt.format(report.createdAt)} WIB`,
      href: root + '/reports',
    })),
  ].slice(0, 3);

  const kpiCards = [
    {
      label: 'Kontrak Aktif',
      value: String(activeContracts.length),
      tone: 'tone-green',
      icon: FileText,
      href: root + '/contracts',
    },
    {
      label: 'Luas Lahan',
      value: selectedContract
        ? `${Number(selectedContract.area).toLocaleString('id-ID')} Ha`
        : '-',
      tone: 'tone-blue',
      icon: Maximize2,
      href: root + '/contracts',
    },
    {
      label: 'Komoditas',
      value: selectedContract?.crop ?? 'Belum ada',
      tone: 'tone-amber',
      icon: Leaf,
      href: root + '/schedule',
    },
    {
      label: 'Fase Budidaya',
      value: progress?.phaseLabel ?? 'Belum ada',
      tone: 'tone-violet',
      icon: Sprout,
      href: root + '/schedule',
    },
  ] as const;

  const farmOptions = contracts.map((c) => ({
    contractId: c.id,
    label: `${c.farm} - ${c.crop}`,
  }));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Suspense>
          <FarmerFarmPicker farms={farmOptions} />
        </Suspense>
        <Link
          href={`${root}/reports?create=1`}
          className="primary min-h-[42px] hover:no-underline"
        >
          <Plus size={17} aria-hidden="true" />
          <span>Buat Laporan</span>
        </Link>
      </div>

      {/* Exact 4-tone KPI cards matching company.css & Image 1 */}
      <section
        className="farmer-metrics"
        aria-label="Ringkasan lahan dan kontrak"
      >
        {kpiCards.map(({ label, value, tone, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className={`farmer-metric ${tone} hover:no-underline`}
          >
            <span className="farmer-metric-icon" aria-hidden="true">
              <Icon size={25} strokeWidth={1.9} />
            </span>
            <span className="farmer-metric-copy">
              <span>{label}</span>
              <strong className="tabular-nums">{value}</strong>
            </span>
            <span className="farmer-metric-foliage" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </Link>
        ))}
      </section>

      {/* Row 2: Perkembangan Budidaya + Rekomendasi AI AgriNara */}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
        <section className="panel flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-2.5">
              <Sprout
                size={22}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#08a630]"
              />
              <div>
                <h2>Perkembangan Budidaya</h2>
                <small className="mt-0.5">
                  Progres budidaya pada lahan kemitraan Anda.
                </small>
              </div>
            </div>

            {selectedContract && progress ? (
              <div
                className={
                  'mt-4 grid gap-4 ' +
                  (latestPhoto
                    ? 'sm:grid-cols-[176px_minmax(0,1fr)] sm:items-center'
                    : '')
                }
              >
                {latestPhoto && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={latestPhoto}
                    alt={`Kondisi lahan ${selectedContract.farm}`}
                    className="h-32 w-full rounded-xl border border-[#dce5f0] object-cover"
                  />
                )}

                <div className="min-w-0 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-[#101719]">
                      {selectedContract.farm} - {selectedContract.crop}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#3b4a58]">
                      Fase:{' '}
                      <strong className="text-[#101719]">
                        {progress.phaseLabel}
                      </strong>{' '}
                      · Usia:{' '}
                      <span className="tabular-nums">
                        {progress.daysElapsed} hari
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="farmer-progress-track"
                      role="progressbar"
                      aria-valuenow={progress.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Persentase progres masa tanam"
                    >
                      <div
                        className="farmer-progress-fill"
                        style={{ width: `${progress.progressPercent}%` }}
                      />
                    </div>
                    <strong className="text-sm text-[#101719] tabular-nums">
                      {progress.progressPercent}%
                    </strong>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-[#dce5f0] bg-[#edf9f0] px-3 py-2">
                      <small className="text-xs">Estimasi Panen</small>
                      <strong className="mt-0.5 block text-sm text-[#101719]">
                        {dateLabel(selectedContract.harvest)}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-[#dce5f0] bg-[#edf9f0] px-3 py-2">
                      <small className="text-xs">Target Hasil</small>
                      <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
                        {Number(selectedContract.target).toLocaleString('id-ID')}{' '}
                        {selectedContract.unit}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4 text-sm text-[#3b4a58]">
                Belum ada kontrak aktif. Setelah kontrak disetujui dan
                diaktifkan perusahaan, progres budidaya tampil di sini.
              </div>
            )}
          </div>
        </section>

        <section className="panel farmer-panel-accent flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <Compass
                  size={22}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Rekomendasi AI AgriNara</h2>
                  <small className="mt-0.5">
                    Saran tindakan berdasarkan kondisi lahan Anda.
                  </small>
                </div>
              </div>
              {!agentRows.length && (
                <span className="inline-flex rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[#3b4a58]">
                  Konteks lahan
                </span>
              )}
            </div>

            {recommendations.length === 0 ? (
              <div className="mt-4 rounded-xl border border-[#dceee1] bg-white/80 p-4 text-sm text-[#3b4a58]">
                Belum ada rekomendasi AI. Rekomendasi akan muncul otomatis
                setelah kontrak aktif, laporan budidaya, atau analisis agen AI
                tersedia.
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {recommendations.slice(0, 3).map((rec) => (
                  <li key={rec.key}>
                    <Link
                      href={rec.href}
                      className="flex min-h-[58px] items-center justify-between gap-3 rounded-xl border border-[#dceee1] bg-white/85 px-3 py-2.5 transition-colors hover:bg-white hover:no-underline"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${rec.iconTone}`}
                        >
                          <ShieldAlert size={16} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <strong className="block truncate text-sm text-[#101719]">
                            {rec.title}
                          </strong>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[#3b4a58]">
                            {rec.detail}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${rec.tone}`}
                        >
                          {rec.badge}
                        </span>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="text-[#3b4a58]"
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Row 3: Modal Kemitraan + Voucher */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Wallet
                size={21}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#08a630]"
              />
              <div>
                <h2>Modal Kemitraan</h2>
                <small className="mt-0.5">
                  Alokasi modal virtual dari perusahaan.
                </small>
              </div>
            </div>
            <span className="inline-flex rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a]">
              {activeContracts.length > 0 ? 'Aktif' : 'Belum aktif'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#dceee1] bg-[#edf9f0] p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                <Wallet size={18} aria-hidden="true" />
              </span>
              <div>
                <small>Total Modal</small>
                <strong className="block text-lg text-[#101719] tabular-nums">
                  {money(escrowTotals.allocated)}
                </strong>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:border-l sm:border-[#cce5d2] sm:pl-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                <CheckCircle2 size={18} aria-hidden="true" />
              </span>
              <div>
                <small>Tersalurkan</small>
                <strong className="block text-lg text-[#101719] tabular-nums">
                  {money(escrowTotals.disbursed)}
                </strong>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[#3b4a58]">
            <span>
              Tersedia:{' '}
              <strong className="text-[#101719] tabular-nums">
                {money(escrowTotals.available)}
              </strong>{' '}
              · Dicadangkan:{' '}
              <strong className="text-[#101719] tabular-nums">
                {money(escrowTotals.reserved)}
              </strong>
            </span>
            <Link href={root + '/escrow'} className="text-link text-xs">
              Rincian modal
            </Link>
          </div>
        </section>

        <section className="panel">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Ticket
                size={21}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#08a630]"
              />
              <div>
                <h2>Voucher</h2>
                <small className="mt-0.5">
                  Voucher pengambilan produk di kios mitra.
                </small>
              </div>
            </div>
            <span className="inline-flex rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a] tabular-nums">
              Tersedia: {activeVouchers.length}
            </span>
          </div>

          {primaryVoucher && primaryVoucher.order ? (
            <Link
              href={root + '/vouchers'}
              className="mt-4 flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-[#cce5d2] bg-[#edf9f0] px-4 py-3 transition-colors hover:bg-[#def8e2] hover:no-underline"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0a9b26]">
                  <Ticket size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <strong className="block truncate text-sm text-[#101719]">
                    {primaryVoucher.request.items[0]?.name ??
                      `Voucher ${primaryVoucher.number}`}
                  </strong>
                  <small className="truncate">
                    {primaryVoucher.supplier} ·{' '}
                    {money(primaryVoucher.request.total)}
                  </small>
                </div>
              </div>
              <ChevronRight
                size={18}
                aria-hidden="true"
                className="shrink-0 text-[#101719]"
              />
            </Link>
          ) : (
            <div className="mt-4 flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-4 py-3 text-xs text-[#3b4a58]">
              <span>
                Belum ada voucher aktif. Voucher terbit setelah pengadaan
                disetujui dan dikonfirmasi kios.
              </span>
              <Link
                href={root + '/vouchers'}
                className="text-link shrink-0 text-xs"
              >
                Buka
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Row 4: Aktivitas Terbaru + Jadwal Budidaya + Kondisi Cuaca Lahan */}
      <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch">
        <section className="panel flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-2.5">
              <Activity
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#08a630]"
              />
              <div>
                <h2>Aktivitas Terbaru</h2>
                <small className="mt-0.5">
                  Riwayat kegiatan dan informasi penting.
                </small>
              </div>
            </div>

            {!recentActivities.length ? (
              <p className="hint">Belum ada aktivitas tercatat.</p>
            ) : (
              <ol className="relative ml-2 mt-4 space-y-3.5 border-l-2 border-[#dce5f0] pl-5">
                {recentActivities.map((act) => (
                  <li key={act.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#28a141]"
                    />
                    <Link
                      href={act.href}
                      className="block text-sm font-medium text-[#101719] hover:underline"
                    >
                      {act.title}
                    </Link>
                    <small className="mt-0.5 text-xs">{act.meta}</small>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <Link
            href={root + '/history'}
            className="text-link mt-4 min-h-[40px] justify-center border-t border-[#dce5f0] pt-3 text-sm"
          >
            <span>Lihat Semua Aktivitas</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>

        <section className="panel flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-2.5">
              <CalendarDays
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#08a630]"
              />
              <div>
                <h2>Jadwal Budidaya</h2>
                <small className="mt-0.5">
                  Rencana kegiatan budidaya Anda.
                </small>
              </div>
            </div>

            {!scheduleLines.length ? (
              <p className="hint">
                Rencana kegiatan akan muncul setelah kontrak budidaya aktif.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#dce5f0]">
                {scheduleLines.map((line, idx) => (
                  <li key={idx}>
                    <Link
                      href={root + '/schedule'}
                      className="flex min-h-[56px] items-center justify-between gap-3 py-2.5 hover:bg-[#f4f8fb] hover:no-underline"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-[#def8e2] text-xs font-bold text-[#08752a] tabular-nums">
                          T{idx + 1}
                        </span>
                        <span className="line-clamp-2 text-sm font-medium text-[#101719]">
                          {line}
                        </span>
                      </div>
                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                        className="shrink-0 text-[#3b4a58]"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            href={root + '/schedule'}
            className="text-link mt-4 min-h-[40px] justify-center border-t border-[#dce5f0] pt-3 text-sm"
          >
            <span>Buka Jadwal Budidaya</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>

        {selectedContract ? (
          <Suspense
            fallback={
              <FarmerWeatherSkeleton
                statusLabel={statusNames[selectedContract.status]}
              />
            }
          >
            <FarmerWeatherCard
              companyId={selectedContract.companyId}
              farmId={selectedContract.farmId}
              statusLabel={statusNames[selectedContract.status]}
            />
          </Suspense>
        ) : (
          <section className="panel flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-2.5">
                <Cloud
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Kondisi Cuaca Lahan</h2>
                  <small className="mt-0.5">
                    Prakiraan cuaca di lokasi lahan Anda.
                  </small>
                </div>
              </div>
              <p className="hint">
                Prakiraan cuaca otomatis tampil ketika koordinat lahan aktif
                tersedia dan layanan Open-Meteo dapat dijangkau.
              </p>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function FarmerWeatherSkeleton({ statusLabel }: { statusLabel: string }) {
  return (
    <section
      className="panel flex flex-col justify-between"
      aria-busy="true"
      aria-label="Memuat prakiraan cuaca"
    >
      <div>
        <div className="flex items-start gap-2.5">
          <Cloud
            size={20}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[#08a630]"
          />
          <div>
            <h2>Kondisi Cuaca Lahan</h2>
            <small className="mt-0.5">Memuat prakiraan cuaca...</small>
          </div>
        </div>
        <div className="mt-4 h-24 animate-pulse rounded-xl border border-[#dce5f0] bg-[#eaf5fc]" />
        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-16 animate-pulse rounded-xl border border-[#dce5f0] bg-[#f4f8fb]"
            />
          ))}
        </div>
      </div>
      <small className="mt-3 border-t border-[#dce5f0] pt-2 text-xs">
        Status kontrak: {statusLabel}
      </small>
    </section>
  );
}

async function FarmerWeatherCard({
  companyId,
  farmId,
  statusLabel,
}: {
  companyId: string;
  farmId: string;
  statusLabel: string;
}) {
  const weather = await farmerWeatherForecast(companyId, farmId);
  return (
    <section className="panel flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-2.5">
          <Cloud
            size={20}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[#08a630]"
          />
          <div>
            <h2>Kondisi Cuaca Lahan</h2>
            <small className="mt-0.5">
              {weather
                ? `Prakiraan Open-Meteo · ${weather.farmName}`
                : 'Prakiraan cuaca di lokasi lahan Anda.'}
            </small>
          </div>
        </div>

        {weather ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#dce5f0] bg-[#eaf5fc] p-3.5">
              <div className="flex items-center gap-2.5">
                <WeatherIcon code={weather.conditionCode} size={30} />
                <div>
                  <small>{weather.conditionLabel}</small>
                  <strong className="block text-2xl text-[#101719] tabular-nums">
                    {weather.temperature}°C
                  </strong>
                </div>
              </div>
              <dl className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-1">
                  <dt className="flex items-center gap-1 !mb-0">
                    <Droplets size={12} aria-hidden="true" />
                    Kelembapan
                  </dt>
                  <dd className="tabular-nums">{weather.humidity}%</dd>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <dt className="flex items-center gap-1 !mb-0">
                    <Wind size={12} aria-hidden="true" />
                    Angin
                  </dt>
                  <dd className="tabular-nums">{weather.windSpeed} km/j</dd>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <dt className="flex items-center gap-1 !mb-0">
                    <CloudRain size={12} aria-hidden="true" />
                    Hujan
                  </dt>
                  <dd>{weather.rainChanceLabel}</dd>
                </div>
              </dl>
            </div>

            {weather.rainChanceLabel !== 'Rendah' && (
              <p className="mt-2.5 rounded-xl border border-[#cfe3f7] bg-[#dfedfc] px-3 py-2 text-xs text-[#0061a8]">
                Waspada potensi hujan {weather.rainChanceLabel.toLowerCase()} (
                {weather.rainProbability}%). Atur jadwal penyemprotan.
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-1.5 text-center sm:grid-cols-5">
              {weather.days.map((day) => (
                <div
                  key={day.date}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#dce5f0] bg-white px-1 py-2"
                >
                  <span className="truncate text-[11px] font-medium text-[#3b4a58]">
                    {day.label}
                  </span>
                  <WeatherIcon code={day.code} size={16} />
                  <strong className="text-xs text-[#101719] tabular-nums">
                    {day.maxTemp}°C
                  </strong>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="hint">
            Prakiraan cuaca otomatis tampil ketika koordinat lahan aktif
            tersedia dan layanan Open-Meteo dapat dijangkau.
          </p>
        )}
      </div>
      <small className="mt-3 border-t border-[#dce5f0] pt-2 text-xs">
        Status kontrak: {statusLabel}
      </small>
    </section>
  );
}

export default async function FarmerHomePage({
  searchParams,
}: {
  searchParams: Promise<{ contract?: string }>;
}) {
  const { contract } = await searchParams;
  return (
    <Suspense fallback={<DashboardRouteLoading />}>
      <FarmerHomeContent requestedId={contract} />
    </Suspense>
  );
}
