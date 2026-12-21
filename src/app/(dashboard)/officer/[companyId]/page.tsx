import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileText,
  Leaf,
  Package,
  Users,
} from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { officerContext, officerSummaryData } from '@/features/officer/data';

export default async function OfficerHomePage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const { contracts, contractProgress, reports, trades, insights } =
    await officerSummaryData(scope);

  const root = `/officer/${companyId}`;
  const uniqueFarmers = new Set(contracts.map((c) => c.farmerId)).size;
  const pendingReports = reports.filter(
    ({ report }) => report.status === 'SUBMITTED',
  );
  const pendingApprovals = trades.filter(
    ({ request }) => request.status === 'PENDING_APPROVAL',
  );
  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');
  const avgProgress = activeContracts.length
    ? Math.round(
        activeContracts.reduce(
          (sum, c) => sum + (contractProgress.get(c.id) ?? 0),
          0,
        ) / activeContracts.length,
      )
    : 0;

  const upcomingHarvests = [...activeContracts]
    .sort((a, b) => a.harvest.localeCompare(b.harvest))
    .slice(0, 2);

  const kpiCards = [
    {
      label: 'Petani Binaan',
      value: String(uniqueFarmers),
      tone: 'tone-green',
      icon: Users,
      href: `${root}/farmers`,
    },
    {
      label: 'Laporan Menunggu Verifikasi',
      value: String(pendingReports.length),
      tone: 'tone-blue',
      icon: ClipboardCheck,
      href: `${root}/verifications`,
    },
    {
      label: 'Pengadaan Menunggu Persetujuan',
      value: String(pendingApprovals.length),
      tone: 'tone-amber',
      icon: Package,
      href: `${root}/approvals`,
    },
    {
      label: 'Jadwal Inspeksi',
      value: String(upcomingHarvests.length),
      tone: 'tone-violet',
      icon: CalendarDays,
      href: `${root}/inspections`,
    },
  ] as const;

  return (
    <>
      <div className="title">
        <div>
          <h1>Ringkasan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau tugas lapangan, hasil survei, dan rekomendasi AI di wilayah
            binaan Anda.
          </p>
        </div>
      </div>

      {/* 4 tonal KPI cards matching Image 1 */}
      <section
        className="officer-metrics"
        aria-label="Ringkasan wilayah binaan"
      >
        {kpiCards.map(({ label, value, tone, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className={`officer-metric ${tone} hover:no-underline`}
          >
            <span className="officer-metric-icon" aria-hidden="true">
              <Icon size={23} strokeWidth={1.9} />
            </span>
            <span className="officer-metric-copy">
              <span>{label}</span>
              <strong className="tabular-nums">{value}</strong>
            </span>
            <span className="officer-metric-foliage" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </Link>
        ))}
      </section>

      {/* Asymmetric 2-column layout matching Image 1 */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
        {/* Left column */}
        <div>
          <section className="panel">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Leaf
                  size={21}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Progress Monitoring Budidaya</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Rata-rata perkembangan lahan binaan aktif.
                  </small>
                </div>
              </div>
              <strong className="text-2xl font-bold text-[#08752a] tabular-nums">
                {avgProgress}%
              </strong>
            </div>
            <div
              className="officer-progress-track mt-3.5 !h-3"
              role="progressbar"
              aria-valuenow={avgProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Rata-rata progress lahan binaan"
            >
              <div
                className="officer-progress-fill"
                style={{ width: `${avgProgress}%` }}
              />
            </div>
          </section>

          <section className="panel">
            <div className="flex items-start gap-2.5">
              <BarChart3
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#08a630]"
              />
              <div>
                <h2>Perkembangan Budidaya Terbaru</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Progress lahan petani binaan.
                </small>
              </div>
            </div>

            {!activeContracts.length ? (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4 text-sm text-[#3b4a58]">
                Belum ada kontrak budidaya aktif di wilayah binaan Anda.
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {activeContracts.slice(0, 3).map((c) => {
                  const pct = contractProgress.get(c.id) ?? 0;
                  return (
                    <li key={c.id}>
                      <Link
                        href={`${root}/contracts/${c.id}`}
                        className="flex flex-wrap items-center gap-3 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-3.5 py-3 hover:bg-[#edf9f0] hover:no-underline"
                      >
                        <div className="min-w-[150px] flex-1">
                          <strong className="block text-sm text-[#101719]">
                            {c.farm} - {c.crop}
                          </strong>
                          <small className="text-xs text-[#3b4a58]">
                            Petani: {c.farmer}
                          </small>
                        </div>
                        <div className="officer-progress-track min-w-[100px]">
                          <div
                            className="officer-progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <strong className="min-w-[38px] text-right text-sm text-[#101719] tabular-nums">
                          {pct}%
                        </strong>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <Package
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Rekomendasi Pengadaan</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Pengadaan sarana produksi menunggu persetujuan.
                  </small>
                </div>
              </div>
              <Link href={`${root}/approvals`} className="text-link text-xs">
                <span>Lihat Semua</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {!pendingApprovals.length ? (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4 text-sm text-[#3b4a58]">
                Belum ada draf pengadaan yang menunggu persetujuan.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {pendingApprovals.slice(0, 3).map(({ request, number }) => {
                  const first = request.items[0];
                  return (
                    <li key={request.id}>
                      <Link
                        href={`${root}/approvals`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-3.5 py-2.5 hover:bg-[#edf9f0] hover:no-underline"
                      >
                        <div className="min-w-0">
                          <strong className="block truncate text-sm text-[#101719]">
                            {first?.name ?? `Pengadaan ${number}`}
                          </strong>
                          <small className="text-xs text-[#3b4a58]">
                            {number} · {money(request.total)}
                          </small>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5">
                          {first && (
                            <span className="rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a] tabular-nums">
                              {first.quantity} {first.unit ?? ''}
                            </span>
                          )}
                          <ChevronRight
                            size={16}
                            aria-hidden="true"
                            className="text-[#3b4a58]"
                          />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right column */}
        <div>
          <section className="panel officer-panel-accent">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <Compass
                  size={21}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Insight AI AgriNara</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Rekomendasi, peringatan, dan potensi risiko berdasarkan
                    analisis data lahan.
                  </small>
                </div>
              </div>
              <Link href={`${root}/ai-insights`} className="text-link text-xs">
                <span>Buka</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {!insights.length ? (
              <div className="mt-4 rounded-xl border border-[#dceee1] bg-white/80 p-4 text-sm text-[#3b4a58]">
                Belum ada insight dari Agen AI. Analisis risiko dan rekomendasi
                otomatis akan tampil di sini setelah agen berjalan.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {insights.slice(0, 2).map((item) => {
                  const isWarn = item.category === 'Peringatan';
                  return (
                    <li key={item.id}>
                      <Link
                        href={`${root}/ai-insights`}
                        className={
                          'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 hover:no-underline ' +
                          (isWarn
                            ? 'border-[#f6d5c5] bg-[#fff7f2]'
                            : 'border-[#cce9d4] bg-white/85')
                        }
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          {isWarn ? (
                            <AlertTriangle
                              size={18}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[#d92d20]"
                            />
                          ) : (
                            <Leaf
                              size={18}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[#0a9b26]"
                            />
                          )}
                          <div className="min-w-0">
                            <strong className="block truncate text-sm text-[#101719]">
                              {item.farmName} ({item.crop})
                            </strong>
                            <p className="mt-0.5 line-clamp-2 text-xs text-[#3b4a58]">
                              {item.summary}
                            </p>
                          </div>
                        </div>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-[#3b4a58]"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <ClipboardCheck
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Laporan Perlu Verifikasi</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Laporan budidaya yang menunggu tindakan.
                  </small>
                </div>
              </div>
              <Link
                href={`${root}/verifications`}
                className="text-link text-xs"
              >
                <span>Lihat Semua</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {!pendingReports.length ? (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4 text-sm text-[#3b4a58]">
                Tidak ada laporan budidaya yang menunggu verifikasi saat ini.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {pendingReports
                  .slice(0, 3)
                  .map(({ report, number, farm }) => (
                    <li key={report.id}>
                      <Link
                        href={`${root}/verifications`}
                        className="flex items-center justify-between gap-2.5 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-3.5 py-2.5 hover:bg-[#edf9f0] hover:no-underline"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <FileText
                            size={16}
                            aria-hidden="true"
                            className="shrink-0 text-[#3b4a58]"
                          />
                          <span className="truncate text-sm text-[#101719]">
                            <strong>
                              {number} ({report.stage})
                            </strong>{' '}
                            <span className="text-[#3b4a58]">· {farm}</span>
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-[#fff1d4] px-2.5 py-0.5 text-xs font-semibold text-[#8a5300]">
                          Menunggu
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <CalendarDays
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#08a630]"
                />
                <div>
                  <h2>Jadwal Inspeksi Terdekat</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Prioritas kunjungan berdasarkan target panen lahan aktif.
                  </small>
                </div>
              </div>
              <Link href={`${root}/inspections`} className="text-link text-xs">
                <span>Lihat Semua</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {!upcomingHarvests.length ? (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4 text-sm text-[#3b4a58]">
                Belum ada jadwal kunjungan lahan aktif tercatat.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {upcomingHarvests.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`${root}/inspections`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-3.5 py-2.5 hover:bg-[#edf9f0] hover:no-underline"
                    >
                      <div className="min-w-0">
                        <strong className="block truncate text-sm text-[#101719]">
                          Inspeksi {c.farm} - {c.crop}
                        </strong>
                        <small className="text-xs text-[#3b4a58]">
                          Petani: {c.farmer} · Target panen{' '}
                          {dateLabel(c.harvest)}
                        </small>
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
          </section>
        </div>
      </div>
    </>
  );
}
