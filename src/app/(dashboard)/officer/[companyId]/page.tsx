import Link from 'next/link';
import { Bell, ChevronRight, CloudRain } from 'lucide-react';
import { ContractList } from '@/features/contracts/list';
import { money } from '@/features/contracts/model';
import { RiskBadge } from '@/features/officer/badges';
import { officerContext, officerSummaryData } from '@/features/officer/data';

const timestamp = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

const riskRank: Record<string, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

export default async function OfficerSummaryPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const { contracts, reports, trades, notifications, unreadCount, escrowTotals } =
    await officerSummaryData(scope);

  const root = '/officer/' + companyId;
  const uniqueFarmers = new Set(contracts.map((row) => row.farmerId)).size;
  const pendingReports = reports
    .filter(({ report }) => report.status === 'SUBMITTED')
    .sort((a, b) => (riskRank[a.report.risk] ?? 3) - (riskRank[b.report.risk] ?? 3));
  const pendingProcurements = trades.filter(
    ({ request }) => request.status === 'PENDING_APPROVAL',
  );

  const balances = [
    ['Tersedia', escrowTotals.available, '#c9f68a'],
    ['Dicadangkan', escrowTotals.reserved, '#ffd283'],
    ['Tersalurkan', escrowTotals.disbursed, '#81d5c6'],
    ['Dikembalikan', escrowTotals.returned, '#c2cad2'],
  ] as const;

  const pulse = [
    {
      label: 'Laporan menunggu',
      value: pendingReports.length,
      href: root + '/verifications',
    },
    {
      label: 'Pengadaan pending',
      value: pendingProcurements.length,
      href: root + '/approvals',
    },
    {
      label: 'Petani binaan',
      value: uniqueFarmers,
      href: root + '/farmers',
    },
    {
      label: 'Notifikasi belum dibaca',
      value: unreadCount,
      href: root + '/notifications',
    },
  ];

  return (
    <>
      <div className="title">
        <div>
          <h1>Ringkasan tugas lapangan</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Utamakan verifikasi laporan berisiko tinggi dan persetujuan pengadaan
            petani binaan Anda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={root + '/verifications'}
            className="secondary min-h-[44px] hover:no-underline"
          >
            Buka verifikasi
          </Link>
          <Link
            href={root + '/approvals'}
            className="primary min-h-[44px] hover:no-underline"
          >
            Tinjau pengadaan
          </Link>
        </div>
      </div>

      {/* Single divided operational pulse strip instead of 4 boxy stat cards */}
      <section
        aria-label="Ringkasan antrean operasional"
        className="mb-5 grid grid-cols-2 divide-y divide-[#dfe7e1] rounded-[18px]
          border border-[#dfe7e1] bg-white sm:grid-cols-2
          lg:grid-cols-4 lg:divide-x lg:divide-y-0"
      >
        {pulse.map((item, idx) => (
          <Link
            key={item.label}
            href={item.href}
            className={
              'flex min-h-[88px] flex-col justify-between p-5 ' +
              'transition-colors hover:bg-[#f5f8f5] hover:no-underline ' +
              (idx % 2 === 1 ? 'border-l border-[#dfe7e1] lg:border-l-0' : '')
            }
          >
            <span className="text-xs font-medium text-[#52685e]">
              {item.label}
            </span>
            <strong className="mt-2 block text-3xl font-semibold tracking-tight text-[#113e30] tabular-nums">
              {item.value}
            </strong>
          </Link>
        ))}
      </section>

      {/* Asymmetric triage layout: primary queue on left, context rail on right */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(290px,1fr)] lg:items-start">
        <div className="min-w-0 space-y-5">
          <section className="panel">
            <div className="pair mb-2">
              <h2>Antrean keputusan hari ini</h2>
              <span className="text-xs font-medium text-[#52685e] tabular-nums">
                {pendingReports.length + pendingProcurements.length} perlu
                tindakan
              </span>
            </div>

            {!pendingProcurements.length && !pendingReports.length ? (
              <div className="py-8 text-center">
                <p className="font-medium text-[#113e30]">
                  Tidak ada antrean yang menunggu keputusan Anda.
                </p>
                <p className="mt-1 text-xs text-[#52685e]">
                  Pantau perkembangan kebun atau cek cuaca lahan petani binaan
                  di menu Monitoring kebun.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#dfe7e1]">
                {pendingProcurements
                  .slice(0, 4)
                  .map(({ request, supplier, number }) => (
                    <li key={request.id}>
                      <Link
                        href={root + '/approvals'}
                        className="flex min-h-[60px] flex-wrap items-center
                          justify-between gap-3 py-3.5 transition-colors
                          hover:bg-[#fafcfa] hover:no-underline"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-[#fff1ca] px-2.5 py-0.5 text-xs font-medium text-[#815007]">
                              Persetujuan pengadaan
                            </span>
                            <span className="text-xs text-[#52685e]">
                              {number}
                            </span>
                          </div>
                          <div className="mt-1 font-semibold text-[#113e30]">
                            {supplier} ·{' '}
                            <span className="tabular-nums">
                              {money(request.total)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight
                          size={18}
                          aria-hidden="true"
                          className="shrink-0 text-[#52685e]"
                        />
                      </Link>
                    </li>
                  ))}

                {pendingReports.slice(0, 5).map(({ report, farm, number }) => (
                  <li key={report.id}>
                    <Link
                      href={root + '/verifications'}
                      className="flex min-h-[60px] flex-wrap items-center
                        justify-between gap-3 py-3.5 transition-colors
                        hover:bg-[#fafcfa] hover:no-underline"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <RiskBadge risk={report.risk} />
                          <span className="text-xs text-[#52685e]">
                            Laporan · {number}
                          </span>
                        </div>
                        <div className="mt-1 font-semibold text-[#113e30]">
                          {farm} · {report.stage}
                        </div>
                      </div>
                      <ChevronRight
                        size={18}
                        aria-hidden="true"
                        className="shrink-0 text-[#52685e]"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <div className="pair">
              <h2>Kontrak petani binaan terkini</h2>
              <Link href={root + '/farmers'} className="text-link text-sm">
                Semua petani binaan
              </Link>
            </div>
            <ContractList
              rows={contracts.slice(0, 5)}
              root={root + '/contracts'}
            />
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <section className="funds">
            <div className="flex items-center justify-between gap-2">
              <h2>Modal virtual petani binaan</h2>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs">
                Simulasi
              </span>
            </div>
            <strong className="tabular-nums">
              {money(escrowTotals.allocated)}
            </strong>
            <div className="track" aria-hidden="true">
              {balances.map(([name, value, color]) => (
                <span
                  key={name}
                  style={{
                    background: color,
                    flexGrow: value > 0n ? Number(value) : 0,
                  }}
                />
              ))}
            </div>
            <div className="balances">
              {balances.map(([name, value, color]) => (
                <div key={name}>
                  <span>
                    <i style={{ background: color }} />
                    {name}
                  </span>
                  <b className="tabular-nums">{money(value)}</b>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-white/15 pt-3 text-xs text-[#e3f0e9]">
              Pencatatan escrow virtual untuk simulasi kemitraan. Tidak ada dana
              riil atau pencairan tunai.
            </p>
          </section>

          <section className="panel">
            <div className="pair mb-2">
              <h2 className="flex items-center gap-2">
                <Bell size={18} aria-hidden="true" className="text-[#167549]" />
                Notifikasi terbaru
              </h2>
              <Link
                href={root + '/notifications'}
                className="text-link text-xs"
              >
                Lihat semua
              </Link>
            </div>
            {!notifications.length ? (
              <p className="hint">Belum ada notifikasi untuk ruang kerja ini.</p>
            ) : (
              <ul className="divide-y divide-[#dfe7e1]">
                {notifications.map((item) => (
                  <li key={item.id} className="py-3">
                    <Link
                      href={item.href}
                      className="block font-medium text-[#113e30] hover:underline"
                    >
                      {item.title}
                    </Link>
                    <small className="mt-0.5">
                      <time dateTime={item.createdAt.toISOString()}>
                        {timestamp.format(item.createdAt)} WIB
                      </time>
                      {!item.readAt && ' · Belum dibaca'}
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <div className="flex items-start gap-3">
              <CloudRain
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#167549]"
              />
              <div>
                <h2 className="text-base">Cuaca kebun (Open-Meteo)</h2>
                <p className="mt-1 text-xs text-[#52685e]">
                  Periksa suhu, kelembapan, dan curah hujan aktual berdasarkan
                  koordinat lahan petani binaan sebelum menyetujui pengadaan.
                </p>
                <Link
                  href={root + '/monitoring'}
                  className="secondary mt-3 min-h-[44px] text-sm hover:no-underline"
                >
                  Cek cuaca lahan
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
