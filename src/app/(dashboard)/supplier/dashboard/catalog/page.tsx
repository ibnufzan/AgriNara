import Link from 'next/link';
import { Package, Plus, Search } from 'lucide-react';
import { money } from '@/features/contracts/model';
import {
  ProductCreateForm,
  ProductEditForm,
} from '@/features/supplier/actions';
import {
  formatStockInt,
  parseStockNumber,
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

function inferCategory(name: string): 'Pupuk' | 'Benih' | 'Pestisida' | 'Lainnya' {
  const lower = name.toLowerCase();
  if (lower.includes('pupuk') || lower.includes('npk') || lower.includes('urea') || lower.includes('dolomit')) {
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
  const { catalog } = await supplierDashboardData(scope);

  const params = await searchParams;
  const query = (params.q ?? '').trim();
  const activeCat = params.cat ?? 'Semua';
  const showCreate = params.create === '1';

  const enriched = catalog.map((item) => ({
    ...item,
    category: inferCategory(item.name),
  }));

  const categories = ['Semua', 'Pupuk', 'Benih', 'Pestisida', 'Lainnya'] as const;
  const filtered = enriched.filter((item) => {
    const matchCat = activeCat === 'Semua' || item.category === activeCat;
    const matchQ =
      !query ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const root = '/supplier/dashboard/catalog';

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

      {/* Toolbar: Search + Tambah Produk inline matching Preview v1 */}
      <div className="mb-3.5 flex flex-wrap items-center gap-3">
        <form action={root} method="get" className="supplier-search-bar">
          <Search size={17} aria-hidden="true" />
          <label htmlFor="catalog-search-input" className="sr-only">
            Cari nama produk
          </label>
          <input
            id="catalog-search-input"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Cari nama produk..."
          />
          {activeCat !== 'Semua' && (
            <input type="hidden" name="cat" value={activeCat} />
          )}
        </form>
        <Link
          href={showCreate ? root : `${root}?create=1`}
          className="primary min-h-[44px] rounded-full px-5 hover:no-underline"
        >
          <Plus size={17} aria-hidden="true" />
          <span>{showCreate ? 'Tutup Form' : 'Tambah Produk'}</span>
        </Link>
      </div>

      {showCreate && (
        <section className="panel border-[#c6e5cd]">
          <h2 className="mb-2">Tambah Produk Baru</h2>
          <ProductCreateForm />
        </section>
      )}

      {/* Category filter pills */}
      <nav
        aria-label="Filter kategori produk"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {categories.map((cat) => {
          const count =
            cat === 'Semua'
              ? enriched.length
              : enriched.filter((i) => i.category === cat).length;
          const isCurrent = activeCat === cat;
          const qs = new URLSearchParams();
          if (cat !== 'Semua') qs.set('cat', cat);
          if (query) qs.set('q', query);
          const href = qs.toString() ? `${root}?${qs.toString()}` : root;
          return (
            <Link
              key={cat}
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{cat}</span>
              <span className="tabular-nums">({count})</span>
            </Link>
          );
        })}
      </nav>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <Package size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada produk di katalog kios.
            </p>
            <small className="text-[#3b4a58]">
              Tekan tombol Tambah Produk untuk mulai menambahkan pupuk, benih,
              atau pestisida yang dijual di kios Anda.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Stok</th>
                  <th>Harga</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const hasStock = parseStockNumber(item.available) > 0;
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#def8e2] text-[#0a9b26]">
                            <Package size={17} aria-hidden="true" />
                          </span>
                          <div>
                            <strong className="block text-sm text-[#101719]">
                              {item.name}
                            </strong>
                            <small className="text-xs text-[#3b4a58]">
                              {item.category}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td className="tabular-nums">
                        {formatStockInt(item.available)} {item.unit}
                      </td>
                      <td className="font-semibold text-[#101719] tabular-nums">
                        {money(item.unitPrice)}
                      </td>
                      <td>
                        <span
                          className={
                            'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                            (hasStock
                              ? 'bg-[#def8e2] text-[#08752a]'
                              : 'bg-[#eef2f7] text-[#3b4a58]')
                          }
                        >
                          {hasStock ? 'Aktif' : 'Stok habis'}
                        </span>
                      </td>
                      <td>
                        <details>
                          <summary className="cursor-pointer text-xs font-semibold text-[#08752a]">
                            Ubah
                          </summary>
                          <div className="mt-2 min-w-[260px]">
                            <ProductEditForm
                              product={{
                                id: item.id,
                                name: item.name,
                                unit: item.unit,
                                unitPrice: String(item.unitPrice),
                                available: item.available,
                              }}
                            />
                          </div>
                        </details>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
