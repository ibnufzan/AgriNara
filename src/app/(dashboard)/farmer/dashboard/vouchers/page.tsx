import { dateLabel, money } from '@/features/contracts/model';
import { farmerContext, farmerVouchersData } from '@/features/farmer/data';
import {
  FarmerVouchersClient,
  type FarmerVoucherFilter,
  type SerializedFarmerVoucher,
} from '@/features/farmer/vouchers-client';

export default async function FarmerVouchersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { scope } = await farmerContext();
  const [{ trades, nowMs }, params] = await Promise.all([
    farmerVouchersData(scope),
    searchParams,
  ]);

  const rawStatus = params.status?.toUpperCase() ?? 'ALL';
  const initialFilter: FarmerVoucherFilter =
    rawStatus === 'ACTIVE' ||
    rawStatus === 'USED' ||
    rawStatus === 'EXPIRED'
      ? rawStatus
      : 'ALL';

  const vouchers: SerializedFarmerVoucher[] = trades
    .filter(
      (row): row is typeof row & { order: NonNullable<typeof row.order> } =>
        Boolean(row.order),
    )
    .map(({ request, order, supplier, number }) => {
      const isExpired =
        Boolean(order.voucherExpiresAt) &&
        new Date(order.voucherExpiresAt!).getTime() < nowMs &&
        ['CONFIRMED', 'PREPARING', 'READY'].includes(order.status);
      const isUsed =
        order.status === 'HANDED_OVER' || order.status === 'RECEIVED';
      const isActive =
        !isExpired &&
        ['CONFIRMED', 'PREPARING', 'READY'].includes(order.status);

      const title = request.items[0]?.name
        ? `Voucher ${request.items[0].name}`
        : `Voucher ${number}`;
      const itemSummary = request.items
        .map(
          (item) =>
            `${item.name ?? 'Produk'} (${item.quantity} ${item.unit ?? ''})`,
        )
        .join(', ');

      return {
        orderId: order.id,
        title,
        itemSummary,
        supplier,
        number,
        totalLabel: money(request.total),
        orderStatus: order.status,
        voucherCode: order.voucher,
        expiresText: order.voucherExpiresAt
          ? dateLabel(order.voucherExpiresAt)
          : undefined,
        isActive,
        isUsed,
        isExpired,
      };
    });

  return (
    <FarmerVouchersClient vouchers={vouchers} initialFilter={initialFilter} />
  );
}
