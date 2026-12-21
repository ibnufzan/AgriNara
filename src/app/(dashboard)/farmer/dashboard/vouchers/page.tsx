import Link from 'next/link';
import { Store, Ticket } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import {
  ConfirmReceiptButton,
  CopyCodeButton,
} from '@/features/farmer/actions';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import { VoucherQrModal } from '@/features/farmer/ui';
import { TradeStatusBadge } from '@/features/officer/badges';

type VoucherFilter = 'ALL' | 'ACTIVE' | 'USED' | 'EXPIRED';

export default async function FarmerVouchersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { scope } = await farmerContext();
  const { nowMs, trades } = await farmerDashboardData(scope);

  const rawStatus = (await searchParams).status?.toUpperCase() ?? 'ALL';
  const filter: VoucherFilter =
    rawStatus === 'ACTIVE' ||
    rawStatus === 'USED' ||
    rawStatus === 'EXPIRED'
      ? rawStatus
      : 'ALL';

  const orderRows = trades
    .filter(
      (row): row is typeof row & { order: NonNullable<typeof row.order> } =>
        Boolean(row.order),
    )
    .map((row) => {
      const isExpired =
        Boolean(row.order.voucherExpiresAt) &&
        new Date(row.order.voucherExpiresAt!).getTime() < nowMs &&
        ['CONFIRMED', 'PREPARING', 'READY'].includes(row.order.status);
      const isUsed =
        row.order.status === 'HANDED_OVER' || row.order.status === 'RECEIVED';
      const isActive =
        !isExpired &&
        ['CONFIRMED', 'PREPARING', 'READY'].includes(row.order.status);
      return { ...row, isExpired, isUsed, isActive };
    });

  const activeCount = orderRows.filter((r) => r.isActive).length;
  const usedCount = orderRows.filter((r) => r.isUsed).length;
  const expiredCount = orderRows.filter((r) => r.isExpired).length;

  const filtered = orderRows.filter((row) => {
    if (filter === 'ACTIVE') return row.isActive;
    if (filter === 'USED') return row.isUsed;
    if (filter === 'EXPIRED') return row.isExpired;
    return true;
  });

  const root = '/farmer/dashboard/vouchers';

  return (
    <>
      <div className="title">
        <div>
          <h1>Voucher</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Voucher pengambilan produk di kios mitra AgriNara.
          </p>
        </div>
        <span className="inline-flex min-h-[36px] items-center rounded-full bg-[#def8e2] px-3.5 py-1 text-sm font-semibold text-[#08752a] tabular-nums">
          Tersedia: {activeCount}
        </span>
      </div>

      <nav
        aria-label="Filter status voucher"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {[
          ['ALL', 'Semua', orderRows.length],
          ['ACTIVE', 'Aktif', activeCount],
          ['USED', 'Terpakai', usedCount],
          ['EXPIRED', 'Kedaluwarsa', expiredCount],
        ].map(([key, label, count]) => {
          const isCurrent = filter === key;
          const href = key === 'ALL' ? root : `${root}?status=${key}`;
          return (
            <Link
              key={String(key)}
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold hover:no-underline ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{label}</span>
              <span
                className={
                  'inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ' +
                  (isCurrent
                    ? 'bg-white/20 text-white'
                    : 'bg-[#eef2f7] text-[#3b4a58]')
                }
              >
                {count}
              </span>
            </Link>
          );
        })}
      </nav>

      {!filtered.length ? (
        <section className="panel">
          <div className="empty">
            <Ticket size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada voucher pada filter ini.
            </p>
            <small className="text-[#3b4a58]">
              Voucher terbit otomatis setelah petugas menyetujui pengadaan dan
              kios mitra mengonfirmasi pesanan.
            </small>
          </div>
        </section>
      ) : (
        <div>
          {filtered.map(
            ({ request, order, supplier, number, isActive, isExpired }) => {
              const title = request.items[0]?.name
                ? `Voucher ${request.items[0].name}`
                : `Voucher ${number}`;
              const itemSummary = request.items
                .map(
                  (item) =>
                    `${item.name ?? 'Produk'} (${item.quantity} ${item.unit ?? ''})`,
                )
                .join(', ');
              const expiresText = order.voucherExpiresAt
                ? dateLabel(order.voucherExpiresAt)
                : undefined;

              return (
                <article key={order.id} className="panel">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <span
                        className={
                          'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ' +
                          (isActive
                            ? 'bg-[#fff1d4] text-[#cf8100]'
                            : 'bg-[#edf9f0] text-[#08a630]')
                        }
                      >
                        <Ticket size={22} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base">{title}</h2>
                          <TradeStatusBadge status={order.status} />
                          {isExpired && (
                            <span className="inline-flex rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-xs font-semibold text-[#9e351c]">
                              Kedaluwarsa
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#101719]">{itemSummary}</p>
                        <p className="flex items-center gap-1.5 text-xs text-[#3b4a58]">
                          <Store size={14} aria-hidden="true" />
                          <span>{supplier}</span> · <span>{number}</span> ·{' '}
                          <strong className="text-[#101719] tabular-nums">
                            {money(request.total)}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isActive && order.voucher && (
                        <>
                          <CopyCodeButton code={order.voucher} />
                          <VoucherQrModal
                            code={order.voucher}
                            title={title}
                            supplier={supplier}
                            expiresLabel={expiresText}
                          />
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 border-t border-[#dce5f0] pt-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="text-[#3b4a58]">Kode Voucher</span>
                      <div className="mt-0.5 break-all font-mono font-semibold text-[#101719]">
                        {isActive && order.voucher
                          ? order.voucher
                          : order.status === 'CREATED'
                            ? 'Menunggu konfirmasi kios'
                            : 'Sudah divalidasi / selesai'}
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[#3b4a58]">Berlaku s.d.</span>
                      <div className="mt-0.5 font-semibold text-[#101719]">
                        {expiresText ?? '-'}
                      </div>
                    </div>
                  </div>

                  {order.status === 'HANDED_OVER' && (
                    <div className="mt-4 rounded-xl border border-[#f5dfa6] bg-[#fcf8ee] p-4 text-xs text-[#8a5300]">
                      <p className="font-medium">
                        Kios telah mencatat penyerahan barang. Konfirmasi di
                        bawah hanya jika seluruh barang sudah Anda terima dengan
                        sesuai.
                      </p>
                      <ConfirmReceiptButton orderId={order.id} />
                    </div>
                  )}

                  {order.status === 'RECEIVED' && (
                    <p className="mt-3 rounded-xl bg-[#def8e2] p-3 text-xs font-semibold text-[#08752a]">
                      Barang telah diterima. Penyelesaian virtual selesai
                      tercatat di menu Modal Kemitraan.
                    </p>
                  )}
                </article>
              );
            },
          )}
        </div>
      )}
    </>
  );
}
