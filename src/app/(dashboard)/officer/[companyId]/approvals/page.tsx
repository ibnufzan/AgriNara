import { dateLabel, money } from '@/features/contracts/model';
import {
  OfficerApprovalsClient,
  type OfficerApprovalFilter,
  type SerializedOfficerApproval,
} from '@/features/officer/approvals-client';
import {
  officerContext,
  officerContractsList,
  officerTradesList,
} from '@/features/officer/data';

export default async function OfficerApprovalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [trades, contracts, sp] = await Promise.all([
    officerTradesList(scope),
    officerContractsList(scope),
    searchParams,
  ]);

  const rawStatus = (sp.status ?? 'PENDING').toUpperCase();
  const initialFilter: OfficerApprovalFilter =
    rawStatus === 'APPROVED' || rawStatus === 'REJECTED'
      ? rawStatus
      : 'PENDING';

  const contractById = new Map(contracts.map((c) => [c.id, c]));

  const serialized: SerializedOfficerApproval[] = trades.map(
    ({ request, supplier, number }) => {
      const contract = contractById.get(request.contractId);
      const firstItem = request.items[0];
      const titleText = firstItem
        ? request.items.length > 1
          ? `${firstItem.name ?? 'Produk'} +${request.items.length - 1} lainnya`
          : (firstItem.name ?? `Pengadaan ${number}`)
        : `Pengadaan ${number}`;
      const quantityText = request.items
        .map((i) => `${i.quantity} ${i.unit ?? 'unit'}`)
        .join(', ');
      const itemsText = request.items
        .map((i) => `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`)
        .join(', ');
      const searchItemsText = request.items
        .map((i) => i.name ?? '')
        .join(' ')
        .toLowerCase();
      return {
        id: request.id,
        version: request.version,
        status: request.status,
        number,
        farmLabel: contract
          ? `${contract.farm} - ${contract.farmer}`
          : number,
        supplier,
        titleText,
        quantityText,
        itemsText,
        searchItemsText,
        rationale: request.rationale,
        totalLabel: money(request.total),
        createdAtLabel: dateLabel(request.createdAt),
      };
    },
  );

  return (
    <OfficerApprovalsClient
      companyId={companyId}
      trades={serialized}
      initialFilter={initialFilter}
      initialQuery={sp.q ?? ''}
    />
  );
}
