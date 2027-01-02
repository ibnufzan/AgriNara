import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BarChart3,
  ChevronRight,
  Coins,
  FileText,
  HardHat,
  Leaf,
  LockKeyhole,
  MapPin,
  Maximize2,
  Package,
  Receipt,
  Sparkles,
  Store,
  UsersRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { CompanyLazyMap } from '@/features/company/map-lazy';
import { parseInsightSummary } from '@/features/company/ai-summary';
import { companyDashboard } from '@/features/company/data';
import {
  actionNames,
  dateLabel,
  money,
  type Action,
} from '@/features/contracts/model';
import { requireCompany } from '@/server/auth/route-access';

const stageColors = ['#229648', '#f4b429', '#2589d8', '#c3ced9'];
const months = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  timeZone: 'Asia/Jakarta',
});
const timeFmt = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

const orderStatus: Record<string, { label: string; tone: string }> = {
  PENDING_APPROVAL: { label: 'Menunggu Persetujuan', tone: 'amber' },
  REVISION_REQUESTED: { label: 'Perlu Revisi', tone: 'amber' },
  APPROVED: { label: 'Disetujui', tone: 'blue' },
  CREATED: { label: 'Diproses Kios', tone: 'blue' },
  CONFIRMED: { label: 'Diproses Kios', tone: 'blue' },
  PREPARING: { label: 'Disiapkan Kios', tone: 'blue' },
  READY: { label: 'Siap Diambil', tone: 'green' },
  HANDED_OVER: { label: 'Diserahkan', tone: 'green' },
};

const aiStatusBadge: Record<string, { label: string; tone: string }> = {
  WAITING_APPROVAL: { label: 'Perlu Persetujuan', tone: 'amber' },
  REVISION_REQUIRED: { label: 'Perlu Revisi', tone: 'amber' },
  PLANNING: { label: 'Disarankan', tone: 'blue' },
  ANALYZING: { label: 'Dianalisis', tone: 'blue' },
  WAITING_VERIFICATION: { label: 'Verifikasi', tone: 'blue' },
  FAILED: { label: 'Peringatan', tone: 'red' },
  REJECTED: { label: 'Ditolak', tone: 'red' },
  COMPLETED: { label: 'Selesai', tone: 'green' },
  APPROVED: { label: 'Disetujui', tone: 'green' },
};

function Card({
  icon: Icon,
  title,
  subtitle,
  action,
  children,
  accent = false,
  className = '',
  id,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
  accent?: boolean;
  className?: string;
  id?: string;
}) {
  return (
    <section
      className={`company-card company-overview-card${accent ? ' company-card-accent' : ''}${className ? ` ${className}` : ''}`}
      id={id}
    >
      <div className="company-card-heading">
        <div className="company-card-heading-left">
          <Icon size={22} aria-hidden="true" />
          <div className="min-w-0">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="company-more company-more-center">
      {children}
      <ArrowRight size={15} aria-hidden="true" />
    </Link>
  );
}

