import { dateLabel, money } from '@/features/contracts/model';
import {
  OfficerApprovalsClient,
  type OfficerApprovalFilter,
  type SerializedOfficerApproval,
} from '@/features/officer/approvals-client';
import { officerContext, officerTradesList } from '@/features/officer/data';

export default async function OfficerApprovalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [trades, sp] = await Promise.all([
    officerTradesList(scope),
    searchParams,
  ]);

  const rawStatus = (sp.status ?? 'PENDING').toUpperCase();
  const initialFilter: OfficerApprovalFilter =
    rawStatus === 'APPROVED' || rawStatus === 'REJECTED'
      ? rawStatus
      : 'PENDING';

  const serialized: SerializedOfficerApproval[] = trades.map(
    ({ request, supplier, number }) => {
      const itemsText = request.items
        .map(
          (i) => `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`,
        )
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
        supplier,
        itemsText,
        searchItemsText,
        rationale: request.rationale,
        totalLabel: money(request.total),
        createdAtLabel: dateLabel(request.createdAt),
      };
    },
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Persetujuan Pengadaan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Tinjau dan ambil keputusan atas rekomendasi pengadaan dari AI
            AgriNara.
          </p>
        </div>
      </div>

      <OfficerApprovalsClient
        companyId={companyId}
        trades={serialized}
        initialFilter={initialFilter}
        initialQuery={sp.q ?? ''}
      />
    </>
  );
}
