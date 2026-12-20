import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  ClipboardList,
  Package,
  TicketCheck,
  Wallet,
} from 'lucide-react';
import { money } from '@/features/contracts/model';
import {
  OrderStageActions,
  VoucherHandoverForm,
} from '@/features/supplier/actions';
import {
  OrderStatusBadge,
  StockStatusBadge,
  dateTimeLabel,
} from '@/features/supplier/badges';
import {
  LOW_STOCK_THRESHOLD,
  formatStockInt,
  parseStockNumber,
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

const priorityOrder: Record<string, number> = {
  CREATED: 0,
  READY: 1,
  PREPARING: 2,
  CONFIRMED: 3,
};

function percentage(part: bigint, total: bigint): number {
  if (total <= 0n || part <= 0n) return 0;
  return Number((part * 1000n) / total) / 10;
}

export default async function SupplierOverviewPage() {
  const { supplier, partnerships, scope } = await supplierContext();
  const { orders, catalog, notifications, unreadCount, totals } =
    await supplierDashboardData(scope);

  const activePartnersCount = partnerships.filter(
    (p) => p.partnershipStatus === 'active',
  ).length;

  const newOrdersCount = orders.filter(
    (row) => row.order.status === 'CREATED',
  ).length;
  const readyOrdersCount = orders.filter(
    (row) => row.order.status === 'READY',
  ).length;
  const lowStockItems = catalog.filter(
    (item) => parseStockNumber(item.available) <= LOW_STOCK_THRESHOLD,
  );

  const activeQueue = orders
    .filter((row) =>
      ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(row.order.status),
    )
    .sort((a, b) => {
      const pa = priorityOrder[a.order.status] ?? 99;
      const pb = priorityOrder[b.order.status] ?? 99;
      if (pa !== pb) return pa - pb;
      return (
        new Date(b.request.createdAt).getTime() -
        new Date(a.request.createdAt).getTime()
      );
    });

  const combinedTotal =
    totals.settledTotal +
    totals.awaitingReceiptTotal +
    totals.activePipelineTotal;

  const settledPct = percentage(totals.settledTotal, combinedTotal);
  const awaitingPct = percentage(totals.awaitingReceiptTotal, combinedTotal);
  const pipelinePct = percentage(totals.activePipelineTotal, combinedTotal);

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">
            {supplier.name} · {activePartnersCount} kemitraan perusahaan aktif
          </p>
          <h1>Ringkasan operasional kios</h1>
        </div>
        <Link
          href="/supplier/dashboard/vouchers"
          className="primary min-h-[44px] cursor-pointer hover:no-underline"
        >
          <TicketCheck size={18} aria-hidden="true" />
          <span>Validasi voucher</span>
        </Link>
      </div>

      <section className="metrics" aria-label="Ringkasan angka kios">
        <div>
          <ClipboardList size={20} aria-hidden="true" />
          <small>Pesanan baru</small>
          <strong className="tabular-nums">{newOrdersCount}</strong>
          <small className="mt-1">Menunggu konfirmasi</small>
        </div>
        <div>
          <TicketCheck size={20} aria-hidden="true" />
          <small>Siap diserahkan</small>
          <strong className="tabular-nums">{readyOrdersCount}</strong>
          <small className="mt-1">Menunggu voucher petani</small>
        </div>
        <div>
          <Package size={20} aria-hidden="true" />
          <small>Stok menipis</small>
          <strong className="tabular-nums">{lowStockItems.length}</strong>
          <small className="mt-1">
            Tersedia {LOW_STOCK_THRESHOLD} unit atau kurang
          </small>
        </div>
        <div>
          <Wallet size={20} aria-hidden="true" />
          <small>Settlement selesai</small>
          <strong className="!text-2xl tabular-nums sm:!text-[28px]">
            {money(totals.settledTotal)}
          </strong>
          <small className="mt-1">Simulasi virtual</small>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(290px,1fr)] lg:items-start">
        <section className="panel">
          <div className="pair">
            <div>
              <h2>Antrean pemenuhan pesanan</h2>
              <p className="mt-1 text-sm text-[#52685e]">
                Urutan diprioritaskan dari pesanan baru dan serah terima siap
                diambil.
              </p>
            </div>
            <Link
              href="/supplier/dashboard/orders"
              className="text-link min-h-[44px] cursor-pointer text-sm font-medium whitespace-nowrap"
            >
              <span>Semua pesanan</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {!activeQueue.length ? (
            <div className="empty">
              <ClipboardList size={28} aria-hidden="true" />
              <p className="font-medium text-[#113e30]">
                Belum ada antrean pesanan aktif
              </p>
              <small>
                Pesanan pengadaan baru akan muncul di sini setelah disetujui
                petugas lapangan.
              </small>
            </div>
          ) : (
            <div className="mt-4">
              {activeQueue.slice(0, 6).map(({ request, order, number, meta }) => (
                <article
                  key={order.id}
                  className="space-y-3 border-t border-[#dfe7e1] py-4 first:border-t-0 first:pt-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#113e30]">
                          {number}
                        </h3>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="mt-0.5 text-sm text-[#52685e]">
                        {meta.farmerName} · {meta.companyName}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-base font-semibold text-[#113e30] tabular-nums">
                        {money(request.total)}
                      </p>
                      <small className="mt-0.5">
                        {dateTimeLabel(request.createdAt)}
                      </small>
                    </div>
                  </div>

                  <ul className="space-y-1 text-sm text-[#113e30]">
                    {request.items.map((item) => (
                      <li key={item.productId} className="tabular-nums">
                        {item.name ?? 'Produk'} · {item.quantity}{' '}
                        {item.unit ?? 'unit'} x {money(item.unitPrice)}
                      </li>
                    ))}
                  </ul>

                  {order.status === 'READY' ? (
                    <div className="pt-1">
                      <VoucherHandoverForm
                        orderId={order.id}
                        contractNumber={number}
                      />
                    </div>
                  ) : (
                    <OrderStageActions
                      orderId={order.id}
                      status={order.status}
                    />
                  )}
                </article>
              ))}
              {activeQueue.length > 6 && (
                <div className="border-t border-[#dfe7e1] pt-3">
                  <Link
                    href="/supplier/dashboard/orders"
                    className="text-link text-sm font-medium"
                  >
                    Lihat {activeQueue.length - 6} pesanan aktif lainnya
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>

        <div className="min-w-0">
          <section className="funds">
            <h2>Ringkasan settlement virtual</h2>
            <strong className="mt-2 tabular-nums">
              {money(totals.settledTotal)}
            </strong>

            <div
              className="track"
              role="img"
              aria-label="Distribusi nilai pesanan virtual: selesai, menunggu konfirmasi petani, dan dalam proses"
            >
              {settledPct > 0 && (
                <div
                  style={{ width: `${settledPct}%`, background: '#c9f68a' }}
                />
              )}
              {awaitingPct > 0 && (
                <div
                  style={{ width: `${awaitingPct}%`, background: '#81d5c6' }}
                />
              )}
              {pipelinePct > 0 && (
                <div
                  style={{ width: `${pipelinePct}%`, background: '#ffd283' }}
                />
              )}
            </div>

            <div className="balances !grid-cols-1 sm:!grid-cols-2">
              <div>
                <span>
                  <i style={{ background: '#c9f68a' }} aria-hidden="true" />
                  Selesai
                </span>
                <b className="tabular-nums">{money(totals.settledTotal)}</b>
              </div>
              <div>
                <span>
                  <i style={{ background: '#81d5c6' }} aria-hidden="true" />
                  Menunggu petani
                </span>
                <b className="tabular-nums">
                  {money(totals.awaitingReceiptTotal)}
                </b>
              </div>
              <div className="sm:col-span-2">
                <span>
                  <i style={{ background: '#ffd283' }} aria-hidden="true" />
                  Dalam proses pesanan
                </span>
                <b className="tabular-nums">
                  {money(totals.activePipelineTotal)}
                </b>
              </div>
            </div>

            <p className="mt-4 border-t border-white/20 pt-3 text-xs leading-relaxed text-[#e3f0e9]">
              Settlement virtual tercatat otomatis saat petani mengonfirmasi
              penerimaan barang. Fitur ini berupa simulasi pembukuan dan tidak
              melakukan transfer bank otomatis.
            </p>
            <Link
              href="/supplier/dashboard/settlements"
              className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#c9f68a] hover:underline"
            >
              <span>Lihat rincian settlement</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </section>

          <section className="panel">
            <div className="pair">
              <h2 className="flex items-center gap-2">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>Peringatan stok menipis</span>
              </h2>
              <Link
                href="/supplier/dashboard/inventory"
                className="text-link min-h-[44px] cursor-pointer text-sm font-medium whitespace-nowrap"
              >
                Kelola stok
              </Link>
            </div>

            {!lowStockItems.length ? (
              <p className="mt-3 text-sm text-[#52685e]">
                {catalog.length > 0
                  ? 'Semua produk memiliki stok tersedia di atas 5 unit.'
                  : 'Belum ada produk di katalog kios. Tambahkan produk di menu katalog dan persediaan.'}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#dfe7e1]">
                {lowStockItems.slice(0, 5).map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#113e30]">{item.name}</p>
                      <small className="tabular-nums">
                        {formatStockInt(item.available)} tersedia ·{' '}
                        {formatStockInt(item.reserved)} dicadangkan ({item.unit}
                        )
                      </small>
                    </div>
                    <StockStatusBadge available={item.available} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <div className="pair">
              <h2 className="flex items-center gap-2">
                <Bell size={18} aria-hidden="true" />
                <span>Notifikasi terbaru</span>
              </h2>
              <Link
                href="/supplier/dashboard/notifications"
                className="text-link min-h-[44px] cursor-pointer text-sm font-medium whitespace-nowrap"
              >
                {unreadCount > 0 ? `Lihat semua (${unreadCount})` : 'Lihat semua'}
              </Link>
            </div>

            {!notifications.length ? (
              <p className="mt-3 text-sm text-[#52685e]">
                Belum ada notifikasi pesanan atau voucher untuk kios Anda.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#dfe7e1]">
                {notifications.slice(0, 4).map((note) => (
                  <li key={note.id} className="space-y-1 py-2.5 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={note.href}
                        className={
                          note.readAt
                            ? 'font-medium text-[#52685e] hover:underline'
                            : 'font-semibold text-[#167549] hover:underline'
                        }
                      >
                        {note.title}
                      </Link>
                      {!note.readAt && (
                        <span className="inline-flex shrink-0 rounded-full bg-[#fff1ca] px-2 py-0.5 text-xs font-medium text-[#815007]">
                          Baru
                        </span>
                      )}
                    </div>
                    <small className="text-xs">
                      <time dateTime={note.createdAt.toISOString()}>
                        {dateTimeLabel(note.createdAt)}
                      </time>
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
