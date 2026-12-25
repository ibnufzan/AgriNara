import { dateLabel, money, statusNames } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import {
  FarmerHistoryClient,
  type FarmerHistoryFilter,
  type SerializedFarmerHistoryEntry,
} from '@/features/farmer/history-client';

export default async function FarmerHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { scope } = await farmerContext();
  const [{ contracts, reports, trades, escrowRows, ledgerRows }, params] =
    await Promise.all([farmerDashboardData(scope), searchParams]);

  const rawType = params.type?.toUpperCase();
  const initialFilter: FarmerHistoryFilter =
    rawType === 'CONTRACT' ||
    rawType === 'MODAL' ||
    rawType === 'VOUCHER' ||
    rawType === 'REPORT'
      ? rawType
      : 'ALL';

  const contractByAccount = new Map(
    escrowRows.map((row) => [row.account.id, row.contractNumber]),
  );

  const combined: Array<SerializedFarmerHistoryEntry & { ts: number }> = [
    ...contracts.map((c) => ({
      id: 'ctr-' + c.id,
      type: 'CONTRACT' as const,
      title: `Kontrak kemitraan ${c.number} (${statusNames[c.status]})`,
      detail: `${c.company} · ${c.crop} (${c.farm})`,
      dateText: dateLabel(c.updatedAt),
      ts: c.updatedAt.getTime(),
    })),
    ...ledgerRows.map(({ entry, accountId }) => ({
      id: 'ldg-' + entry.id,
      type: 'MODAL' as const,
      title: `Penyaluran / mutasi modal ${entry.kind} (${money(entry.amount)})`,
      detail: contractByAccount.get(accountId) ?? entry.reference,
      dateText: dateLabel(entry.createdAt),
      ts: entry.createdAt.getTime(),
    })),
    ...trades
      .filter(({ order }) => Boolean(order))
      .map(({ request, order, supplier, number }) => ({
        id: 'ord-' + order!.id,
        type: 'VOUCHER' as const,
        title: `Voucher & pesanan ${supplier} (${money(request.total)})`,
        detail: number,
        badgeStatus: order!.status,
        dateText: dateLabel(order!.updatedAt),
        ts: order!.updatedAt.getTime(),
      })),
    ...reports.map(({ report, farm, number }) => ({
      id: 'rep-' + report.id,
      type: 'REPORT' as const,
      title: `Laporan budidaya ${report.stage}`,
      detail: `${number} · ${farm}`,
      badgeStatus: report.status,
      dateText: dateLabel(report.createdAt),
      ts: report.createdAt.getTime(),
    })),
  ].sort((a, b) => b.ts - a.ts);

  const entries: SerializedFarmerHistoryEntry[] = combined.map(
    ({ id, type, title, detail, badgeStatus, dateText }) => ({
      id,
      type,
      title,
      detail,
      badgeStatus,
      dateText,
    }),
  );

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

      <FarmerHistoryClient entries={entries} initialFilter={initialFilter} />
    </>
  );
}
