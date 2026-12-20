import Link from 'next/link';
import {
  Activity, ArrowRight, BarChart3, ChevronRight, Coins,
  FileText, HardHat, Leaf, LockKeyhole, MapPin, Package, Receipt,
  Sparkles, Store, UsersRound, Wallet, type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { companyDashboard } from '@/features/company/data';
import { actionNames, dateLabel, money, type Action } from '@/features/contracts/model';
import { requireCompany } from '@/server/auth/route-access';

const stageColors = ['#279653', '#edbd38', '#4499d8', '#a8bbae'];
const months = new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'Asia/Jakarta' });
const time = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
});
const orderStatus: Record<string, string> = {
  PENDING_APPROVAL: 'Menunggu persetujuan',
  REVISION_REQUESTED: 'Perlu revisi',
  APPROVED: 'Disetujui',
  CREATED: 'Dipesan',
  CONFIRMED: 'Dikonfirmasi',
  PREPARING: 'Disiapkan',
  READY: 'Siap diambil',
  HANDED_OVER: 'Diserahkan',
};

function Card({
  icon: Icon, title, subtitle, children, accent = false, id,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  children: ReactNode;
  accent?: boolean;
  id?: string;
}) {
  return (
    <section className={`company-card${accent ? ' company-card-accent' : ''}`} id={id}>
      <div className="company-card-heading">
        <Icon size={25} aria-hidden />
        <div><h2>{title}</h2><p>{subtitle}</p></div>
      </div>
      {children}
    </section>
  );
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="company-more">{children}<ArrowRight size={16} aria-hidden /></Link>
  );
}

