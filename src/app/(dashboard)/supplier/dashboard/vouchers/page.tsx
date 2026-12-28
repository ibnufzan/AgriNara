import { supplierContext, supplierOrdersData } from '@/features/supplier/data';
import {
  SupplierVouchersClient,
  type ReadyVoucherOrder,
} from '@/features/supplier/vouchers-client';

export default async function SupplierVouchersPage() {
  const { scope } = await supplierContext();
  const { orders } = await supplierOrdersData(scope);

  const readyOrders: ReadyVoucherOrder[] = orders
    .filter((row) => row.order.status === 'READY')
    .map((row) => ({
      orderId: row.order.id,
      contractNumber: row.number,
      farmerName: row.meta.farmerName,
      summary: row.request.items
        .map((i) => `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`)
        .join(', '),
      total: String(row.request.total),
      status: row.order.status,
    }));

  const handedOverCount = orders.filter(
    (row) =>
      row.order.status === 'HANDED_OVER' || row.order.status === 'RECEIVED',
  ).length;

  const failedOrCancelledCount = orders.filter(
    (row) =>
      row.order.status === 'CANCELLED' ||
      row.order.status === 'REJECTED' ||
      (row.order.status === 'READY' && row.voucherExpired),
  ).length;

  return (
    <SupplierVouchersClient
      readyOrders={readyOrders}
      handedOverCount={handedOverCount}
      failedOrCancelledCount={failedOrCancelledCount}
    />
  );
}
