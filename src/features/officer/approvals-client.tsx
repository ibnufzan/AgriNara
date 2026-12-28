'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileCheck2,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { TradeStatusBadge } from '@/features/officer/badges';
import { ApprovalDecisionForm } from '@/features/officer/decision-forms';

export type OfficerApprovalFilter = 'PENDING' | 'APPROVED' | 'REJECTED';

export type SerializedOfficerApproval = {
  id: string;
  version: string;
  status: string;
  number: string;
  farmLabel: string;
  supplier: string;
  titleText: string;
  quantityText: string;
  itemsText: string;
  searchItemsText: string;
  rationale: string;
  totalLabel: string;
  createdAtLabel: string;
};

const PAGE_SIZE = 8;

function matchApprovalFilter(status: string, filter: OfficerApprovalFilter) {
  if (filter === 'PENDING') return status === 'PENDING_APPROVAL';
  if (filter === 'APPROVED') return status === 'APPROVED';
  return status === 'REJECTED' || status === 'CANCELLED';
}

function formatSupplierLabel(name: string) {
  return name.toLowerCase().startsWith('kios') ? name : `Kios ${name}`;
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
  const [selected, setSelected] = useState<{
    item: SerializedOfficerApproval;
    action: 'approve' | 'request-revision' | 'reject';
  } | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelected(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = trades.filter((row) => {
    if (!matchApprovalFilter(row.status, filter)) return false;
    if (!normalizedQuery) return true;
    return (
      row.number.toLowerCase().includes(normalizedQuery) ||
      row.farmLabel.toLowerCase().includes(normalizedQuery) ||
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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter status pengadaan"
          className="officer-seg"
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
                role="tab"
                aria-selected={isCurrent}
                onClick={() => {
                  setFilter(key);
                  setPage(1);
                  setSelected(null);
                }}
                className="officer-seg-btn gap-1.5"
              >
                <span>{label}</span>
                <span className="tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="officer-search-bar max-w-[320px]">
          <Search size={16} aria-hidden="true" />
          <label htmlFor="approval-search" className="sr-only">
            Cari rekomendasi pengadaan
          </label>
          <input
            id="approval-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Cari rekomendasi..."
          />
        </div>
      </div>

      <section className="panel p-4!">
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
          <>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th className="w-[48px]">No</th>
                    <th>Rekomendasi AI</th>
                    <th>Lahan / Petani</th>
                    <th>Jumlah &amp; Nilai</th>
                    <th>Status</th>
                    <th className="w-[124px] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((item, idx) => {
                    const isPending = item.status === 'PENDING_APPROVAL';
                    return (
                      <tr key={item.id}>
                        <td className="text-[#3b4a58] tabular-nums">
                          {startIdx + idx + 1}
                        </td>
                        <td>
                          <strong className="block text-sm text-[#101719]">
                            {item.titleText}
                          </strong>
                          <small className="block text-xs text-[#3b4a58]">
                            {item.number} · {formatSupplierLabel(item.supplier)}
                          </small>
                        </td>
                        <td>
                          <span className="block text-sm font-medium text-[#101719]">
                            {item.farmLabel}
                          </span>
                          <small className="block text-xs text-[#3b4a58]">
                            {item.createdAtLabel}
                          </small>
                        </td>
                        <td className="tabular-nums">
                          <strong className="block text-sm text-[#101719]">
                            {item.totalLabel}
                          </strong>
                          <small className="block text-xs text-[#3b4a58]">
                            {item.quantityText || '-'}
                          </small>
                        </td>
                        <td>
                          <TradeStatusBadge status={item.status} />
                        </td>
                        <td>
                          <div className="flex items-center justify-center gap-1.5">
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  aria-label={`Setujui pengadaan ${item.number}`}
                                  onClick={() =>
                                    setSelected({ item, action: 'approve' })
                                  }
                                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#bfe8c7] bg-[#edf9f0] text-[#08752a] transition hover:bg-[#def8e2]"
                                >
                                  <CheckCircle2
                                    size={17}
                                    aria-hidden="true"
                                  />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Tolak pengadaan ${item.number}`}
                                  onClick={() =>
                                    setSelected({ item, action: 'reject' })
                                  }
                                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#f5c7bc] bg-[#fff5f2] text-[#b42318] transition hover:bg-[#fee2e2]"
                                >
                                  <XCircle size={17} aria-hidden="true" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              aria-label={`Lihat rincian ${item.number}`}
                              onClick={() =>
                                setSelected({ item, action: 'approve' })
                              }
                              className="officer-icon-btn"
                            >
                              <Eye size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman persetujuan pengadaan"
                className="officer-pagination"
              >
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Halaman sebelumnya"
                  className="officer-page-btn"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      aria-current={safePage === num ? 'page' : undefined}
                      className={
                        'officer-page-btn tabular-nums ' +
                        (safePage === num ? 'is-active' : '')
                      }
                    >
                      {num}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Halaman berikutnya"
                  className="officer-page-btn"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Detail pengadaan ${selected.item.number}`}
            className="max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-[18px] border border-[#dce5f0] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#dce5f0] pb-3.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#101719]">
                    {selected.item.titleText}
                  </h2>
                  <TradeStatusBadge status={selected.item.status} />
                </div>
                <small className="mt-1 block text-xs text-[#3b4a58]">
                  {selected.item.number} · {selected.item.farmLabel} ·{' '}
                  {formatSupplierLabel(selected.item.supplier)}
                </small>
              </div>
              <button
                type="button"
                aria-label="Tutup rincian pengadaan"
                onClick={() => setSelected(null)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#dce5f0] bg-white text-[#101719] hover:bg-[#f4f8fb]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-3 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] p-3.5 text-xs sm:grid-cols-2">
                <div>
                  <span className="block text-[#3b4a58]">Rincian Barang</span>
                  <strong className="mt-0.5 block text-sm text-[#101719]">
                    {selected.item.itemsText || '-'}
                  </strong>
                </div>
                <div className="sm:text-right">
                  <span className="block text-[#3b4a58]">Total Estimasi</span>
                  <strong className="mt-0.5 block text-base text-[#08752a] tabular-nums">
                    {selected.item.totalLabel}
                  </strong>
                </div>
              </div>

              {selected.item.rationale && (
                <div className="rounded-xl border border-[#dce5f0] bg-white p-3.5">
                  <small className="mb-1 block text-xs font-semibold text-[#3b4a58]">
                    Pertimbangan Rekomendasi AI
                  </small>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#101719]">
                    {selected.item.rationale}
                  </p>
                </div>
              )}

              {selected.item.status === 'PENDING_APPROVAL' && (
                <ApprovalDecisionForm
                  key={`${selected.item.id}-${selected.action}`}
                  requestId={selected.item.id}
                  version={selected.item.version}
                  companyId={companyId}
                  initialAction={selected.action}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
