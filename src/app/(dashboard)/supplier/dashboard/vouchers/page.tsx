import { TicketCheck } from 'lucide-react';
import { money } from '@/features/contracts/model';
import { VoucherHandoverForm } from '@/features/supplier/actions';
import { OrderStatusBadge, dateTimeLabel } from '@/features/supplier/badges';
import {
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

export default async function SupplierVouchersPage() {
  const { scope } = await supplierContext();
  const { orders } = await supplierDashboardData(scope);

  const readyOrders = orders.filter((row) => row.order.status === 'READY');
  const handedOverOrders = orders.filter(
    (row) => row.order.status === 'HANDED_OVER',
  );
  const completedOrders = orders.filter(
    (row) => row.order.status === 'RECEIVED',
  );

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">Meja kasir penyerahan</p>
          <h1>Validasi voucher</h1>
        </div>
      </div>

      <section className="panel space-y-4">
        <div>
          <h2>Siap divalidasi dan diserahkan</h2>
          <p className="mt-1 text-sm text-[#52685e]">
            Minta kode voucher pengambilan dari petani, lalu tempel atau ketik
            kode tersebut sebelum menyerahkan barang. Kode voucher tidak
            ditampilkan di sisi kios demi keamanan transaksi.
          </p>
        </div>

        {!readyOrders.length ? (
          <div className="empty">
            <TicketCheck size={28} aria-hidden="true" />
            <p className="font-medium text-[#113e30]">
              Tidak ada pesanan siap serah terima saat ini
            </p>
            <small>
              Pesanan akan muncul di meja validasi ini setelah statusnya diubah
              menjadi siap diambil.
            </small>
          </div>
        ) : (
          <div className="divide-y divide-[#dfe7e1]">
            {readyOrders.map(
              ({ request, order, number, meta, voucherExpired }) => {
                const expired = voucherExpired;

                return (
                <article
                  key={order.id}
                  className="space-y-3 py-5 first:pt-2 last:pb-1"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#113e30]">
                          {number}
                        </h3>
                        <OrderStatusBadge status={order.status} />
                        {expired && (
                          <span className="inline-flex items-center rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-[#9e351c]">
                            Voucher kedaluwarsa
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#52685e]">
                        Petani:{' '}
                        <span className="font-medium text-[#113e30]">
                          {meta.farmerName}
                        </span>{' '}
                        · {meta.companyName}
                      </p>
                      {order.voucherExpiresAt && (
                        <small className="text-xs">
                          Berlaku sampai: {dateTimeLabel(order.voucherExpiresAt)}
                        </small>
                      )}
                    </div>
                    <p className="text-lg font-semibold text-[#113e30] tabular-nums">
                      {money(request.total)}
                    </p>
                  </div>

                  <ul className="space-y-1 text-sm text-[#113e30]">
                    {request.items.map((item) => (
                      <li key={item.productId} className="tabular-nums">
                        {item.name ?? 'Produk'} · {item.quantity}{' '}
                        {item.unit ?? 'unit'}
                      </li>
                    ))}
                  </ul>

                  <VoucherHandoverForm
                    orderId={order.id}
                    contractNumber={number}
                  />
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel space-y-3">
        <div>
          <h2>Menunggu konfirmasi penerimaan petani</h2>
          <p className="mt-1 text-sm text-[#52685e]">
            Barang sudah divalidasi dan diserahkan. Settlement virtual selesai
            setelah petani mengonfirmasi penerimaan di dashboardnya.
          </p>
        </div>

        {!handedOverOrders.length ? (
          <p className="text-sm text-[#52685e]">
            Tidak ada serah terima yang sedang menunggu konfirmasi petani.
          </p>
        ) : (
          <div className="scroll">
            <table className="!mt-2">
              <thead>
                <tr>
                  <th>Kontrak</th>
                  <th>Petani</th>
                  <th>Perusahaan</th>
                  <th>Item</th>
                  <th className="text-right">Nilai</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {handedOverOrders.map(({ request, order, number, meta }) => (
                  <tr key={order.id}>
                    <td className="font-medium">{number}</td>
                    <td>{meta.farmerName}</td>
                    <td>{meta.companyName}</td>
                    <td>
                      {request.items
                        .map((i) => `${i.name ?? 'Produk'} (${i.quantity})`)
                        .join(', ')}
                    </td>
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
        )}
      </section>

      <section className="panel space-y-3">
        <h2>Riwayat serah terima selesai</h2>
        {!completedOrders.length ? (
          <p className="text-sm text-[#52685e]">
            Belum ada riwayat serah terima yang dikonfirmasi petani.
          </p>
        ) : (
          <div className="scroll">
            <table className="!mt-2">
              <thead>
                <tr>
                  <th>Tanggal diperbarui</th>
                  <th>Kontrak</th>
                  <th>Petani</th>
                  <th>Perusahaan</th>
                  <th className="text-right">Nilai</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {completedOrders.map(({ request, order, number, meta }) => (
                  <tr key={order.id}>
                    <td>{dateTimeLabel(order.updatedAt)}</td>
                    <td className="font-medium">{number}</td>
                    <td>{meta.farmerName}</td>
                    <td>{meta.companyName}</td>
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
        )}
      </section>
    </>
  );
}