export default async function Dashboard({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const dashboard = await companyDashboard(companyId, userId);
  const { stats, stages, capital, parcels, runs, trade, inbox, events } = dashboard;
  const root = '/company/' + companyId;
  const operations = root + '/operations?view=procurement';
  const metrics = [
    ['Kontrak Aktif', FileText, stats.active, 'green', '/contracts?status=ACTIVE'],
    ['Petani Mitra', UsersRound, stats.farmers, 'blue', '/partners?view=farmers'],
    ['Petugas Lapangan', HardHat, stats.officers, 'amber', '/partners?view=officers'],
    ['Kios Mitra', Store, stats.suppliers, 'violet', '/partners?view=suppliers'],
    ['Total Modal Virtual', Coins, money(stats.allocated), 'green', '/escrow'],
    ['Modal Tersedia', Wallet, money(stats.available), 'green', '/escrow'],
    ['Dicadangkan', LockKeyhole, money(stats.reserved), 'amber', '/escrow'],
    ['Tersalurkan', Receipt, money(stats.disbursed), 'blue', '/escrow'],
  ] as const;
  const count = stages.reduce((total, item) => total + item.total, 0);
  const chartStages = stages.length > 4
    ? [...stages.slice(0, 3), {
        stage: 'Lainnya', total: stages.slice(3).reduce((n, row) => n + row.total, 0),
      }]
    : stages;
  let offset = 0;
  const segments = chartStages.map((item, index) => {
    const start = offset;
    offset += item.total / count * 100;
    return `${stageColors[index]} ${start}% ${offset}%`;
  });
  const peak = Math.max(...capital.map((row) => Number(row.reserved) + Number(row.disbursed)));
  const scale = Math.max(1, Math.ceil(peak / 4));
  const height = (amount: string) => `${Number(amount) / (scale * 4) * 100}%`;
  const activeTrade = trade.filter(({ request, order }) =>
    Object.hasOwn(orderStatus, order?.status ?? request.status),
  ).slice(0, 3);
  return (
    <>
      <div className="company-welcome">
        <div>
          <h1>Selamat Datang, Tim AgriNara! <span aria-hidden="true">👋</span></h1>
          <p>
            Pantau pelaksanaan kemitraan, perkembangan budidaya, dan
            rekomendasi AI dalam satu dashboard.
          </p>
        </div>
      </div>
      <section className="company-metrics" aria-label="Ringkasan perusahaan">
        {metrics.map(([label, Icon, value, tone, url], index) => (
          <Link
            key={label}
            className={`company-metric tone-${tone}${index < 4 ? ' company-metric-count' : ''}`}
            href={root + url}
          >
            <span className="company-metric-icon"><Icon size={28} aria-hidden /></span>
            <span className="company-metric-copy"><span>{label}</span><strong>{value}</strong></span>
            {index < 4 && <span className="company-metric-foliage" aria-hidden>
              <i /><i /><i /><i />
            </span>}
          </Link>
        ))}
      </section>
      <div className="company-widgets">
        <Card icon={Leaf} title="Perkembangan Budidaya" subtitle="Fase lahan dari laporan terverifikasi">
          <div className="company-stage">
            <div className="company-donut"
              style={count ? { background: `conic-gradient(${segments.join(', ')})` } : undefined}>
              <div><b>{count}</b><span>Lahan</span></div>
            </div>
            {count ? (
              <ul className="company-stage-legend">
                {chartStages.map(({ stage, total }, i) => (
                  <li key={stage}>
                    <i style={{ background: stageColors[i] }} aria-hidden />
                    <span>{stage}</span><strong>{total} ({Math.round(total / count * 100)}%)</strong>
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
        <Card icon={BarChart3} title="Tren Penggunaan Modal" subtitle="Reservasi dan penyaluran per bulan">
          <div className="company-chart">
            <div className="company-axis" aria-hidden>
              {[4, 3, 2, 1, 0].map((n) => (
                <span key={n}>{peak ? Intl.NumberFormat('id-ID', {
                  notation: 'compact', maximumFractionDigits: 1,
                }).format(scale * n) : n === 0 ? '0' : '—'}</span>
              ))}
            </div>
            <div className="company-chart-plot">
              {capital.map((row) => {
                const month = months.format(new Date(row.month + '-01T00:00:00+07:00'));
                const description = `${month}, dicadangkan ${money(row.reserved)}, tersalurkan ${money(row.disbursed)}`;
                return (
                  <div key={row.month} className="company-chart-column" title={description}>
                    <span className="sr-only">{description}</span>
                    <div className="company-chart-stack" aria-hidden>
                      <i style={{ height: height(row.disbursed) }} />
                      <i style={{ height: height(row.reserved) }} />
                    </div>
                    <span aria-hidden>{month}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="company-chart-legend"><span>Tersalurkan</span><span>Dicadangkan</span></div>
        </Card>
        <Card icon={Sparkles} title="Insight AI AgriNara" subtitle="Rekomendasi dan riwayat analisis" accent>
          {runs?.length ? (
            <ul className="company-recap-list">
              {runs.map((run) => (
                <li key={run.id}>
                  <Link href={root + '/activity#run-' + run.id}>
                    <Sparkles size={19} aria-hidden />
                    <span>{run.resultSummary || 'Analisis budidaya'}<small>{dateLabel(run.createdAt)}</small></span>
                    <ChevronRight size={16} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="company-insight-empty">
              <Sparkles size={24} aria-hidden />
              <strong>{runs ? 'Belum ada aktivitas AI' : 'Riwayat AI belum tersedia'}</strong>
              <p>Hasil analisis perusahaan akan muncul di sini.</p>
            </div>
          )}
          <More href={root + '/activity'}>Lihat Semua Rekomendasi</More>
        </Card>
        <Card icon={MapPin} title="Peta Lahan Kemitraan" subtitle="Lokasi lahan petani mitra">
          <div className="company-map">
            {parcels.length ? (
              <ul>
                {parcels.map((farm) => (
                  <li key={farm.id}>
                    <a href={`https://www.openstreetmap.org/?mlat=${farm.latitude}&mlon=${farm.longitude}#map=15/${farm.latitude}/${farm.longitude}`}>
                      <MapPin size={16} aria-hidden />{farm.name}<ArrowRight size={15} aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div><MapPin size={27} aria-hidden /><strong>Belum ada lokasi lahan</strong></div>
            )}
            <span className="company-photo-caption">Foto ilustrasi</span>
          </div>
        </Card>
        <Card icon={Package} title="Pengadaan Aktif" subtitle="Status pengadaan kebutuhan budidaya">
          <ul className="company-recap-list">
            {activeTrade.map(({ request, order, supplier }) => (
              <li key={request.id}>
                <Link href={operations + '#pengadaan-' + request.id}>
                  <Package size={20} aria-hidden />
                  <span>{request.items[0]?.name ?? 'Pengadaan budidaya'}<small>{supplier}</small></span>
                  <b className="company-status">{orderStatus[order?.status ?? request.status]}</b>
                </Link>
              </li>
            ))}
          </ul>
          {!activeTrade.length && <p className="company-card-empty">Belum ada pengadaan yang sedang berjalan.</p>}
          <More href={operations}>Lihat Pengadaan</More>
        </Card>
        <Card icon={Activity} title="Aktivitas Terbaru" subtitle="Pembaruan penting dari ruang kerja" id="aktivitas">
          <ul className="company-timeline">
            {inbox.length ? inbox.slice(0, 3).map((item) => (
              <li key={item.id}>
                <Link href={item.href}>
                  <span>{item.title}</span><small>{time.format(item.createdAt)}</small>
                </Link>
              </li>
            )) : events.slice(0, 3).map((item) => (
              <li key={item.id + item.date.toISOString()}>
                <Link href={root + '/contracts/' + item.id}>
                  <span>{actionNames[item.action as Action] ?? item.action}<small>{item.number}</small></span>
                  <small>{time.format(item.date)}</small>
                </Link>
              </li>
            ))}
          </ul>
          {!inbox.length && !events.length && <p className="company-card-empty">Belum ada aktivitas terbaru.</p>}
          <More href={root + '/notifications'}>Lihat Riwayat Aktivitas</More>
        </Card>
      </div>
    </>
  );
}
