import Link from 'next/link';
import { Bell, ChevronRight, Plus, Ticket, UserRound } from 'lucide-react';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import { ReportStatusBadge } from '@/features/officer/badges';

const timestamp = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

export default async function FarmerHomePage() {
  const { account, scope } = await farmerContext();
  const { contracts, reports, trades, notifications, escrowTotals } =
    await farmerDashboardData(scope);

  const root = '/farmer/dashboard';
  const activeContract = contracts.find((c) => c.status === 'ACTIVE');
  const pendingContracts = contracts.filter(
    (c) => c.status === 'PENDING_ACCEPTANCE',
  );
  const revisionReports = reports.filter(
    ({ report }) => report.status === 'REVISION_REQUESTED',
  );
  const handoverVouchers = trades.filter(
    ({ order }) => order?.status === 'HANDED_OVER',
  );
  const readyVouchers = trades.filter(
    ({ order }) =>
      order && ['CONFIRMED', 'PREPARING', 'READY'].includes(order.status),
  );
  const activeVoucherCount = handoverVouchers.length + readyVouchers.length;
  const latestReport = reports[0];

  const focusItems: Array<{
    key: string;
    label: string;
    detail: string;
    href: string;
    cta: string;
    tone: string;
  }> = [];

  if (revisionReports.length > 0) {
    focusItems.push({
      key: 'rev',
      label: `${revisionReports.length} laporan perlu revisi`,
      detail: 'Petugas lapangan meminta perbaikan catatan atau dokumentasi.',
      href: root + '/reports',
      cta: 'Perbaiki',
      tone: 'bg-[#fee2e2] text-[#9e351c]',
    });
  }
  if (handoverVouchers.length > 0) {
    focusItems.push({
      key: 'handover',
      label: `${handoverVouchers.length} barang menunggu konfirmasi`,
      detail: 'Kios sudah menyerahkan barang. Konfirmasi jika sudah diterima.',
      href: root + '/vouchers',
      cta: 'Konfirmasi',
      tone: 'bg-[#fff1ca] text-[#815007]',
    });
  }
  if (pendingContracts.length > 0) {
    focusItems.push({
      key: 'contract',
      label: `${pendingContracts.length} kontrak baru siap ditinjau`,
      detail: 'Baca ketentuan dan setujui agar modal virtual dapat diaktifkan.',
      href: root + '/contracts',
      cta: 'Tinjau',
      tone: 'bg-[#fff1ca] text-[#815007]',
    });
  }
  if (readyVouchers.length > 0) {
    focusItems.push({
      key: 'ready',
      label: `${readyVouchers.length} voucher siap digunakan`,
      detail: 'Tunjukkan kode voucher kepada kios mitra saat pengambilan.',
      href: root + '/vouchers',
      cta: 'Buka kode',
      tone: 'bg-[#daf4df] text-[#11633b]',
    });
  }

  const balances = [
    ['Tersedia', escrowTotals.available, '#c9f68a'],
    ['Dicadangkan', escrowTotals.reserved, '#ffd283'],
    ['Tersalurkan', escrowTotals.disbursed, '#81d5c6'],
  ] as const;

  return (
    <>
      <div className="title">
        <div>
          <h1>Halo, {account.fullName}</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Pantau kontrak, kirim laporan kebun, dan gunakan voucher sarana
            produksi Anda.
          </p>
        </div>
      </div>

      {/* Actionable focus list first on mobile for outdoor use */}
      {focusItems.length > 0 && (
        <section className="panel" aria-label="Fokus hari ini">
          <div className="pair mb-2">
            <h2>Fokus hari ini</h2>
            <span className="text-xs font-medium text-[#52685e] tabular-nums">
              {focusItems.length} tugas
            </span>
          </div>
          <ul className="divide-y divide-[#dfe7e1]">
            {focusItems.map((item) => (
              <li
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${item.tone}`}
                  >
                    {item.label}
                  </span>
                  <p className="mt-1 text-xs text-[#52685e]">{item.detail}</p>
                </div>
                <Link
                  href={item.href}
                  className="secondary min-h-[44px] shrink-0 text-sm hover:no-underline"
                >
                  {item.cta}
                  <ChevronRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Primary active contract card */}
      {activeContract ? (
        <section className="panel">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={'tag ' + activeContract.status}>
                  {statusNames[activeContract.status]}
                </span>
                <small>
                  {activeContract.number} · {activeContract.company}
                </small>
              </div>
              <h2 className="mt-2 text-xl font-semibold text-[#113e30]">
                {activeContract.crop} di {activeContract.farm}
              </h2>
              <p className="mt-1 text-xs text-[#52685e]">
                Estimasi panen {dateLabel(activeContract.harvest)} · Target{' '}
                <span className="tabular-nums">
                  {Number(activeContract.target).toLocaleString('id-ID')}{' '}
                  {activeContract.unit}
                </span>
              </p>
            </div>
            <Link
              href={root + '/contracts/' + activeContract.id}
              className="text-link min-h-[44px] text-sm"
            >
              Rincian kontrak
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href={root + '/reports'}
              className="primary min-h-[48px] w-full hover:no-underline"
            >
              <Plus size={18} aria-hidden="true" />
              Kirim laporan kebun
            </Link>
            <Link
              href={root + '/vouchers'}
              className="secondary min-h-[48px] w-full hover:no-underline"
            >
              <Ticket size={18} aria-hidden="true" />
              Buka voucher aktif ({activeVoucherCount})
            </Link>
          </div>
        </section>
      ) : (
        <section className="panel">
          <h2>Belum ada kontrak aktif</h2>
          <p className="hint">
            Setelah Anda menyetujui kontrak dari perusahaan mitra dan pabrik
            mengaktifkannya, ringkasan budidaya akan tampil di sini.
          </p>
        </section>
      )}

      {/* Lower grid: Virtual escrow + status/notifications */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
        <section className="funds">
          <div className="flex items-center justify-between gap-2">
            <h2>Modal virtual kontrak</h2>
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
          <div className="balances sm:!grid-cols-3">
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
            Simulasi modal virtual. Saldo ini tidak dapat ditarik tunai dan
            hanya digunakan untuk pengambilan sarana produksi lewat voucher
            resmi.
          </p>
        </section>

        <div className="min-w-0 space-y-5">
          <section className="panel">
            <div className="pair mb-2">
              <h2>Laporan terakhir</h2>
              <Link href={root + '/reports'} className="text-link text-xs">
                Semua laporan
              </Link>
            </div>
            {latestReport ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-[#113e30]">
                    {latestReport.report.stage}
                  </strong>
                  <ReportStatusBadge status={latestReport.report.status} />
                </div>
                <small className="mt-1">
                  {latestReport.farm} · {dateLabel(latestReport.report.createdAt)}
                </small>
              </div>
            ) : (
              <p className="hint">Belum ada laporan progres yang dikirim.</p>
            )}

            <div className="mt-4 flex items-center gap-3 border-t border-[#dfe7e1] pt-3.5">
              <UserRound
                size={18}
                aria-hidden="true"
                className="shrink-0 text-[#167549]"
              />
              <div className="min-w-0">
                <small>Petugas pendamping</small>
                <strong className="block truncate text-sm text-[#113e30]">
                  {activeContract?.officer ?? 'Belum ditugaskan'}
                </strong>
              </div>
            </div>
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
              <p className="hint">Belum ada notifikasi.</p>
            ) : (
              <ul className="divide-y divide-[#dfe7e1]">
                {notifications.slice(0, 3).map((item) => (
                  <li key={item.id} className="py-2.5">
                    <Link
                      href={item.href}
                      className="block text-sm font-medium text-[#113e30] hover:underline"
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
        </div>
      </div>
    </>
  );
}
