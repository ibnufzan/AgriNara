'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Eye,
  ImageIcon,
  Leaf,
  Search,
  X,
} from 'lucide-react';
import { ReportStatusBadge, RiskBadge } from '@/features/officer/badges';
import { ReportDecisionForm } from '@/features/officer/decision-forms';

export type OfficerVerifyFilter = 'PENDING' | 'VERIFIED' | 'REVISION';

export type SerializedOfficerReport = {
  id: string;
  number: string;
  stage: string;
  status: string;
  risk: string;
  farm: string;
  farmer: string;
  farmerInitials: string;
  crop: string;
  notes: string;
  createdAtLabel: string;
  attachments: Array<{
    id: string;
    href: string;
    sizeLabel: string;
  }>;
};

const PAGE_SIZE = 8;

function matchVerifyFilter(status: string, filter: OfficerVerifyFilter) {
  if (filter === 'PENDING') return status === 'SUBMITTED';
  if (filter === 'VERIFIED') return status === 'VERIFIED';
  return status === 'REVISION_REQUESTED' || status === 'REJECTED';
}

export function OfficerVerificationsClient({
  companyId,
  reports,
  initialFilter,
  initialQuery,
}: {
  companyId: string;
  reports: SerializedOfficerReport[];
  initialFilter: OfficerVerifyFilter;
  initialQuery: string;
}) {
  const [filter, setFilter] = useState<OfficerVerifyFilter>(initialFilter);
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState<SerializedOfficerReport | null>(
    null,
  );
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
  const filtered = reports.filter((row) => {
    if (!matchVerifyFilter(row.status, filter)) return false;
    if (!normalizedQuery) return true;
    return (
      row.number.toLowerCase().includes(normalizedQuery) ||
      row.farm.toLowerCase().includes(normalizedQuery) ||
      row.farmer.toLowerCase().includes(normalizedQuery) ||
      row.crop.toLowerCase().includes(normalizedQuery) ||
      row.stage.toLowerCase().includes(normalizedQuery)
    );
  });

  const counts = {
    PENDING: reports.filter((r) => matchVerifyFilter(r.status, 'PENDING'))
      .length,
    VERIFIED: reports.filter((r) => matchVerifyFilter(r.status, 'VERIFIED'))
      .length,
    REVISION: reports.filter((r) => matchVerifyFilter(r.status, 'REVISION'))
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
          aria-label="Filter status laporan"
          className="officer-seg"
        >
          {(
            [
              ['PENDING', 'Menunggu', counts.PENDING],
              ['VERIFIED', 'Disetujui', counts.VERIFIED],
              ['REVISION', 'Perlu Revisi', counts.REVISION],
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

        <div className="officer-search-bar max-w-[340px]">
          <Search size={16} aria-hidden="true" />
          <label htmlFor="verify-search" className="sr-only">
            Cari ID laporan atau nama petani
          </label>
          <input
            id="verify-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Cari ID laporan atau nama petani..."
          />
        </div>
      </div>

      <section className="panel p-4!">
        {!filtered.length ? (
          <div className="empty">
            <ClipboardCheck
              size={28}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-medium text-[#101719]">
              Belum ada laporan pada status ini.
            </p>
            <small className="text-[#3b4a58]">
              Laporan yang dikirim petani binaan akan muncul otomatis di sini.
            </small>
          </div>
        ) : (
          <>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID Kontrak</th>
                    <th>Petani &amp; Lahan</th>
                    <th>Komoditas &amp; Fase</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th className="w-[72px] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((rep) => (
                    <tr key={rep.id}>
                      <td className="font-semibold text-[#101719] whitespace-nowrap">
                        {rep.number}
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#def8e2] text-xs font-bold text-[#08752a]">
                            {rep.farmerInitials}
                          </span>
                          <div className="min-w-0">
                            <strong className="block truncate text-sm text-[#101719]">
                              {rep.farmer}
                            </strong>
                            <small className="block truncate text-xs text-[#3b4a58]">
                              {rep.farm}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5 text-sm font-medium text-[#101719]">
                          <Leaf
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-[#0a9b26]"
                          />
                          <span>{rep.crop}</span>
                        </div>
                        <small className="block text-xs text-[#3b4a58]">
                          Fase {rep.stage}
                        </small>
                      </td>
                      <td className="text-sm text-[#3b4a58] whitespace-nowrap">
                        {rep.createdAtLabel}
                      </td>
                      <td>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ReportStatusBadge status={rep.status} />
                          <RiskBadge risk={rep.risk} />
                        </div>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          aria-label={`Periksa laporan ${rep.number}`}
                          onClick={() => setSelected(rep)}
                          className="officer-icon-btn"
                        >
                          <Eye size={16} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman verifikasi laporan"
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
            aria-label={`Detail laporan ${selected.number}`}
            className="max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-[18px] border border-[#dce5f0] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#dce5f0] pb-3.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#101719]">
                    {selected.number} · {selected.stage}
                  </h2>
                  <ReportStatusBadge status={selected.status} />
                  <RiskBadge risk={selected.risk} />
                </div>
                <small className="mt-1 block text-xs text-[#3b4a58]">
                  {selected.farmer} · {selected.farm} ({selected.crop}) ·{' '}
                  {selected.createdAtLabel}
                </small>
              </div>
              <button
                type="button"
                aria-label="Tutup detail laporan"
                onClick={() => setSelected(null)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#dce5f0] bg-white text-[#101719] hover:bg-[#f4f8fb]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-[#dce5f0] bg-[#f8fbfd] p-3.5">
                <small className="mb-1 block text-xs font-semibold text-[#3b4a58]">
                  Catatan Lapangan Petani
                </small>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#101719]">
                  {selected.notes}
                </p>
              </div>

              {selected.attachments.length > 0 && (
                <div>
                  <small className="mb-2 block text-xs font-semibold text-[#3b4a58]">
                    Lampiran Foto Lapangan ({selected.attachments.length})
                  </small>
                  <div className="flex flex-wrap gap-2">
                    {selected.attachments.map((photo, photoIdx) => (
                      <Link
                        key={photo.id}
                        prefetch={false}
                        target="_blank"
                        rel="noopener noreferrer"
                        href={photo.href}
                        className="secondary min-h-[40px] text-xs hover:no-underline"
                      >
                        <ImageIcon size={14} aria-hidden="true" />
                        <span>
                          Foto {photoIdx + 1} ({photo.sizeLabel})
                        </span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {selected.status === 'SUBMITTED' && (
                <ReportDecisionForm
                  reportId={selected.id}
                  companyId={companyId}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
