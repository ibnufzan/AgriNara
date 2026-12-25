import { AlertCircle, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { supplierContext, supplierOrdersData } from '@/features/supplier/data';
import {
  SupplierSettlementsClient,
  type SerializedSettlementRow,
  type SettlementFilter,
} from '@/features/supplier/settlements-client';

function settlementBucket(status: string): Exclude<SettlementFilter, 'ALL'> {
  if (status === 'RECEIVED') return 'DONE';
  if (status === 'HANDED_OVER') return 'PROCESSING';
  return 'PENDING';
}

export default async function SupplierSettlementsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { scope } = await supplierContext();
  const [{ orders, totals }, params] = await Promise.all([
    supplierOrdersData(scope),
    searchParams,
  ]);

  const rawStatus = (params.status ?? 'ALL').toUpperCase();
  const initialFilter: SettlementFilter =
    rawStatus === 'DONE' ||
    rawStatus === 'PROCESSING' ||
    rawStatus === 'PENDING'
      ? rawStatus
      : 'ALL';

  const rows: SerializedSettlementRow[] = orders
    .filter(
      (r) => r.order.status !== 'CANCELLED' && r.order.status !== 'REJECTED',
    )
    .map((row) => ({
      id: row.order.id,
      number: row.number,
      companyName: row.meta.companyName,
      updatedLabel: dateLabel(row.order.updatedAt),
      totalLabel: money(row.request.total),
      status: row.order.status,
      bucket: settlementBucket(row.order.status),
    }));

  const totalAll =
    totals.settledTotal +
    totals.awaitingReceiptTotal +
    totals.activePipelineTotal;

  return (
    <>
      <div className="title">
        <div>
          <h1>Penyelesaian Pembayaran</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola settlement transaksi pembayaran secara virtual.
          </p>
        </div>
      </div>

      <section
        className="supplier-metrics"
        aria-label="Ringkasan settlement virtual"
      >
        <div className="supplier-metric tone-green">
          <span className="supplier-metric-icon" aria-hidden="true">
            <Wallet size={21} />
          </span>
          <div className="supplier-metric-copy">
            <span>Total Transaksi</span>
            <strong className="tabular-nums">{money(totalAll)}</strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="supplier-metric tone-blue">
          <span className="supplier-metric-icon" aria-hidden="true">
            <CheckCircle2 size={21} />
          </span>
          <div className="supplier-metric-copy">
            <span>Selesai</span>
            <strong className="tabular-nums">
              {money(totals.settledTotal)}
            </strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="supplier-metric tone-amber">
          <span className="supplier-metric-icon" aria-hidden="true">
            <Clock size={21} />
          </span>
          <div className="supplier-metric-copy">
            <span>Dalam Proses</span>
            <strong className="tabular-nums">
              {money(totals.awaitingReceiptTotal)}
            </strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="supplier-metric tone-red">
          <span className="supplier-metric-icon" aria-hidden="true">
            <AlertCircle size={21} />
          </span>
          <div className="supplier-metric-copy">
            <span>Tertunda</span>
            <strong className="tabular-nums">
              {money(totals.activePipelineTotal)}
            </strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      </section>

      <SupplierSettlementsClient rows={rows} initialFilter={initialFilter} />
    </>
  );
}
