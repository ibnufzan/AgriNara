import Link from 'next/link';
import { FileCheck2, Search } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { TradeStatusBadge } from '@/features/officer/badges';
import { officerContext, officerSummaryData } from '@/features/officer/data';
import { ApprovalDecisionForm } from '@/features/officer/decision-forms';

type ApprovalFilter = 'PENDING' | 'APPROVED' | 'REJECTED';

export default async function OfficerApprovalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const { trades } = await officerSummaryData(scope);

  const sp = await searchParams;
  const rawStatus = (sp.status ?? 'PENDING').toUpperCase();
  const filter: ApprovalFilter =
    rawStatus === 'APPROVED' || rawStatus === 'REJECTED'
      ? rawStatus
      : 'PENDING';
  const query = (sp.q ?? '').trim().toLowerCase();

  const matchFilter = (status: string, f: ApprovalFilter) => {
    if (f === 'PENDING') return status === 'PENDING_APPROVAL';
    if (f === 'APPROVED') return status === 'APPROVED';
    return status === 'REJECTED' || status === 'CANCELLED';
  };

  const filtered = trades.filter((row) => {
    if (!matchFilter(row.request.status, filter)) return false;
    if (!query) return true;
    const itemsText = row.request.items
      .map((i) => i.name ?? '')
      .join(' ')
      .toLowerCase();
    return (
      row.number.toLowerCase().includes(query) ||
      row.supplier.toLowerCase().includes(query) ||
      itemsText.includes(query) ||
      row.request.rationale.toLowerCase().includes(query)
    );
  });

  const root = `/officer/${companyId}/approvals`;
  const counts = {
    PENDING: trades.filter((r) => matchFilter(r.request.status, 'PENDING'))
      .length,
    APPROVED: trades.filter((r) => matchFilter(r.request.status, 'APPROVED'))
      .length,
    REJECTED: trades.filter((r) => matchFilter(r.request.status, 'REJECTED'))
      .length,
  };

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

      {/* Filter pills + search bar on same row matching Image 2 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Filter status pengadaan"
          className="flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
        >
          {(
            [
              ['PENDING', 'Menunggu', counts.PENDING],
              ['APPROVED', 'Disetujui', counts.APPROVED],
              ['REJECTED', 'Ditolak', counts.REJECTED],
            ] as const
          ).map(([key, label, count]) => {
            const isCurrent = filter === key;
            const qs = new URLSearchParams();
            if (key !== 'PENDING') qs.set('status', key);
            if (sp.q) qs.set('q', sp.q);
            const href = qs.toString() ? `${root}?${qs.toString()}` : root;
            return (
              <Link
                key={key}
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                  (isCurrent
                    ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                    : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                }
              >
                <span>{label}</span>
                <span className="tabular-nums">({count})</span>
              </Link>
            );
          })}
        </nav>

        <form
          action={root}
          method="get"
          className="officer-search-bar max-w-[320px]"
        >
          <Search size={16} aria-hidden="true" />
          <label htmlFor="approval-search" className="sr-only">
            Cari rekomendasi pengadaan
          </label>
          <input
            id="approval-search"
            name="q"
            type="search"
            defaultValue={sp.q ?? ''}
            placeholder="Cari rekomendasi..."
          />
          {filter !== 'PENDING' && (
            <input type="hidden" name="status" value={filter} />
          )}
        </form>
      </div>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <FileCheck2
              size={28}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-medium text-[#101719]">
              Belum ada pengadaan pada status ini.
            </p>
            <small className="text-[#3b4a58]">
              Draf pengadaan sarana produksi yang memerlukan persetujuan manusia
              akan muncul di sini.
            </small>
          </div>
        ) : (
          <div className="divide-y divide-[#dce5f0]">
            {filtered.map(({ request, supplier, number }) => {
              const itemsText = request.items
                .map(
                  (i) =>
                    `${i.name ?? 'Produk'} (${i.quantity} ${i.unit ?? ''})`,
                )
                .join(', ');
              return (
                <article key={request.id} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm text-[#101719]">
                          {itemsText || `Pengadaan ${number}`}
                        </strong>
                        <TradeStatusBadge status={request.status} />
                      </div>
                      <small className="mt-1 block text-xs text-[#3b4a58]">
                        {number} · Kios: {supplier} ·{' '}
                        {dateLabel(request.createdAt)}
                      </small>
                    </div>
                    <strong className="text-base text-[#101719] tabular-nums">
                      {money(request.total)}
                    </strong>
                  </div>

                  {request.rationale && (
                    <p className="mt-2 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-xs text-[#3b4a58]">
                      {request.rationale}
                    </p>
                  )}

                  {request.status === 'PENDING_APPROVAL' && (
                    <div className="mt-3">
                      <ApprovalDecisionForm
                        requestId={request.id}
                        version={request.version}
                        companyId={companyId}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
