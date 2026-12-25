'use client';

import { useMemo, useState } from 'react';
import { Package, Plus, Search } from 'lucide-react';
import { ProductCreateForm, ProductEditForm } from '@/features/supplier/actions';

export type CatalogCategory = 'Pupuk' | 'Benih' | 'Pestisida' | 'Lainnya';

export type SerializedCatalogItem = {
  id: string;
  name: string;
  category: CatalogCategory;
  unit: string;
  unitPrice: string;
  unitPriceLabel: string;
  available: string;
  stockIntLabel: string;
  hasStock: boolean;
};

const CATEGORIES = ['Semua', 'Pupuk', 'Benih', 'Pestisida', 'Lainnya'] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

export function SupplierCatalogClient({
  items,
  initialQuery = '',
  initialCat = 'Semua',
  initialCreate = false,
}: {
  items: SerializedCatalogItem[];
  initialQuery?: string;
  initialCat?: string;
  initialCreate?: boolean;
}) {
  const validInitialCat: CategoryFilter = CATEGORIES.includes(
    initialCat as CategoryFilter,
  )
    ? (initialCat as CategoryFilter)
    : 'Semua';

  const [query, setQuery] = useState(initialQuery);
  const [activeCat, setActiveCat] = useState<CategoryFilter>(validInitialCat);
  const [showCreate, setShowCreate] = useState(initialCreate);

  const counts = useMemo(() => {
    const map: Record<CategoryFilter, number> = {
      Semua: items.length,
      Pupuk: 0,
      Benih: 0,
      Pestisida: 0,
      Lainnya: 0,
    };
    for (const item of items) {
      map[item.category] += 1;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = activeCat === 'Semua' || item.category === activeCat;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [items, activeCat, query]);

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center gap-3">
        <form
          onSubmit={(event) => event.preventDefault()}
          className="supplier-search-bar"
          role="search"
        >
          <Search size={17} aria-hidden="true" />
          <label htmlFor="catalog-search-input" className="sr-only">
            Cari nama produk
          </label>
          <input
            id="catalog-search-input"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama produk..."
          />
        </form>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          aria-expanded={showCreate}
          className="primary min-h-[44px] cursor-pointer rounded-full px-5 hover:no-underline"
        >
          <Plus size={17} aria-hidden="true" />
          <span>{showCreate ? 'Tutup Form' : 'Tambah Produk'}</span>
        </button>
      </div>

      {showCreate && (
        <section className="panel border-[#c6e5cd]">
          <h2 className="mb-2">Tambah Produk Baru</h2>
          <ProductCreateForm />
        </section>
      )}

      <nav
        aria-label="Filter kategori produk"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {CATEGORIES.map((cat) => {
          const isCurrent = activeCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              aria-pressed={isCurrent}
              className={
                'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{cat}</span>
              <span className="tabular-nums">({counts[cat]})</span>
            </button>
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
                {filtered.map((item) => (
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
                      {item.stockIntLabel} {item.unit}
                    </td>
                    <td className="font-semibold text-[#101719] tabular-nums">
                      {item.unitPriceLabel}
                    </td>
                    <td>
                      <span
                        className={
                          'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                          (item.hasStock
                            ? 'bg-[#def8e2] text-[#08752a]'
                            : 'bg-[#eef2f7] text-[#3b4a58]')
                        }
                      >
                        {item.hasStock ? 'Aktif' : 'Stok habis'}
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
                              unitPrice: item.unitPrice,
                              available: item.available,
                            }}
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
