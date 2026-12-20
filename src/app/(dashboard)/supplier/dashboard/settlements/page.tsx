import { Info, Wallet } from 'lucide-react';
import { money } from '@/features/contracts/model';
import { OrderStatusBadge, dateTimeLabel } from '@/features/supplier/badges';
import {
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

function percentage(part: bigint, total: bigint): number {
  if (total <= 0n || part <= 0n) return 0;
  return Number((part * 1000n) / total) / 10;
}

export default async function SupplierSettlementsPage() {
  const { scope } = await supplierContext();
  const { orders, totals } = await supplierDashboardData(scope);

  const settledOrders = orders.filter((row) => row.order.status === 'RECEIVED');
  const awaitingOrders = orders.filter(
    (row) => row.order.status === 'HANDED_OVER',
  );

  const grandTotal =
    totals.settledTotal +
    totals.awaitingReceiptTotal +
    totals.activePipelineTotal +
    totals.cancelledOrRejectedTotal;

  const settledPct = percentage(totals.settledTotal, grandTotal);
  const awaitingPct = percentage(totals.awaitingReceiptTotal, grandTotal);
  const activePct = percentage(totals.activePipelineTotal, grandTotal);
  const closedPct = percentage(totals.cancelledOrRejectedTotal, grandTotal);

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">Kios dan keuangan</p>
          <h1>Settlement virtual</h1>
        </div>
      </div>

      <section className="funds">
        <h2>Total settlement virtual selesai</h2>
        <strong className="mt-2 tabular-nums">
          {money(totals.settledTotal)}
        </strong>

        <div
          className="track"
          role="img"
          aria-label="Komposisi settlement virtual kios"
        >
          {settledPct > 0 && (
            <div style={{ width: `${settledPct}%`, background: '#c9f68a' }} />
          )}
          {awaitingPct > 0 && (
            <div style={{ width: `${awaitingPct}%`, background: '#81d5c6' }} />
          )}
          {activePct > 0 && (
            <div style={{ width: `${activePct}%`, background: '#ffd283' }} />
          )}
          {closedPct > 0 && (
            <div style={{ width: `${closedPct}%`, background: '#cbd5d0' }} />
          )}
        </div>

        <div className="balances sm:!grid-cols-2 lg:!grid-cols-4">
          <div>
            <span>
              <i style={{ background: '#c9f68a' }} aria-hidden="true" />
              Selesai diterima
            </span>
            <b className="tabular-nums">{money(totals.settledTotal)}</b>
          </div>
          <div>
            <span>
              <i style={{ background: '#81d5c6' }} aria-hidden="true" />
              Menunggu konfirmasi petani
            </span>
            <b className="tabular-nums">
              {money(totals.awaitingReceiptTotal)}
            </b>
          </div>
          <div>
            <span>
              <i style={{ background: '#ffd283' }} aria-hidden="true" />
              Pesanan aktif berjalan
            </span>
            <b className="tabular-nums">{money(totals.activePipelineTotal)}</b>
          </div>
          <div>
            <span>
              <i style={{ background: '#cbd5d0' }} aria-hidden="true" />
              Dibatalkan / ditolak
            </span>
            <b className="tabular-nums">
              {money(totals.cancelledOrRejectedTotal)}
            </b>
          </div>
        </div>
      </section>

      <div
        role="note"
        className="mb-5 flex items-start gap-3 rounded-[14px] border border-[#c6d6cc] bg-[#e9f4e8] px-4 py-3 text-sm text-[#113e30]"
      >
        <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#167549]" />
        <p>
          Catatan ini adalah <strong>settlement virtual (simulasi)</strong>{' '}
          untuk membantu rekonsiliasi tagihan antara kios dan perusahaan mitra.
          AgriNara tidak melakukan transfer dana otomatis ke rekening bank kios.
        </p>
      </div>

      {awaitingOrders.length > 0 && (
        <section className="panel space-y-3">
          <div>
            <h2>Menunggu konfirmasi petani</h2>
            <p className="mt-1 text-sm text-[#52685e]">
              Pesanan berikut sudah diserahkan melalui validasi voucher dan akan
              masuk ke buku settlement selesai setelah petani mengonfirmasi
              penerimaan barang.
            </p>
          </div>
          <div className="scroll">
            <table className="!mt-0">
              <thead>
                <tr>
                  <th>Tanggal serah terima</th>
                  <th>Nomor kontrak</th>
                  <th>Perusahaan mitra</th>
                  <th>Petani</th>
                  <th className="text-right">Nilai</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {awaitingOrders.map(({ request, order, number, meta }) => (
                  <tr key={order.id}>
                    <td>{dateTimeLabel(order.updatedAt)}</td>
                    <td className="font-medium">{number}</td>
                    <td>{meta.companyName}</td>
                    <td>{meta.farmerName}</td>
                    <td className="text-right font-medium tabular-nums">
                      {money(request.total)}
                    </td>
                    <td>
                      <OrderStatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel space-y-3">
        <h2>Buku besar settlement selesai</h2>
        {!settledOrders.length ? (
          <div className="empty">
            <Wallet size={28} aria-hidden="true" />
            <p className="font-medium text-[#113e30]">
              Belum ada settlement virtual yang selesai
            </p>
            <small>
              Settlement tercatat otomatis saat petani mengonfirmasi penerimaan
              barang hasil pengadaan.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table className="!mt-0">
              <thead>
                <tr>
                  <th>Tanggal selesai</th>
                  <th>Nomor kontrak</th>
                  <th>Perusahaan mitra</th>
                  <th>Petani</th>
                  <th>Ringkasan item</th>
                  <th className="text-right">Nilai settlement</th>
                </tr>
              </thead>
              <tbody>
                {settledOrders.map(({ request, order, number, meta }) => (
                  <tr key={order.id}>
                    <td>{dateTimeLabel(order.updatedAt)}</td>
                    <td className="font-medium">{number}</td>
                    <td>{meta.companyName}</td>
                    <td>{meta.farmerName}</td>
                    <td>
                      {request.items
                        .map(
                          (item) =>
                            `${item.name ?? 'Produk'} (${item.quantity} ${item.unit ?? 'unit'})`,
                        )
                        .join(', ')}
                    </td>
                    <td className="text-right font-semibold text-[#11633b] tabular-nums">
                      {money(request.total)}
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
