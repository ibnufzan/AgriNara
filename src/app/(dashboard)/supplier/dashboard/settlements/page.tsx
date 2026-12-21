import Link from 'next/link';
import { AlertCircle, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { OrderStatusBadge } from '@/features/supplier/badges';
import { supplierContext, supplierDashboardData } from '@/features/supplier/data';

type SettlementFilter = 'ALL' | 'DONE' | 'PROCESSING' | 'PENDING';

export default async function SupplierSettlementsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { scope } = await supplierContext();
  const { orders, totals } = await supplierDashboardData(scope);

  const rawStatus = ((await searchParams).status ?? 'ALL').toUpperCase();
  const filter: SettlementFilter =
    rawStatus === 'DONE' ||
    rawStatus === 'PROCESSING' ||
    rawStatus === 'PENDING'
      ? rawStatus
      : 'ALL';

  const matchFilter = (status: string, f: SettlementFilter) => {
    if (f === 'DONE') return status === 'RECEIVED';
    if (f === 'PROCESSING') return status === 'HANDED_OVER';
    if (f === 'PENDING')
      return ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(status);
    return status !== 'CANCELLED' && status !== 'REJECTED';
  };

  const validOrders = orders.filter(
    (r) => r.order.status !== 'CANCELLED' && r.order.status !== 'REJECTED',
  );
  const filtered = validOrders.filter((r) =>
    matchFilter(r.order.status, filter),
  );

  const totalAll =
    totals.settledTotal +
    totals.awaitingReceiptTotal +
    totals.activePipelineTotal;

  const root = '/supplier/dashboard/settlements';
  const counts = {
    ALL: validOrders.length,
    DONE: validOrders.filter((r) => matchFilter(r.order.status, 'DONE')).length,
    PROCESSING: validOrders.filter((r) =>
      matchFilter(r.order.status, 'PROCESSING'),
    ).length,
    PENDING: validOrders.filter((r) => matchFilter(r.order.status, 'PENDING'))
      .length,
  };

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

      {/* 4 tonal KPI cards matching Preview v1 */}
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

      {/* Filter pills outside table card matching Preview v1 */}
      <nav
        aria-label="Filter status settlement"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {(
          [
            ['ALL', 'Semua', counts.ALL],
            ['DONE', 'Selesai', counts.DONE],
            ['PROCESSING', 'Diproses', counts.PROCESSING],
            ['PENDING', 'Tertunda', counts.PENDING],
          ] as const
        ).map(([key, label, count]) => {
          const isCurrent = filter === key;
          const href = key === 'ALL' ? root : `${root}?status=${key}`;
          return (
            <Link
              key={key}
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{label}</span>
              <span className="tabular-nums">({count})</span>
            </Link>
          );
        })}
      </nav>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <Wallet size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada catatan settlement virtual.
            </p>
            <small className="text-[#3b4a58]">
              Settlement virtual tercatat otomatis ketika pesanan diproses dan
              selesai setelah petani mengonfirmasi penerimaan barang.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>ID Settlement</th>
                  <th>Periode</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.order.id}>
                    <td>
                      <strong className="text-[#101719] tabular-nums">
                        {row.number}
                      </strong>
                      <div className="text-xs text-[#3b4a58]">
                        {row.meta.companyName}
                      </div>
                    </td>
                    <td className="text-[#3b4a58]">
                      {dateLabel(row.order.updatedAt)}
                    </td>
                    <td className="font-bold text-[#101719] tabular-nums">
                      {money(row.request.total)}
                    </td>
                    <td>
                      <OrderStatusBadge status={row.order.status} />
                    </td>
                    <td>
                      <Link
                        href="/supplier/dashboard/orders"
                        className="text-link text-xs"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
