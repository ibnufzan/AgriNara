import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { money } from '@/features/contracts/model';
import {
  OrderStageActions,
  VoucherHandoverForm,
} from '@/features/supplier/actions';
import { OrderStatusBadge, dateTimeLabel } from '@/features/supplier/badges';
import {
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

type FilterKey = 'ALL' | 'CREATED' | 'PROCESSING' | 'READY' | 'DONE' | 'CLOSED';

function matchesFilter(status: string, filter: FilterKey): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'CREATED') return status === 'CREATED';
  if (filter === 'PROCESSING')
    return status === 'CONFIRMED' || status === 'PREPARING';
  if (filter === 'READY') return status === 'READY';
  if (filter === 'DONE') return status === 'HANDED_OVER' || status === 'RECEIVED';
  if (filter === 'CLOSED') return status === 'CANCELLED' || status === 'REJECTED';
  return true;
}

export default async function SupplierOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { scope } = await supplierContext();
  const { orders } = await supplierDashboardData(scope);
  const rawStatus = (await searchParams).status?.toUpperCase() ?? 'ALL';
  const validFilters: FilterKey[] = [
    'ALL',
    'CREATED',
    'PROCESSING',
    'READY',
    'DONE',
    'CLOSED',
  ];
  const activeFilter: FilterKey = validFilters.includes(rawStatus as FilterKey)
    ? (rawStatus as FilterKey)
    : 'ALL';

  const tabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: 'ALL', label: 'Semua', count: orders.length },
    {
      key: 'CREATED',
      label: 'Pesanan baru',
      count: orders.filter((row) => matchesFilter(row.order.status, 'CREATED'))
        .length,
    },
    {
      key: 'PROCESSING',
      label: 'Diproses',
      count: orders.filter((row) =>
        matchesFilter(row.order.status, 'PROCESSING'),
      ).length,
    },
    {
      key: 'READY',
      label: 'Siap diambil',
      count: orders.filter((row) => matchesFilter(row.order.status, 'READY'))
        .length,
    },
    {
      key: 'DONE',
      label: 'Diserahkan / selesai',
      count: orders.filter((row) => matchesFilter(row.order.status, 'DONE'))
        .length,
    },
    {
      key: 'CLOSED',
      label: 'Dibatalkan / ditolak',
      count: orders.filter((row) => matchesFilter(row.order.status, 'CLOSED'))
        .length,
    },
  ];

  const filtered = orders.filter((row) =>
    matchesFilter(row.order.status, activeFilter),
  );

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">Operasional kios</p>
          <h1>Pesanan masuk</h1>
        </div>
      </div>

      <nav
        aria-label="Filter status pesanan"
        className="mb-5 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {tabs.map((tab) => {
          const isCurrent = tab.key === activeFilter;
          const href =
            tab.key === 'ALL'
              ? '/supplier/dashboard/orders'
              : `/supplier/dashboard/orders?status=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'inline-flex min-h-[44px] cursor-pointer items-center gap-2 ' +
                'rounded-[10px] border px-3.5 py-2 text-sm font-medium ' +
                'transition-colors hover:no-underline ' +
                (isCurrent
                  ? 'border-[#15583c] bg-[#15583c] text-white'
                  : 'border-[#c6d6cc] bg-white text-[#113e30] hover:bg-[#e9f4e8]')
              }
            >
              <span>{tab.label}</span>
              <span
                className={
                  'inline-flex h-5 min-w-[20px] items-center justify-center ' +
                  'rounded-full px-1.5 text-xs font-semibold tabular-nums ' +
                  (isCurrent
                    ? 'bg-white/20 text-white'
                    : 'bg-[#eef1f3] text-[#52685e]')
                }
              >
                {tab.count}
              </span>
            </Link>
          );
        })}
      </nav>

      {!filtered.length ? (
        <section className="panel">
          <div className="empty">
            <ClipboardList size={28} aria-hidden="true" />
            <p className="font-medium text-[#113e30]">
              Tidak ada pesanan pada filter ini
            </p>
            <small>
              Pesanan pengadaan dari perusahaan mitra akan muncul setelah
              disetujui petugas lapangan.
            </small>
          </div>
        </section>
      ) : (
        <div>
          {filtered.map(({ request, order, number, meta }) => (
            <section key={order.id} className="panel space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2>{number}</h2>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-[#52685e]">
                    Petani: <span className="font-medium text-[#113e30]">{meta.farmerName}</span> · Perusahaan:{' '}
                    <span className="font-medium text-[#113e30]">{meta.companyName}</span>
                  </p>
                  <p className="text-xs text-[#52685e]">
                    Komoditas: {meta.crop}
                    {meta.variety ? ` (${meta.variety})` : ''} · Dibuat{' '}
                    {dateTimeLabel(request.createdAt)}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <small>Total pesanan</small>
                  <p className="text-xl font-semibold text-[#113e30] tabular-nums">
                    {money(request.total)}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#dfe7e1] pt-3">
                <p className="text-xs font-medium text-[#52685e]">
                  Catatan pengadaan
                </p>
                <p className="mt-1 text-sm text-[#113e30]">
                  {request.rationale}
                </p>
              </div>

              <div className="scroll">
                <table className="!mt-0">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th className="text-right">Jumlah</th>
                      <th className="text-right">Harga satuan</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.items.map((item) => {
                      const subtotal =
                        BigInt(item.unitPrice) * BigInt(item.quantity);
                      return (
                        <tr key={item.productId}>
                          <td>{item.name ?? 'Produk'}</td>
                          <td className="text-right tabular-nums">
                            {item.quantity} {item.unit ?? 'unit'}
                          </td>
                          <td className="text-right tabular-nums">
                            {money(item.unitPrice)}
                          </td>
                          <td className="text-right font-medium tabular-nums">
                            {money(subtotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {order.voucherExpiresAt &&
                ['CONFIRMED', 'PREPARING', 'READY'].includes(order.status) && (
                  <p className="text-xs text-[#52685e]">
                    Batas berlaku voucher:{' '}
                    <span className="font-medium text-[#113e30]">
                      {dateTimeLabel(order.voucherExpiresAt)}
                    </span>
                  </p>
                )}

              {order.status === 'READY' ? (
                <div className="border-t border-[#dfe7e1] pt-4">
                  <VoucherHandoverForm
                    orderId={order.id}
                    contractNumber={number}
                  />
                </div>
              ) : (
                ['CREATED', 'CONFIRMED', 'PREPARING'].includes(
                  order.status,
                ) && (
                  <div className="border-t border-[#dfe7e1] pt-4">
                    <OrderStageActions
                      orderId={order.id}
                      status={order.status}
                    />
                  </div>
                )
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
