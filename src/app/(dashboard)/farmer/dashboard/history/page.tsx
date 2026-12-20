import Link from 'next/link';
import { dateLabel, money } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import {
  ReportStatusBadge,
  TradeStatusBadge,
} from '@/features/officer/badges';

type HistoryEntry = {
  id: string;
  type: 'REPORT' | 'VOUCHER' | 'MODAL';
  title: string;
  detail: string;
  badgeStatus?: string;
  createdAt: Date;
};

export default async function FarmerHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { scope } = await farmerContext();
  const rawType = (await searchParams).type;
  const filter =
    rawType === 'REPORT' || rawType === 'VOUCHER' || rawType === 'MODAL'
      ? rawType
      : 'ALL';

  const { reports, trades, escrowRows, ledgerRows } =
    await farmerDashboardData(scope);

  const contractByAccount = new Map(
    escrowRows.map((row) => [row.account.id, row.contractNumber]),
  );

  const entries: HistoryEntry[] = [
    ...reports.map(({ report, farm, number }) => ({
      id: 'rep-' + report.id,
      type: 'REPORT' as const,
      title: `Laporan ${report.stage}`,
      detail: `${number} · ${farm}`,
      badgeStatus: report.status,
      createdAt: report.createdAt,
    })),
    ...trades
      .filter(({ order }) => Boolean(order))
      .map(({ request, order, supplier, number }) => ({
        id: 'ord-' + order!.id,
        type: 'VOUCHER' as const,
        title: `Pesanan ${supplier} (${money(request.total)})`,
        detail: number,
        badgeStatus: order!.status,
        createdAt: order!.updatedAt,
      })),
    ...ledgerRows.map(({ entry, accountId }) => ({
      id: 'ldg-' + entry.id,
      type: 'MODAL' as const,
      title: `Mutasi ${entry.kind} · ${money(entry.amount)}`,
      detail: contractByAccount.get(accountId) ?? entry.reference,
      createdAt: entry.createdAt,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const filtered =
    filter === 'ALL' ? entries : entries.filter((e) => e.type === filter);
  const root = '/farmer/dashboard/history';

  return (
    <>
      <div className="title">
        <div>
          <h1>Riwayat aktivitas</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Rekap laporan kebun, pengambilan voucher, dan mutasi modal virtual.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#dfe7e1] bg-[#f5f8f5] p-1"
            role="tablist"
            aria-label="Filter riwayat aktivitas"
          >
            {[
              ['ALL', 'Semua'],
              ['REPORT', 'Laporan'],
              ['VOUCHER', 'Voucher'],
              ['MODAL', 'Modal'],
            ].map(([value, label]) => (
              <Link
                key={value}
                role="tab"
                aria-selected={filter === value}
                href={value === 'ALL' ? root : `${root}?type=${value}`}
                className={
                  'inline-flex min-h-[40px] items-center whitespace-nowrap rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:no-underline ' +
                  (filter === value
                    ? 'bg-white text-[#113e30]'
                    : 'text-[#52685e] hover:text-[#113e30]')
                }
              >
                {label}
              </Link>
            ))}
          </div>
          <small className="tabular-nums">
            {filtered.length} aktivitas tercatat
          </small>
        </div>

        {!filtered.length ? (
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              Belum ada aktivitas untuk filter ini.
            </p>
            <p className="text-xs text-[#52685e]">
              Seluruh perubahan laporan, voucher, dan saldo virtual akan
              tercatat otomatis di sini.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#dfe7e1]">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-2 py-3.5 first:pt-2 last:pb-1"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.type === 'REPORT' && item.badgeStatus && (
                      <ReportStatusBadge status={item.badgeStatus} />
                    )}
                    {item.type === 'VOUCHER' && item.badgeStatus && (
                      <TradeStatusBadge status={item.badgeStatus} />
                    )}
                    {item.type === 'MODAL' && (
                      <span className="inline-flex items-center rounded-full bg-[#eef1f3] px-2.5 py-0.5 text-xs font-medium text-[#52685e]">
                        Modal
                      </span>
                    )}
                    <strong className="text-[#113e30]">{item.title}</strong>
                  </div>
                  <small className="mt-1">{item.detail}</small>
                </div>
                <small className="whitespace-nowrap">
                  {dateLabel(item.createdAt)}
                </small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
