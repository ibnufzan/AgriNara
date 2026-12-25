import { money } from '@/features/contracts/model';
import {
  SupplierCatalogClient,
  type CatalogCategory,
  type SerializedCatalogItem,
} from '@/features/supplier/catalog-client';
import {
  formatStockInt,
  parseStockNumber,
  supplierCatalogList,
  supplierContext,
} from '@/features/supplier/data';

function inferCategory(name: string): CatalogCategory {
  const lower = name.toLowerCase();
  if (
    lower.includes('pupuk') ||
    lower.includes('npk') ||
    lower.includes('urea') ||
    lower.includes('dolomit')
  ) {
    return 'Pupuk';
  }
  if (lower.includes('benih') || lower.includes('bibit')) {
    return 'Benih';
  }
  if (
    lower.includes('pestisida') ||
    lower.includes('fungisida') ||
    lower.includes('insektisida') ||
    lower.includes('abamectin') ||
    lower.includes('herbisida')
  ) {
    return 'Pestisida';
  }
  return 'Lainnya';
}

export default async function SupplierCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string; create?: string }>;
}) {
  const { scope } = await supplierContext();
  const [catalog, params] = await Promise.all([
    supplierCatalogList(scope),
    searchParams,
  ]);

  const items: SerializedCatalogItem[] = catalog.map((item) => ({
    id: item.id,
    name: item.name,
    category: inferCategory(item.name),
    unit: item.unit,
    unitPrice: String(item.unitPrice),
    unitPriceLabel: money(item.unitPrice),
    available: item.available,
    stockIntLabel: formatStockInt(item.available),
    hasStock: parseStockNumber(item.available) > 0,
  }));

  return (
    <>
      <div className="title">
        <div>
          <h1>Katalog Produk</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola daftar produk yang tersedia di kios.
          </p>
        </div>
      </div>

      <SupplierCatalogClient
        items={items}
        initialQuery={(params.q ?? '').trim()}
        initialCat={params.cat ?? 'Semua'}
        initialCreate={params.create === '1'}
      />
    </>
  );
}
