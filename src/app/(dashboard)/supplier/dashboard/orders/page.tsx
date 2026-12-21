import Link from 'next/link';
import { ClipboardList, Search } from 'lucide-react';
import { money } from '@/features/contracts/model';
import { OrderStageActions } from '@/features/supplier/actions';
import { OrderStatusBadge } from '@/features/supplier/badges';
import { supplierContext, supplierDashboardData } from '@/features/supplier/data';

type OrderFilter = 'ALL' | 'WAITING' | 'PROCESSING' | 'READY' | 'DONE';

export default async function SupplierOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { scope } = await supplierContext();
  const { orders } = await supplierDashboardData(scope);

  const params = await searchParams;
  const rawStatus = (params.status ?? 'ALL').toUpperCase();
  const filter: OrderFilter =
    rawStatus === 'WAITING' ||
    rawStatus === 'PROCESSING' ||
    rawStatus === 'READY' ||
    rawStatus === 'DONE'
      ? rawStatus
      : 'ALL';
  const query = (params.q ?? '').trim().toLowerCase();

  const matchStatus = (status: string, f: OrderFilter) => {
    if (f === 'WAITING') return status === 'CREATED';
    if (f === 'PROCESSING')
      return status === 'CONFIRMED' || status === 'PREPARING';
    if (f === 'READY') return status === 'READY';
    if (f === 'DONE') return status === 'HANDED_OVER' || status === 'RECEIVED';
    return true;
  };

  const filtered = orders.filter((row) => {
    if (!matchStatus(row.order.status, filter)) return false;
    if (!query) return true;
    const itemsText = row.request.items
      .map((i) => i.name ?? '')
      .join(' ')
      .toLowerCase();
    return (
      row.number.toLowerCase().includes(query) ||
      row.meta.farmerName.toLowerCase().includes(query) ||
      itemsText.includes(query)
    );
  });

  const root = '/supplier/dashboard/orders';
  const counts = {
    ALL: orders.length,
    WAITING: orders.filter((r) => matchStatus(r.order.status, 'WAITING')).length,
    PROCESSING: orders.filter((r) => matchStatus(r.order.status, 'PROCESSING'))
      .length,
    READY: orders.filter((r) => matchStatus(r.order.status, 'READY')).length,
    DONE: orders.filter((r) => matchStatus(r.order.status, 'DONE')).length,
  };

  return (
    <>
      <div className="title">
        <div>
          <h1>Pesanan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola seluruh pesanan pengadaan dari petani mitra.
          </p>
        </div>
      </div>

      {/* Status filter pills above search bar matching Preview v1 */}
      <nav
        aria-label="Filter status pesanan"
        className="mb-3.5 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {(
          [
            ['ALL', 'Semua', counts.ALL],
            ['WAITING', 'Menunggu', counts.WAITING],
            ['PROCESSING', 'Diproses', counts.PROCESSING],
            ['READY', 'Siap Diambil', counts.READY],
            ['DONE', 'Selesai', counts.DONE],
          ] as const
        ).map(([key, label, count]) => {
          const isCurrent = filter === key;
          const qs = new URLSearchParams();
          if (key !== 'ALL') qs.set('status', key);
          if (query) qs.set('q', query);
          const href = qs.toString() ? `${root}?${qs.toString()}` : root;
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

      {/* Search bar */}
      <div className="mb-4 flex">
        <form action={root} method="get" className="supplier-search-bar">
          <Search size={17} aria-hidden="true" />
          <label htmlFor="orders-search-input" className="sr-only">
            Cari ID pesanan, produk, atau petani
          </label>
          <input
            id="orders-search-input"
            name="q"
            type="search"
            defaultValue={params.q ?? ''}
            placeholder="Cari ID pesanan, produk, atau petani..."
          />
          {filter !== 'ALL' && (
            <input type="hidden" name="status" value={filter} />
          )}
        </form>
      </div>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <ClipboardList
              size={28}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-medium text-[#101719]">
              Belum ada pesanan pada filter ini.
            </p>
            <small className="text-[#3b4a58]">
              Pesanan baru akan muncul otomatis setelah pengadaan disetujui
              petugas lapangan.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>ID Pesanan</th>
                  <th>Petani</th>
                  <th>Produk</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const summary = row.request.items
                    .map(
                      (i) =>
                        `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`,
                    )
                    .join(', ');
                  return (
                    <tr key={row.order.id}>
                      <td className="font-bold text-[#101719] tabular-nums">
                        {row.number}
                      </td>
                      <td>
                        <div className="font-medium text-[#101719]">
                          {row.meta.farmerName}
                        </div>
                        <small className="text-xs text-[#3b4a58]">
                          {row.meta.companyName}
                        </small>
                      </td>
                      <td className="text-[#101719]">{summary || '-'}</td>
                      <td className="font-bold text-[#101719] tabular-nums">
                        {money(row.request.total)}
                      </td>
                      <td>
                        <OrderStatusBadge status={row.order.status} />
                      </td>
                      <td>
                        <details>
                          <summary className="cursor-pointer text-xs font-semibold text-[#08752a]">
                            Detail
                          </summary>
                          <div className="mt-2 min-w-[220px]">
                            <OrderStageActions
                              orderId={row.order.id}
                              status={row.order.status}
                            />
                          </div>
                        </details>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
