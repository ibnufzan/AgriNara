import { Check, Clock, X } from 'lucide-react';
import { money } from '@/features/contracts/model';
import { VoucherHandoverForm } from '@/features/supplier/actions';
import { OrderStatusBadge } from '@/features/supplier/badges';
import { supplierContext, supplierDashboardData } from '@/features/supplier/data';

export default async function SupplierVouchersPage() {
  const { scope } = await supplierContext();
  const { orders } = await supplierDashboardData(scope);

  const readyOrders = orders.filter((row) => row.order.status === 'READY');
  const handedOverCount = orders.filter(
    (row) =>
      row.order.status === 'HANDED_OVER' || row.order.status === 'RECEIVED',
  ).length;
  const failedOrCancelledCount = orders.filter(
    (row) =>
      row.order.status === 'CANCELLED' ||
      row.order.status === 'REJECTED' ||
      (row.order.status === 'READY' && row.voucherExpired),
  ).length;

  return (
    <>
      <div className="title">
        <div>
          <h1>Validasi Voucher</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola validasi voucher pengambilan barang oleh petani.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="grid gap-6 py-2 lg:grid-cols-[minmax(240px,0.9fr)_minmax(0,1.2fr)] lg:items-center">
          <div className="flex justify-center p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/kios-voucher-scan.jpg"
              alt="Ilustrasi validasi QR voucher petani"
              className="h-auto w-full max-w-[290px] mix-blend-multiply"
            />
          </div>

          <div className="space-y-4">
            <div>
              <h2>Masukkan Kode Voucher Petani</h2>
              <p className="mt-1 text-xs text-[#3b4a58]">
                Minta kode UUID voucher dari petani yang hadir di kios, lalu
                validasi pada pesanan berstatus Siap Diambil di bawah ini.
              </p>
            </div>

            {!readyOrders.length ? (
              <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4 text-sm text-[#3b4a58]">
                Belum ada pesanan berstatus Siap Diambil untuk divalidasi saat
                ini. Ubah status pesanan di menu Pesanan terlebih dahulu.
              </div>
            ) : (
              <div className="space-y-3">
                {readyOrders.map((row) => {
                  const summary = row.request.items
                    .map(
                      (i) =>
                        `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`,
                    )
                    .join(', ');
                  return (
                    <div
                      key={row.order.id}
                      className="rounded-xl border border-[#dce5f0] bg-[#f8fbfd] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="text-sm text-[#101719]">
                            {row.meta.farmerName} · {row.number}
                          </strong>
                          <p className="mt-0.5 text-xs text-[#3b4a58]">
                            {summary} ·{' '}
                            <strong className="text-[#101719] tabular-nums">
                              {money(row.request.total)}
                            </strong>
                          </p>
                        </div>
                        <OrderStatusBadge status={row.order.status} />
                      </div>
                      <VoucherHandoverForm
                        orderId={row.order.id}
                        contractNumber={row.number}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom 3 open horizontal validation stats matching Preview v1 */}
        <div className="mt-5 grid gap-4 border-t border-[#dce5f0] pt-5 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#def8e2] text-[#0a9b26]">
              <Check size={20} aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-xl text-[#101719] tabular-nums">
                {handedOverCount}
              </strong>
              <small className="text-xs text-[#3b4a58]">Voucher Berhasil</small>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fee2e2] text-[#d92d20]">
              <X size={20} aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-xl text-[#101719] tabular-nums">
                {failedOrCancelledCount}
              </strong>
              <small className="text-xs text-[#3b4a58]">
                Gagal / Kedaluwarsa
              </small>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff1d4] text-[#cf8100]">
              <Clock size={20} aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-xl text-[#101719] tabular-nums">
                {readyOrders.length}
              </strong>
              <small className="text-xs text-[#3b4a58]">
                Menunggu Validasi
              </small>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
