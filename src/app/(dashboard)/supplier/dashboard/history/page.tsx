import { dateLabel, money } from '@/features/contracts/model';
import { supplierContext, supplierOrdersData } from '@/features/supplier/data';
import {
  SupplierHistoryClient,
  type HistoryFilter,
  type SerializedHistoryEntry,
} from '@/features/supplier/history-client';

export default async function SupplierHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { scope } = await supplierContext();
  const [{ orders }, params] = await Promise.all([
    supplierOrdersData(scope),
    searchParams,
  ]);

  const rawType = (params.type ?? 'ALL').toUpperCase();
  const initialFilter: HistoryFilter =
    rawType === 'TRANSACTION' || rawType === 'ORDER' || rawType === 'VOUCHER'
      ? rawType
      : 'ALL';

  const entries: Array<SerializedHistoryEntry & { ts: number }> = [];
  for (const row of orders) {
    if (row.order.status === 'RECEIVED') {
      entries.push({
        id: 'tx-' + row.order.id,
        type: 'TRANSACTION',
        ts: row.order.updatedAt.getTime(),
        dateLabel: dateLabel(row.order.updatedAt),
        activity: 'Pembayaran Selesai',
        detail: `${row.number} · ${row.meta.companyName}`,
        amount: money(row.request.total),
        tone: 'green',
      });
    }
    if (
      row.order.status === 'HANDED_OVER' ||
      row.order.status === 'RECEIVED'
    ) {
      entries.push({
        id: 'vc-' + row.order.id,
        type: 'VOUCHER',
        ts: row.order.updatedAt.getTime(),
        dateLabel: dateLabel(row.order.updatedAt),
        activity: 'Validasi Voucher',
        detail: `${row.number} · ${row.meta.farmerName}`,
        amount: '-',
        tone: 'green',
      });
    }
    entries.push({
      id: 'ord-' + row.order.id,
      type: 'ORDER',
      ts: row.order.createdAt.getTime(),
      dateLabel: dateLabel(row.order.createdAt),
      activity: 'Pesanan Masuk',
      detail: `${row.number} · ${row.meta.farmerName}`,
      amount: money(row.request.total),
      tone: 'blue',
    });
  }

  entries.sort((a, b) => b.ts - a.ts);
  const serialized: SerializedHistoryEntry[] = entries.map((entry) => ({
    id: entry.id,
    type: entry.type,
    dateLabel: entry.dateLabel,
    activity: entry.activity,
    detail: entry.detail,
    amount: entry.amount,
    tone: entry.tone,
  }));

  return (
    <>
      <div className="title">
        <div>
          <h1>Riwayat</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Lihat detail transaksi, pesanan, dan validasi voucher.
          </p>
        </div>
      </div>

      <SupplierHistoryClient
        entries={serialized}
        initialFilter={initialFilter}
      />
    </>
  );
}
