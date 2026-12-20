import { Store } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import {
  ConfirmReceiptButton,
  CopyCodeButton,
} from '@/features/farmer/actions';
import { farmerContext } from '@/features/farmer/data';
import { TradeStatusBadge } from '@/features/officer/badges';
import { records } from '@/server/repositories/contracts';
import { tradeRows } from '@/server/services/procurement';

export default async function FarmerVouchersPage() {
  const { scope } = await farmerContext();
  const contractList = await records(scope);
  const rows = contractList.length
    ? (await tradeRows(scope)).filter(({ order }) => Boolean(order))
    : [];

  return (
    <>
      <div className="title">
        <div>
          <h1>Voucher pengambilan barang</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Tunjukkan kode voucher kepada kios mitra saat mengambil sarana
            produksi, lalu konfirmasi setelah barang diterima.
          </p>
        </div>
      </div>

      {!rows.length ? (
        <section className="panel">
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              Belum ada voucher aktif atau riwayat pengambilan.
            </p>
            <p className="text-xs text-[#52685e]">
              Voucher terbit otomatis setelah petugas menyetujui pengadaan dan
              kios mitra mengonfirmasi pesanan.
            </p>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {rows.map(({ request, order, supplier, number }) => {
            if (!order) return null;
            const showCode =
              Boolean(order.voucher) &&
              ['CONFIRMED', 'PREPARING', 'READY'].includes(order.status);
            return (
              <article key={order.id} className="panel">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dfe7e1] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2>{number}</h2>
                      <TradeStatusBadge status={order.status} />
                    </div>
                    <small className="mt-1">
                      Dibuat {dateLabel(order.createdAt)}
                      {order.voucherExpiresAt
                        ? ` · Berlaku sampai ${dateLabel(order.voucherExpiresAt)}`
                        : ''}
                    </small>
                  </div>
                  <div className="text-left sm:text-right">
                    <small>Nilai pengadaan (virtual)</small>
                    <strong className="text-lg text-[#113e30] tabular-nums">
                      {money(request.total)}
                    </strong>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm">
                  <Store
                    size={17}
                    aria-hidden="true"
                    className="shrink-0 text-[#167549]"
                  />
                  <strong>{supplier}</strong>
                </div>

                <ul className="mt-3 divide-y divide-[#dfe7e1] border-y border-[#dfe7e1]">
                  {request.items.map((item) => (
                    <li
                      key={item.productId}
                      className="flex justify-between gap-2 py-2.5 text-sm"
                    >
                      <span>{item.name ?? 'Produk'}</span>
                      <strong className="whitespace-nowrap tabular-nums">
                        {item.quantity} {item.unit ?? ''}
                      </strong>
                    </li>
                  ))}
                </ul>

                {showCode && order.voucher && (
                  <div className="mt-4 rounded-xl border border-[#b9d7c3] bg-[#e9f4e8] p-4">
                    <small className="mb-1.5 font-medium text-[#113e30]">
                      Kode voucher pengambilan (berikan kepada kios):
                    </small>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <code className="break-all text-sm font-semibold text-[#113e30] tabular-nums">
                        {order.voucher}
                      </code>
                      <CopyCodeButton code={order.voucher} />
                    </div>
                  </div>
                )}

                {order.status === 'HANDED_OVER' && (
                  <div className="mt-4 rounded-xl border border-[#f5dfa6] bg-[#fffaf0] p-4 text-xs text-[#815007]">
                    <p className="font-medium">
                      Kios telah mencatat penyerahan barang. Konfirmasi di bawah
                      hanya jika seluruh barang sudah Anda terima dengan sesuai.
                    </p>
                    <ConfirmReceiptButton orderId={order.id} />
                  </div>
                )}

                {order.status === 'RECEIVED' && (
                  <p className="mt-3 rounded-xl bg-[#daf4df] p-3 text-xs font-medium text-[#11633b]">
                    Barang telah diterima. Penyelesaian virtual selesai tercatat
                    di menu Modal saya.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