export default async function Dashboard({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId, companyName } = await requireCompany(
    companyId,
    'COMPANY_ADMIN',
  );
  const dashboard = await companyDashboard(companyId, userId);
  const { stats, stages, capital, parcels, runs, trade, inbox, events } =
    dashboard;

  const root = '/company/' + companyId;
  const operations = root + '/operations?view=procurement';

  const metrics = [
    {
      label: 'Kontrak Aktif',
      icon: FileText,
      value: stats.active,
      tone: 'green',
      href: '/contracts?status=ACTIVE',
      isCount: true,
    },
    {
      label: 'Petani Mitra',
      icon: UsersRound,
      value: stats.farmers,
      tone: 'blue',
      href: '/partners?view=farmers',
      isCount: true,
    },
    {
      label: 'Petugas Lapangan',
      icon: HardHat,
      value: stats.officers,
      tone: 'amber',
      href: '/partners?view=officers',
      isCount: true,
    },
    {
      label: 'Kios Mitra',
      icon: Store,
      value: stats.suppliers,
      tone: 'violet',
      href: '/partners?view=suppliers',
      isCount: true,
    },
    {
      label: 'Total Modal Virtual',
      icon: Coins,
      value: money(stats.allocated),
      tone: 'green',
      href: '/escrow',
      isCount: false,
    },
    {
      label: 'Modal Tersedia',
      icon: Wallet,
      value: money(stats.available),
      tone: 'green',
      href: '/escrow',
      isCount: false,
    },
    {
      label: 'Dicadangkan',
      icon: LockKeyhole,
      value: money(stats.reserved),
      tone: 'amber',
      href: '/escrow',
      isCount: false,
    },
    {
      label: 'Tersalurkan',
      icon: Receipt,
      value: money(stats.disbursed),
      tone: 'blue',
      href: '/escrow',
      isCount: false,
    },
  ] as const;

  const count = stages.reduce((total, item) => total + item.total, 0);
  const chartStages =
    stages.length > 4
      ? [
          ...stages.slice(0, 3),
          {
            stage: 'Lainnya',
            total: stages.slice(3).reduce((n, row) => n + row.total, 0),
          },
        ]
      : stages;
  let offset = 0;
  const segments = chartStages.map((item, index) => {
    const start = offset;
    offset += (item.total / Math.max(1, count)) * 100;
    return `${stageColors[index]} ${start}% ${offset}%`;
  });

  const peak = Math.max(
    0,
    ...capital.map((row) => Number(row.reserved) + Number(row.disbursed)),
  );
  const scale = Math.max(1, Math.ceil(peak / 4));
  const barHeight = (amount: string) =>
    `${(Number(amount) / (scale * 4)) * 100}%`;

  const activeTrade = trade
    .filter(({ request, order }) =>
      Object.hasOwn(orderStatus, order?.status ?? request.status),
    )
    .slice(0, 3);

  const mapMarkers = parcels
    .filter(
      (farm) =>
        Number.isFinite(Number(farm.latitude)) &&
        Number.isFinite(Number(farm.longitude)),
    )
    .map((farm) => ({
      id: farm.id,
      name: farm.name,
      latitude: Number(farm.latitude),
      longitude: Number(farm.longitude),
      subtitle: farm.address,
      href: `${root}/operations?view=monitoring&farm=${farm.id}`,
    }));

  const recentRuns = runs?.slice(0, 2) ?? [];
  const aiSubtitle = recentRuns.length
    ? `${recentRuns.length} rekomendasi & analisis terbaru untuk ditinjau.`
    : 'Rekomendasi dan hasil analisis Agentic AI.';

  return (
    <>
      <div className="company-welcome">
        <div>
          <h1>
            Selamat Datang, {companyName}!
          </h1>
          <p>
            Pantau pelaksanaan kemitraan, perkembangan budidaya, dan rekomendasi
            AI dalam satu dashboard.
          </p>
        </div>
      </div>

      {/* 8 KPI Cards (4x2 grid) matching reference */}
      <section className="company-metrics" aria-label="Ringkasan perusahaan">
        {metrics.map(({ label, icon: Icon, value, tone, href, isCount }) => (
          <Link
            key={label}
            className={`company-metric tone-${tone}${isCount ? ' company-metric-count' : ' company-metric-money'}`}
            href={root + href}
          >
            <span className="company-metric-icon">
              <Icon size={isCount ? 25 : 22} aria-hidden="true" />
            </span>
            <span className="company-metric-copy">
              <span>{label}</span>
              <strong>{value}</strong>
            </span>
            {isCount && (
              <span className="company-metric-foliage" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            )}
          </Link>
        ))}
      </section>

      {/* 6 Analytical & Operational Widgets (3x2 grid) matching reference */}
      <div className="company-widgets">
        {/* 1. Perkembangan Budidaya */}
        <Card
          icon={Leaf}
          title="Perkembangan Budidaya"
          subtitle="Status lahan petani mitra berdasarkan fase budidaya."
        >
          <div className="company-stage">
            <div
              className="company-donut"
              style={
                count
                  ? { background: `conic-gradient(${segments.join(', ')})` }
                  : undefined
              }
            >
              <div>
                <b>{count}</b>
                <span>Lahan</span>
              </div>
            </div>
            {count ? (
              <ul className="company-stage-legend">
                {chartStages.map(({ stage, total }, i) => (
                  <li key={stage}>
                    <i
                      style={{ background: stageColors[i] }}
                      aria-hidden="true"
                    />
                    <span>{stage}</span>
                    <strong>
                      {total} lahan ({Math.round((total / count) * 100)}%)
                    </strong>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="company-empty-inline">
                <p>Belum ada lahan aktif.</p>
                <Link href={root + '/partners?view=farmers'}>Kelola lahan</Link>
              </div>
            )}
          </div>
        </Card>

        {/* 2. Tren Penggunaan Modal */}
        <Card
          icon={BarChart3}
          title="Tren Penggunaan Modal"
          subtitle="Realisasi penggunaan modal kemitraan."
        >
          <div className="company-chart">
            <div className="company-axis" aria-hidden="true">
              {[4, 3, 2, 1, 0].map((n) => (
                <span key={n}>
                  {peak
                    ? Intl.NumberFormat('id-ID', {
                        notation: 'compact',
                        maximumFractionDigits: 1,
                      }).format(scale * n)
                    : n === 0
                      ? '0'
                      : '—'}
                </span>
              ))}
            </div>
            <div className="company-chart-plot">
              {capital.map((row) => {
                const month = months.format(
                  new Date(row.month + '-01T00:00:00+07:00'),
                );
                const description = `${month}, dicadangkan ${money(row.reserved)}, tersalurkan ${money(row.disbursed)}`;
                return (
                  <div
                    key={row.month}
                    className="company-chart-column"
                    title={description}
                  >
                    <span className="sr-only">{description}</span>
                    <div className="company-chart-stack" aria-hidden="true">
                      <i style={{ height: barHeight(row.disbursed) }} />
                      <i style={{ height: barHeight(row.reserved) }} />
                    </div>
                    <span aria-hidden="true" className="text-[#3b4a58]">
                      {month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="company-chart-legend">
            <span>Tersalurkan</span>
            <span>Dicadangkan</span>
          </div>
        </Card>

        {/* 3. Insight AI AgriNara (spans 2 rows on col 3) */}
        <Card
          icon={Sparkles}
          title="Insight AI AgriNara"
          subtitle={aiSubtitle}
          accent
          className="company-widget-ai"
        >
          {recentRuns.length ? (
            <ul className="company-ai-pills">
              {recentRuns.map((run) => {
                const badge = aiStatusBadge[run.status] ?? {
                  label: 'Tinjau',
                  tone: 'blue',
                };
                const insight = parseInsightSummary(
                  run.resultSummary,
                  run.status,
                );
                return (
                  <li key={run.id}>
                    <Link
                      href={root + '/activity?run=' + run.id}
                      className="company-ai-card"
                    >
                      <span className="company-ai-card-head">
                        <span
                          className="company-ai-pill-icon"
                          aria-hidden="true"
                        >
                          <Leaf size={15} />
                        </span>
                        <span
                          className={`company-status company-status-${badge.tone} shrink-0`}
                        >
                          {badge.label}
                        </span>
                      </span>

                      <span className="company-ai-card-body">
                        <strong className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#101719]">
                          {insight.title}
                        </strong>
                        <span className="mt-1 line-clamp-3 block text-xs font-normal leading-relaxed text-[#4b5c69]">
                          {insight.body}
                        </span>
                      </span>

                      <span className="company-ai-card-foot">
                        <time
                          dateTime={run.createdAt.toISOString()}
                          className="text-[11px] text-[#526575]"
                        >
                          {dateLabel(run.createdAt)}
                        </time>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#08752a]">
                          Lihat detail
                          <ChevronRight size={13} aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="company-insight-empty">
              <Sparkles size={22} aria-hidden="true" />
              <strong>
                {runs ? 'Belum ada aktivitas AI' : 'Riwayat AI belum tersedia'}
              </strong>
              <p>Hasil analisis dan rekomendasi AI akan muncul di sini.</p>
            </div>
          )}
          <More href={root + '/activity'}>Lihat Semua Rekomendasi</More>
        </Card>

        {/* 4. Pengadaan Aktif (under Perkembangan Budidaya) */}
        <Card
          icon={Package}
          title="Pengadaan Aktif"
          subtitle="Status proses pengadaan kebutuhan pertanian."
          action={
            <Link href={operations} className="company-chip-link">
              Lihat Semua
            </Link>
          }
        >
          {activeTrade.length ? (
            <ul className="company-procurement-rows">
              {activeTrade.map(({ request, order, supplier }) => {
                const badge = orderStatus[order?.status ?? request.status];
                const first = request.items[0];
                return (
                  <li key={request.id}>
                    <Link href={operations + '#pengadaan-' + request.id}>
                      <span
                        className="company-procurement-icon"
                        aria-hidden="true"
                      >
                        <Package size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-xs font-bold text-[#101719]">
                          {first?.name ?? 'Pengadaan budidaya'}
                        </strong>
                        <small className="block truncate text-[11px] text-[#3b4a58]">
                          {supplier}
                          {first ? ` · ${first.quantity} ${first.unit ?? ''}` : ''}
                        </small>
                      </span>
                      <span
                        className={`company-status company-status-${badge.tone} shrink-0`}
                      >
                        {badge.label}
                      </span>
                      <ChevronRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-[#3b4a58]"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="company-card-empty">
              Belum ada pengadaan yang sedang berjalan.
            </p>
          )}
        </Card>

        {/* 5. Aktivitas Terbaru (under Tren Penggunaan Modal) */}
        <Card
          icon={Activity}
          title="Aktivitas Terbaru"
          subtitle="Riwayat aktivitas penting di sistem."
          id="aktivitas"
        >
          <ul className="company-timeline">
            {inbox.length
              ? inbox.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <Link href={item.href}>
                      <span className="min-w-0">
                        <strong className="block truncate text-xs font-bold text-[#101719]">
                          {item.title}
                        </strong>
                        <small className="block text-[11px] text-[#3b4a58]">
                          {dateLabel(item.createdAt)}
                        </small>
                      </span>
                      <time className="shrink-0 text-xs font-semibold text-[#3b4a58] tabular-nums">
                        {timeFmt.format(item.createdAt)}
                      </time>
                    </Link>
                  </li>
                ))
              : events.slice(0, 3).map((item) => (
                  <li key={item.id + item.date.toISOString()}>
                    <Link href={root + '/contracts/' + item.id}>
                      <span className="min-w-0">
                        <strong className="block truncate text-xs font-bold text-[#101719]">
                          {actionNames[item.action as Action] ?? item.action}
                        </strong>
                        <small className="block text-[11px] text-[#3b4a58]">
                          {item.number} · {item.actor}
                        </small>
                      </span>
                      <time className="shrink-0 text-xs font-semibold text-[#3b4a58] tabular-nums">
                        {timeFmt.format(item.date)}
                      </time>
                    </Link>
                  </li>
                ))}
          </ul>
          {!inbox.length && !events.length && (
            <p className="company-card-empty">Belum ada aktivitas terbaru.</p>
          )}
          <More href={root + '/notifications'}>Lihat Riwayat Aktivitas</More>
        </Card>

        {/* 6. Peta Lahan Kemitraan (full 3-column width) */}
        <Card
          icon={MapPin}
          title="Peta Lahan Kemitraan"
          subtitle="Sebaran lahan petani mitra (OpenStreetMap)."
          className="company-widget-map"
          action={
            <Link
              href={`${root}/operations?view=monitoring`}
              aria-label="Perluas peta lahan kemitraan"
              className="company-chip-link"
            >
              <Maximize2 size={14} aria-hidden="true" />
            </Link>
          }
        >
          {mapMarkers.length ? (
            <CompanyLazyMap
              farms={mapMarkers}
              heightClass="h-[300px] sm:h-[360px]"
            />
          ) : (
            <div className="company-map-card">
              <div className="company-map-empty">
                <MapPin size={24} aria-hidden="true" />
                <strong>Belum ada lokasi lahan</strong>
                <Link href={root + '/partners?view=farmers'}>
                  Tambah lahan mitra
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
