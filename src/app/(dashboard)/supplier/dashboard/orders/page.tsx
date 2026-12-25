import { money } from '@/features/contracts/model';
import { supplierContext, supplierOrdersData } from '@/features/supplier/data';
import {
  SupplierOrdersClient,
  type OrderFilter,
  type SerializedSupplierOrder,
} from '@/features/supplier/orders-client';

export default async function SupplierOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { scope } = await supplierContext();
  const [{ orders }, params] = await Promise.all([
    supplierOrdersData(scope),
    searchParams,
  ]);

  const rawStatus = (params.status ?? 'ALL').toUpperCase();
  const initialStatus: OrderFilter =
    rawStatus === 'WAITING' ||
    rawStatus === 'PROCESSING' ||
    rawStatus === 'READY' ||
    rawStatus === 'DONE'
      ? rawStatus
      : 'ALL';

  const serialized: SerializedSupplierOrder[] = orders.map((row) => {
    const summary = row.request.items
      .map((i) => `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`)
      .join(', ');
    const itemsText = row.request.items.map((i) => i.name ?? '').join(' ');
    return {
      id: row.order.id,
      number: row.number,
      status: row.order.status,
      farmerName: row.meta.farmerName,
      companyName: row.meta.companyName,
      summary,
      searchText: `${row.number} ${row.meta.farmerName} ${itemsText}`.toLowerCase(),
      totalLabel: money(row.request.total),
    };
  });

  return (
    <>
      <div className="title">
        <div>
          <h1>Pesanan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola seluruh pesanan pengadaan dari petani mitra.
          </p>
        </div>
      </div>

      <SupplierOrdersClient
        orders={serialized}
        initialStatus={initialStatus}
        initialQuery={(params.q ?? '').trim()}
      />
    </>
  );
}
