import Link from 'next/link';
import {
  ClipboardList,
  FileText,
  History,
  Ticket,
  Wallet,
} from 'lucide-react';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import {
  ReportStatusBadge,
  TradeStatusBadge,
} from '@/features/officer/badges';

type HistoryFilter = 'ALL' | 'CONTRACT' | 'MODAL' | 'VOUCHER' | 'REPORT';

type HistoryEntry = {
  id: string;
  type: Exclude<HistoryFilter, 'ALL'>;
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
  const rawType = (await searchParams).type?.toUpperCase();
  const filter: HistoryFilter =
    rawType === 'CONTRACT' ||
    rawType === 'MODAL' ||
    rawType === 'VOUCHER' ||
    rawType === 'REPORT'
      ? rawType
      : 'ALL';

  const { contracts, reports, trades, escrowRows, ledgerRows } =
    await farmerDashboardData(scope);

  const contractByAccount = new Map(
    escrowRows.map((row) => [row.account.id, row.contractNumber]),
  );

  const entries: HistoryEntry[] = [
    ...contracts.map((c) => ({
      id: 'ctr-' + c.id,
      type: 'CONTRACT' as const,
      title: `Kontrak kemitraan ${c.number} (${statusNames[c.status]})`,
      detail: `${c.company} · ${c.crop} (${c.farm})`,
      createdAt: c.updatedAt,
    })),
    ...ledgerRows.map(({ entry, accountId }) => ({
      id: 'ldg-' + entry.id,
      type: 'MODAL' as const,
      title: `Penyaluran / mutasi modal ${entry.kind} (${money(entry.amount)})`,
      detail: contractByAccount.get(accountId) ?? entry.reference,
      createdAt: entry.createdAt,
    })),
    ...trades
      .filter(({ order }) => Boolean(order))
      .map(({ request, order, supplier, number }) => ({
        id: 'ord-' + order!.id,
        type: 'VOUCHER' as const,
        title: `Voucher & pesanan ${supplier} (${money(request.total)})`,
        detail: number,
        badgeStatus: order!.status,
        createdAt: order!.updatedAt,
      })),
    ...reports.map(({ report, farm, number }) => ({
      id: 'rep-' + report.id,
      type: 'REPORT' as const,
      title: `Laporan budidaya ${report.stage}`,
      detail: `${number} · ${farm}`,
      badgeStatus: report.status,
      createdAt: report.createdAt,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const filtered =
    filter === 'ALL' ? entries : entries.filter((e) => e.type === filter);

  const root = '/farmer/dashboard/history';

  const iconByType = {
    CONTRACT: FileText,
    MODAL: Wallet,
    VOUCHER: Ticket,
    REPORT: ClipboardList,
  };

  return (
    <>
      <div className="title">
        <div>
          <h1>Riwayat</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Riwayat seluruh aktivitas kemitraan Anda di AgriNara.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce5f0] pb-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter riwayat aktivitas"
          >
            {[
              ['ALL', 'Semua'],
              ['CONTRACT', 'Kontrak'],
              ['MODAL', 'Modal'],
              ['VOUCHER', 'Voucher'],
              ['REPORT', 'Laporan'],
            ].map(([value, label]) => {
              const isSelected = filter === value;
              return (
                <Link
                  key={value}
                  role="tab"
                  aria-selected={isSelected}
                  href={value === 'ALL' ? root : `${root}?type=${value}`}
                  className={
                    'inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                    (isSelected
                      ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                      : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                  }
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <small className="text-[#3b4a58] tabular-nums">
            {filtered.length} aktivitas
          </small>
        </div>

        {!filtered.length ? (
          <div className="empty">
            <History size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada aktivitas untuk filter ini.
            </p>
            <small className="text-[#3b4a58]">
              Seluruh perubahan kontrak, modal, voucher, dan laporan budidaya
              akan tercatat otomatis di sini.
            </small>
          </div>
        ) : (
          <ol className="relative ml-3 mt-5 space-y-3 border-l-2 border-[#d6ecdc] pl-6">
            {filtered.map((item) => {
              const Icon = iconByType[item.type];
              return (
                <li
                  key={item.id}
                  className="relative flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-4 py-3"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[33px] top-4 h-3 w-3 rounded-full border-2 border-[#28a141] bg-white"
                  />
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <small className="font-semibold text-[#08752a]">
                          {dateLabel(item.createdAt)}
                        </small>
                        <strong className="text-sm text-[#101719]">
                          {item.title}
                        </strong>
                      </div>
                      <small className="mt-0.5 block text-[#3b4a58]">
                        {item.detail}
                      </small>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {item.type === 'REPORT' && item.badgeStatus && (
                      <ReportStatusBadge status={item.badgeStatus} />
                    )}
                    {item.type === 'VOUCHER' && item.badgeStatus && (
                      <TradeStatusBadge status={item.badgeStatus} />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
