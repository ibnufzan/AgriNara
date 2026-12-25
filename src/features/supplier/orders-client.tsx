'use client';

import { useMemo, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import { OrderStageActions } from '@/features/supplier/actions';
import { OrderStatusBadge } from '@/features/supplier/badges';

export type OrderFilter = 'ALL' | 'WAITING' | 'PROCESSING' | 'READY' | 'DONE';

export type SerializedSupplierOrder = {
  id: string;
  number: string;
  status: string;
  farmerName: string;
  companyName: string;
  summary: string;
  searchText: string;
  totalLabel: string;
};

function matchStatus(status: string, f: OrderFilter) {
  if (f === 'WAITING') return status === 'CREATED';
  if (f === 'PROCESSING') return status === 'CONFIRMED' || status === 'PREPARING';
  if (f === 'READY') return status === 'READY';
  if (f === 'DONE') return status === 'HANDED_OVER' || status === 'RECEIVED';
  return true;
}

export function SupplierOrdersClient({
  orders,
  initialStatus = 'ALL',
  initialQuery = '',
}: {
  orders: SerializedSupplierOrder[];
  initialStatus?: OrderFilter;
  initialQuery?: string;
}) {
  const [filter, setFilter] = useState<OrderFilter>(initialStatus);
  const [query, setQuery] = useState(initialQuery);

  const counts = useMemo(
    () => ({
      ALL: orders.length,
      WAITING: orders.filter((r) => matchStatus(r.status, 'WAITING')).length,
      PROCESSING: orders.filter((r) => matchStatus(r.status, 'PROCESSING'))
        .length,
      READY: orders.filter((r) => matchStatus(r.status, 'READY')).length,
      DONE: orders.filter((r) => matchStatus(r.status, 'DONE')).length,
    }),
    [orders],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((row) => {
      if (!matchStatus(row.status, filter)) return false;
      if (!q) return true;
      return row.searchText.includes(q);
    });
  }, [orders, filter, query]);

  return (
    <>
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
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={isCurrent}
              className={
                'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{label}</span>
              <span className="tabular-nums">({count})</span>
            </button>
          );
        })}
      </nav>

      <div className="mb-4 flex">
        <form
          onSubmit={(event) => event.preventDefault()}
          className="supplier-search-bar"
          role="search"
        >
          <Search size={17} aria-hidden="true" />
          <label htmlFor="orders-search-input" className="sr-only">
            Cari ID pesanan, produk, atau petani
          </label>
          <input
            id="orders-search-input"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari ID pesanan, produk, atau petani..."
          />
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
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td className="font-bold text-[#101719] tabular-nums">
                      {row.number}
                    </td>
                    <td>
                      <div className="font-medium text-[#101719]">
                        {row.farmerName}
                      </div>
                      <small className="text-xs text-[#3b4a58]">
                        {row.companyName}
                      </small>
                    </td>
                    <td className="text-[#101719]">{row.summary || '-'}</td>
                    <td className="font-bold text-[#101719] tabular-nums">
                      {row.totalLabel}
                    </td>
                    <td>
                      <OrderStatusBadge status={row.status} />
                    </td>
                    <td>
                      <details>
                        <summary className="cursor-pointer text-xs font-semibold text-[#08752a]">
                          Detail
                        </summary>
                        <div className="mt-2 min-w-[220px]">
                          <OrderStageActions
                            orderId={row.id}
                            status={row.status}
                          />
                        </div>
                      </details>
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
