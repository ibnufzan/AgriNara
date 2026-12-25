'use client';

import { useState } from 'react';
import { FileCheck2, Search } from 'lucide-react';
import { TradeStatusBadge } from '@/features/officer/badges';
import { ApprovalDecisionForm } from '@/features/officer/decision-forms';

export type OfficerApprovalFilter = 'PENDING' | 'APPROVED' | 'REJECTED';

export type SerializedOfficerApproval = {
  id: string;
  version: string;
  status: string;
  number: string;
  supplier: string;
  itemsText: string;
  searchItemsText: string;
  rationale: string;
  totalLabel: string;
  createdAtLabel: string;
};

function matchApprovalFilter(status: string, filter: OfficerApprovalFilter) {
  if (filter === 'PENDING') return status === 'PENDING_APPROVAL';
  if (filter === 'APPROVED') return status === 'APPROVED';
  return status === 'REJECTED' || status === 'CANCELLED';
}

export function OfficerApprovalsClient({
  companyId,
  trades,
  initialFilter,
  initialQuery,
}: {
  companyId: string;
  trades: SerializedOfficerApproval[];
  initialFilter: OfficerApprovalFilter;
  initialQuery: string;
}) {
  const [filter, setFilter] = useState<OfficerApprovalFilter>(initialFilter);
  const [query, setQuery] = useState(initialQuery);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = trades.filter((row) => {
    if (!matchApprovalFilter(row.status, filter)) return false;
    if (!normalizedQuery) return true;
    return (
      row.number.toLowerCase().includes(normalizedQuery) ||
      row.supplier.toLowerCase().includes(normalizedQuery) ||
      row.searchItemsText.includes(normalizedQuery) ||
      row.rationale.toLowerCase().includes(normalizedQuery)
    );
  });

  const counts = {
    PENDING: trades.filter((r) => matchApprovalFilter(r.status, 'PENDING'))
      .length,
    APPROVED: trades.filter((r) => matchApprovalFilter(r.status, 'APPROVED'))
      .length,
    REJECTED: trades.filter((r) => matchApprovalFilter(r.status, 'REJECTED'))
      .length,
  };

  return (
    <>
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
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={isCurrent}
                className={
                  'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold ' +
                  (isCurrent
                    ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                    : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                }
              >
                <span>{label}</span>
                <span className="tabular-nums">({count})</span>
              </button>
            );
          })}
        </nav>

        <div className="officer-search-bar max-w-[320px]">
          <Search size={16} aria-hidden="true" />
          <label htmlFor="approval-search" className="sr-only">
            Cari rekomendasi pengadaan
          </label>
          <input
            id="approval-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari rekomendasi..."
          />
        </div>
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
            {filtered.map((item) => (
              <article key={item.id} className="py-4 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm text-[#101719]">
                        {item.itemsText || `Pengadaan ${item.number}`}
                      </strong>
                      <TradeStatusBadge status={item.status} />
                    </div>
                    <small className="mt-1 block text-xs text-[#3b4a58]">
                      {item.number} · Kios: {item.supplier} ·{' '}
                      {item.createdAtLabel}
                    </small>
                  </div>
                  <strong className="text-base text-[#101719] tabular-nums">
                    {item.totalLabel}
                  </strong>
                </div>

                {item.rationale && (
                  <p className="mt-2 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-xs text-[#3b4a58]">
                    {item.rationale}
                  </p>
                )}

                {item.status === 'PENDING_APPROVAL' && (
                  <div className="mt-3">
                    <ApprovalDecisionForm
                      requestId={item.id}
                      version={item.version}
                      companyId={companyId}
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
