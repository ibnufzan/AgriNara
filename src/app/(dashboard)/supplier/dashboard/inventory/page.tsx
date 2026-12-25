import {
  LOW_STOCK_THRESHOLD,
  formatStockInt,
  parseStockNumber,
  supplierCatalogList,
  supplierContext,
} from '@/features/supplier/data';
import {
  SupplierInventoryClient,
  type SerializedInventoryItem,
} from '@/features/supplier/inventory-client';

export default async function SupplierInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { scope } = await supplierContext();
  const [catalog, params] = await Promise.all([
    supplierCatalogList(scope),
    searchParams,
  ]);

  let totalStock = 0;
  let safeStock = 0;
  let lowCount = 0;
  let restockCount = 0;

  const items: SerializedInventoryItem[] = [];
  for (const item of catalog) {
    const qty = Math.trunc(parseStockNumber(item.available));
    totalStock += qty;
    if (qty > LOW_STOCK_THRESHOLD) safeStock += qty;
    if (qty <= LOW_STOCK_THRESHOLD) lowCount += 1;
    if (qty <= 0) restockCount += 1;

    items.push({
      id: item.id,
      name: item.name,
      unit: item.unit,
      available: item.available,
      stockIntLabel: formatStockInt(item.available),
    });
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

      <SupplierInventoryClient
        items={items}
        stats={{
          totalStockLabel: totalStock.toLocaleString('id-ID'),
          safeStockLabel: safeStock.toLocaleString('id-ID'),
          lowCount,
          restockCount,
          lowThreshold: LOW_STOCK_THRESHOLD,
        }}
        initialQuery={(params.q ?? '').trim()}
      />
    </>
  );
}
