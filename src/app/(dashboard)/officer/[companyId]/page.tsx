import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Info,
  Leaf,
  Package,
  Sprout,
  Users,
} from 'lucide-react';
import { parseInsightSummary } from '@/features/company/ai-summary';
import { dateLabel, money } from '@/features/contracts/model';
import { officerContext, officerSummaryData } from '@/features/officer/data';

type TaskRow = {
  id: string;
  label: string;
  meta: string;
  badge: string;
  badgeClass: string;
  href: string;
};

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
    .slice(0, 3);

  const kpiCards = [
    {
      label: 'Petani Binaan',
      value: String(uniqueFarmers),
      tone: 'tone-green',
      icon: Users,
      href: `${root}/farmers`,
    },
    {
      label: 'Perlu Verifikasi',
      value: String(pendingReports.length),
      tone: 'tone-blue',
      icon: ClipboardCheck,
      href: `${root}/verifications`,
    },
    {
      label: 'Perlu Persetujuan',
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

  const tasks: TaskRow[] = [
    ...pendingReports.slice(0, 2).map(({ report, number, farm }) => ({
      id: `rep-${report.id}`,
      label: `Verifikasi laporan ${number} (${farm})`,
      meta: `Fase ${report.stage} · ${dateLabel(report.createdAt)}`,
      badge: 'Verifikasi',
      badgeClass: 'bg-[#fff1d4] text-[#8a5300]',
      href: `${root}/verifications`,
    })),
    ...pendingApprovals.slice(0, 2).map(({ request, number }) => {
      const first = request.items[0];
      return {
        id: `apr-${request.id}`,
        label: `Persetujuan pengadaan ${first?.name ?? number}`,
        meta: `${number} · ${money(request.total)}`,
        badge: 'Persetujuan',
        badgeClass: 'bg-[#dfedfc] text-[#0061a8]',
        href: `${root}/approvals`,
      };
    }),
    ...upcomingHarvests.slice(0, 2).map((c) => ({
      id: `ins-${c.id}`,
      label: `Inspeksi lahan ${c.farm} (${c.crop})`,
      meta: `${c.farmer} · Target panen ${dateLabel(c.harvest)}`,
      badge: 'Inspeksi',
      badgeClass: 'bg-[#def8e2] text-[#08752a]',
      href: `${root}/inspections`,
    })),
  ].slice(0, 5);

  const thumbSources = ['/images/lahan.webp', '/images/kebun.webp'];

  return (
    <div className="flex flex-col gap-5">
      <section
        className="officer-metrics mb-0!"
        aria-label="Ringkasan wilayah binaan"
      >
        {kpiCards.map(({ label, value, tone, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className={`officer-metric ${tone}`}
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

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.96fr)] lg:items-stretch">
        <div className="flex flex-col gap-5">
          <section className="panel mb-0!">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                  <Sprout size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2>Progress Monitoring Budidaya</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Rata-rata perkembangan lahan binaan aktif.
                  </small>
                </div>
              </div>
              <strong className="shrink-0 text-2xl font-bold text-[#08752a] tabular-nums">
                {avgProgress}%
              </strong>
            </div>

            <div
              className="officer-progress-track mt-4 h-3!"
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

          <section className="panel mb-0! flex flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                  <Leaf size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2>Perkembangan Budidaya Terbaru</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Progres lahan petani binaan di wilayah kerja Anda.
                  </small>
                </div>
              </div>
              <Link
                href={`${root}/monitoring`}
                className="text-link inline-flex shrink-0 items-center gap-1 text-xs"
              >
                <span>Semua</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {!activeContracts.length ? (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f6f9fb] p-4 text-sm text-[#3b4a58]">
                Belum ada kontrak budidaya aktif di wilayah binaan Anda.
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {activeContracts.slice(0, 4).map((c, idx) => {
                  const pct = contractProgress.get(c.id) ?? 0;
                  const thumbSrc = thumbSources[idx % thumbSources.length];
                  return (
                    <li key={c.id}>
                      <Link
                        href={`${root}/contracts/${c.id}`}
                        className="officer-item-link flex items-center gap-3.5 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] p-3 transition hover:border-[#bfe4c8] hover:bg-[#edf9f0]"
                      >
                        <div className="relative h-14 w-18 shrink-0 overflow-hidden rounded-lg border border-[#d6ecdc] bg-[#edf9f0]">
                          <Image
                            src={thumbSrc}
                            alt={`Lahan ${c.farm}`}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <strong className="block truncate text-sm text-[#101719]">
                              {c.farm} - {c.crop}
                            </strong>
                            <ChevronRight
                              size={15}
                              aria-hidden="true"
                              className="shrink-0 text-[#3b4a58]"
                            />
                          </div>
                          <small className="block truncate text-xs text-[#3b4a58]">
                            Petani: {c.farmer}
                          </small>
                          <div className="mt-2 flex items-center gap-2.5">
                            <div className="officer-progress-track h-2!">
                              <div
                                className="officer-progress-fill"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <strong className="min-w-[36px] text-right text-xs font-bold text-[#08752a] tabular-nums">
                              {pct}%
                            </strong>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="panel officer-panel-accent mb-0!">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 text-[#08a630] ring-1 ring-[#cce9d4]">
                  <Compass size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2>Insight AI AgriNara</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Rekomendasi, peringatan, dan potensi risiko berdasarkan
                    analisis data lahan.
                  </small>
                </div>
              </div>
              <Link
                href={`${root}/ai-insights`}
                className="text-link inline-flex shrink-0 items-center gap-1 text-xs"
              >
                <span>Semua</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {!insights.length ? (
              <div className="mt-4 rounded-xl border border-[#dceee1] bg-white/85 p-4 text-sm leading-relaxed text-[#3b4a58]">
                Belum ada insight dari Agen AI. Analisis risiko cuaca dan
                rekomendasi pengadaan akan muncul otomatis setelah agen
                berjalan.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {insights.slice(0, 3).map((item) => {
                  const isWarn = item.category === 'Peringatan';
                  const isInfo = item.category === 'Informasi';
                  const parsed = parseInsightSummary(item.summary, item.status);
                  return (
                    <li key={item.id}>
                      <Link
                        href={`${root}/ai-insights`}
                        className={
                          'officer-item-link flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition ' +
                          (isWarn
                            ? 'border-[#f6d5c5] bg-[#fff7f2] hover:border-[#efb99d]'
                            : 'border-[#cce9d4] bg-white/95 hover:border-[#9ed9ad]')
                        }
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            className={
                              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ' +
                              (isWarn
                                ? 'bg-[#fee2e2] text-[#d92d20]'
                                : isInfo
                                  ? 'bg-[#dfedfc] text-[#0061a8]'
                                  : 'bg-[#def8e2] text-[#0a9b26]')
                            }
                          >
                            {isWarn ? (
                              <AlertTriangle size={16} aria-hidden="true" />
                            ) : isInfo ? (
                              <Info size={16} aria-hidden="true" />
                            ) : (
                              <Leaf size={16} aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <strong className="block truncate text-sm text-[#101719]">
                              {parsed.title}
                            </strong>
                            <p className="mt-0.5 line-clamp-2 text-xs text-[#3b4a58]">
                              {parsed.body}
                            </p>
                            <small className="mt-1 block truncate text-[11px] font-medium text-[#526270]">
                              {item.farmName} ({item.crop})
                            </small>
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

          <section className="panel mb-0! flex flex-1 flex-col">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                  <CheckSquare size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2>Tugas &amp; Aktivitas Hari Ini</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Antrean verifikasi, persetujuan pengadaan, dan inspeksi.
                  </small>
                </div>
              </div>
              <span className="rounded-full bg-[#edf3ef] px-2.5 py-0.5 text-xs font-semibold text-[#3b4a58] tabular-nums">
                {tasks.length} tugas
              </span>
            </div>

            {!tasks.length ? (
              <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f6f9fb] p-4 text-sm text-[#3b4a58]">
                Semua antrean verifikasi, persetujuan, dan jadwal inspeksi sudah
                tertangani.
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-[#edf2f7]">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={task.href}
                      className="officer-item-link flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition hover:bg-[#f4f9f5]"
                    >
                      <span className="flex min-w-0 items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1 h-4 w-4 shrink-0 rounded-[5px] border-2 border-[#b9cdbf] bg-white"
                        />
                        <span className="min-w-0">
                          <strong className="block truncate text-sm font-semibold text-[#101719]">
                            {task.label}
                          </strong>
                          <small className="block truncate text-xs text-[#3b4a58]">
                            {task.meta}
                          </small>
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${task.badgeClass}`}
                      >
                        {task.badge}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
