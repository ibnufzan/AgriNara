import { Package, Plus } from 'lucide-react';
import { money } from '@/features/contracts/model';
import {
  ProductCreateForm,
  ProductEditForm,
  StockAdjustForm,
} from '@/features/supplier/actions';
import { StockStatusBadge } from '@/features/supplier/badges';
import {
  LOW_STOCK_THRESHOLD,
  formatStockInt,
  integerStockString,
  parseStockNumber,
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

export default async function SupplierInventoryPage() {
  const { scope } = await supplierContext();
  const { catalog } = await supplierDashboardData(scope);

  const totalSku = catalog.length;
  const safeCount = catalog.filter(
    (item) => parseStockNumber(item.available) > LOW_STOCK_THRESHOLD,
  ).length;
  const lowOrEmptyCount = catalog.filter(
    (item) => parseStockNumber(item.available) <= LOW_STOCK_THRESHOLD,
  ).length;
  const totalReservedUnits = catalog.reduce(
    (sum, item) => sum + Math.trunc(parseStockNumber(item.reserved)),
    0,
  );

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">Kios dan keuangan</p>
          <h1>Katalog dan persediaan</h1>
        </div>
      </div>

      <section className="metrics" aria-label="Ringkasan persediaan">
        <div>
          <small>Total produk (SKU)</small>
          <strong className="mt-1 tabular-nums">{totalSku}</strong>
        </div>
        <div>
          <small>Stok aman</small>
          <strong className="mt-1 tabular-nums">{safeCount}</strong>
          <small className="mt-1">Lebih dari {LOW_STOCK_THRESHOLD} unit</small>
        </div>
        <div>
          <small>Menipis / habis</small>
          <strong className="mt-1 tabular-nums">{lowOrEmptyCount}</strong>
          <small className="mt-1">Perlu restok segera</small>
        </div>
        <div>
          <small>Unit dicadangkan</small>
          <strong className="mt-1 tabular-nums">
            {new Intl.NumberFormat('id-ID').format(totalReservedUnits)}
          </strong>
          <small className="mt-1">Untuk pesanan aktif</small>
        </div>
      </section>

      <section className="panel">
        <details>
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-base font-semibold text-[#113e30] [&::-webkit-details-marker]:hidden">
            <Plus size={18} aria-hidden="true" className="text-[#167549]" />
            <span>Tambah produk baru ke katalog</span>
          </summary>
          <div className="mt-3 border-t border-[#dfe7e1] pt-3">
            <ProductCreateForm />
          </div>
        </details>
      </section>

      <section className="panel space-y-4">
        <div>
          <h2>Daftar persediaan kios</h2>
          <p className="mt-1 text-sm text-[#52685e]">
            Stok dicadangkan terkunci otomatis saat pesanan disetujui petugas
            dan tidak dapat dipakai untuk pesanan baru sebelum transaksi selesai
            atau dibatalkan.
          </p>
        </div>

        {!catalog.length ? (
          <div className="empty">
            <Package size={28} aria-hidden="true" />
            <p className="font-medium text-[#113e30]">
              Belum ada produk di katalog kios
            </p>
            <small>
              Tambahkan pupuk, benih, atau pestisida agar petugas lapangan dapat
              membuat pengadaan ke kios Anda.
            </small>
          </div>
        ) : (
          <>
            <div className="scroll">
              <table className="!mt-0">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th className="text-right">Harga satuan</th>
                    <th className="text-right">Tersedia</th>
                    <th className="text-right">Dicadangkan</th>
                    <th>Status stok</th>
                    <th>Sesuaikan stok tersedia</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="font-medium text-[#113e30]">
                          {item.name}
                        </div>
                        <small>Satuan: {item.unit}</small>
                      </td>
                      <td className="text-right font-medium tabular-nums">
                        {money(item.unitPrice)}
                      </td>
                      <td className="text-right tabular-nums">
                        {formatStockInt(item.available)}
                      </td>
                      <td className="text-right tabular-nums">
                        {formatStockInt(item.reserved)}
                      </td>
                      <td>
                        <StockStatusBadge available={item.available} />
                      </td>
                      <td>
                        <StockAdjustForm
                          productId={item.id}
                          productName={item.name}
                          currentAvailable={item.available}
                          unit={item.unit}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#dfe7e1] pt-4">
              <h3 className="text-base font-semibold text-[#113e30]">
                Ubah nama, satuan, atau harga produk
              </h3>
              <p className="mt-1 text-sm text-[#52685e]">
                Perubahan harga satuan hanya berlaku untuk pengadaan baru dan
                tidak mengubah pesanan yang sedang berjalan.
              </p>
              <div className="mt-3 divide-y divide-[#dfe7e1]">
                {catalog.map((item) => (
                  <details key={item.id} className="py-3">
                    <summary className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 text-sm font-medium text-[#113e30]">
                      <span>
                        {item.name} ({item.unit})
                      </span>
                      <span className="text-xs text-[#52685e] tabular-nums">
                        {money(item.unitPrice)} · {integerStockString(item.available)}{' '}
                        tersedia
                      </span>
                    </summary>
                    <ProductEditForm
                      product={{
                        id: item.id,
                        name: item.name,
                        unit: item.unit,
                        unitPrice: String(item.unitPrice),
                        available: item.available,
                      }}
                    />
                  </details>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
}
