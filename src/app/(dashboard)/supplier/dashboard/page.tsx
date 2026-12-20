import { notFound } from 'next/navigation';
import { profile } from '@/server/auth/access';
import { activeSupplier, supplierCatalog } from '@/server/services/procurement';
import { TradePanel } from '@/features/operations/trade-panel';
import { OperationForm } from '@/features/operations/form';
import { Input } from '@/features/operations/fields';
import { money } from '@/features/contracts/model';

export default async function Page() {
  const account = await profile();
  if (account?.status !== 'active') notFound();
  const supplier = await activeSupplier(account.id);
  if (!supplier) notFound();
  const scope = {
    role: 'supplier',
    userId: account.id,
    supplierId: supplier.id,
  } as const;
  const items = await supplierCatalog(scope);
  return (
    <div className="standalone">
      <div className="title">
        <h1>Ruang kerja kios</h1>
      </div>
      <TradePanel scope={scope} />
      <section className="panel">
        <h2>Katalog dan stok</h2>
        <details className="mt-4">
          <summary>Tambah produk</summary>
          <OperationForm
            url="/api/v1/products?role=supplier"
            label="Tambah produk"
          >
            <ProductFields />
          </OperationForm>
        </details>
        {items.map((item) => (
          <details key={item.id} className="mt-4 border-t pt-3">
            <summary>
              {item.name} · {money(item.unitPrice)} · {item.available} tersedia
              · {item.reserved} dicadangkan
            </summary>
            <OperationForm
              url={'/api/v1/products/' + item.id + '?role=supplier'}
              label="Simpan produk"
              method="PATCH"
            >
              <ProductFields
                item={{ ...item, unitPrice: String(item.unitPrice) }}
              />
            </OperationForm>
          </details>
        ))}
      </section>
    </div>
  );
}

function ProductFields({
  item,
}: {
  item?: { name: string; unit: string; unitPrice: string; available: string };
}) {
  return (
    <div className="fields">
      <Input name="name" label="Nama produk" value={item?.name} />
      <Input name="unit" label="Satuan" value={item?.unit} />
      <Input
        name="unitPrice"
        label="Harga satuan (Rp)"
        type="number"
        value={item?.unitPrice}
      />
      <Input
        name="available"
        label="Stok tersedia"
        type="number"
        value={item?.available ?? '0'}
      />
    </div>
  );
}
