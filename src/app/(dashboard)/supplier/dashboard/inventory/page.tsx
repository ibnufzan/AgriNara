import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Package,
  Search,
} from 'lucide-react';
import { StockAdjustForm } from '@/features/supplier/actions';
import { StockStatusBadge } from '@/features/supplier/badges';
import {
  LOW_STOCK_THRESHOLD,
  formatStockInt,
  parseStockNumber,
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

export default async function SupplierInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { scope } = await supplierContext();
  const { catalog } = await supplierDashboardData(scope);

  const query = ((await searchParams).q ?? '').trim();
  const filtered = catalog.filter(
    (item) => !query || item.name.toLowerCase().includes(query.toLowerCase()),
  );

  let totalStock = 0;
  let safeStock = 0;
  let lowCount = 0;
  let restockCount = 0;

  for (const item of catalog) {
    const qty = Math.trunc(parseStockNumber(item.available));
    totalStock += qty;
    if (qty > LOW_STOCK_THRESHOLD) safeStock += qty;
    if (qty <= LOW_STOCK_THRESHOLD) lowCount += 1;
    if (qty <= 0) restockCount += 1;
  }

  return (
    <>
      <div className="title">
        <div>
          <h1>Persediaan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau dan kelola stok produk di kios.
          </p>
        </div>
      </div>

      {/* Toolbar: Search above KPI cards matching Preview v1 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form
          action="/supplier/dashboard/inventory"
          method="get"
          className="supplier-search-bar"
        >
          <Search size={17} aria-hidden="true" />
          <label htmlFor="inventory-search-input" className="sr-only">
            Cari produk di persediaan
          </label>
          <input
            id="inventory-search-input"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Cari produk..."
          />
        </form>
      </div>

      {/* 4 tonal KPI cards */}
      <section className="supplier-metrics" aria-label="Ringkasan stok kios">
        <div className="supplier-metric tone-green">
          <span className="supplier-metric-icon" aria-hidden="true">
            <Package size={22} />
          </span>
          <div className="supplier-metric-copy">
            <span>Total Stok</span>
            <strong className="tabular-nums">
              {totalStock.toLocaleString('id-ID')}
            </strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="supplier-metric tone-blue">
          <span className="supplier-metric-icon" aria-hidden="true">
            <CheckCircle2 size={22} />
          </span>
          <div className="supplier-metric-copy">
            <span>Stok Aman</span>
            <strong className="tabular-nums">
              {safeStock.toLocaleString('id-ID')}
            </strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="supplier-metric tone-amber">
          <span className="supplier-metric-icon" aria-hidden="true">
            <AlertTriangle size={22} />
          </span>
          <div className="supplier-metric-copy">
            <span>Stok Menipis</span>
            <strong className="tabular-nums">{lowCount}</strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="supplier-metric tone-red">
          <span className="supplier-metric-icon" aria-hidden="true">
            <AlertCircle size={22} />
          </span>
          <div className="supplier-metric-copy">
            <span>Perlu Restok</span>
            <strong className="tabular-nums">{restockCount}</strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      </section>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <Layers size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada data persediaan produk.
            </p>
            <small className="text-[#3b4a58]">
              Tambahkan produk di menu Katalog Produk untuk mulai memantau stok
              tersedia.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Stok Saat Ini</th>
                  <th>Batas Minimum</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#def8e2] text-[#0a9b26]">
                          <Layers size={16} aria-hidden="true" />
                        </span>
                        <strong className="text-sm text-[#101719]">
                          {item.name}
                        </strong>
                      </div>
                    </td>
                    <td className="font-bold text-[#101719] tabular-nums">
                      {formatStockInt(item.available)} {item.unit}
                    </td>
                    <td className="text-[#3b4a58] tabular-nums">
                      {LOW_STOCK_THRESHOLD} {item.unit}
                    </td>
                    <td>
                      <StockStatusBadge available={item.available} />
                    </td>
                    <td>
                      <details>
                        <summary className="cursor-pointer text-xs font-semibold text-[#08752a]">
                          Sesuaikan stok
                        </summary>
                        <div className="mt-2 min-w-[240px]">
                          <StockAdjustForm
                            productId={item.id}
                            productName={item.name}
                            currentAvailable={item.available}
                            unit={item.unit}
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
