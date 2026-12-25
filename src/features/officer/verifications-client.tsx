'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ClipboardCheck,
  ExternalLink,
  ImageIcon,
  Search,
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
  notes: string;
  createdAtLabel: string;
  attachments: Array<{
    id: string;
    href: string;
    sizeLabel: string;
  }>;
};

function matchVerifyFilter(status: string, filter: OfficerVerifyFilter) {
  if (filter === 'PENDING') return status === 'SUBMITTED';
  if (filter === 'VERIFIED') return status === 'VERIFIED';
  return status === 'REVISION_REQUESTED';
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

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = reports.filter((row) => {
    if (!matchVerifyFilter(row.status, filter)) return false;
    if (!normalizedQuery) return true;
    return (
      row.number.toLowerCase().includes(normalizedQuery) ||
      row.farm.toLowerCase().includes(normalizedQuery) ||
      row.stage.toLowerCase().includes(normalizedQuery)
    );
  });

  const counts = {
    PENDING: reports.filter((r) => r.status === 'SUBMITTED').length,
    VERIFIED: reports.filter((r) => r.status === 'VERIFIED').length,
    REVISION: reports.filter((r) => r.status === 'REVISION_REQUESTED').length,
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Filter status laporan"
          className="flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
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

        <div className="officer-search-bar max-w-[340px]">
          <Search size={16} aria-hidden="true" />
          <label htmlFor="verify-search" className="sr-only">
            Cari ID laporan atau nama lahan
          </label>
          <input
            id="verify-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari ID kontrak, lahan, atau komoditas..."
          />
        </div>
      </div>

      <section className="panel !p-4">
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
          <div className="divide-y divide-[#dce5f0]">
            {filtered.map((rep) => (
              <article key={rep.id} className="py-4 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm text-[#101719]">
                        {rep.number} · {rep.stage}
                      </strong>
                      <ReportStatusBadge status={rep.status} />
                      <RiskBadge risk={rep.risk} />
                    </div>
                    <small className="mt-1 block text-xs text-[#3b4a58]">
                      {rep.farm} · Dikirim {rep.createdAtLabel}
                    </small>
                  </div>
                </div>

                <p className="mt-2.5 whitespace-pre-wrap text-sm text-[#101719]">
                  {rep.notes}
                </p>

                {rep.attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {rep.attachments.map((photo, photoIdx) => (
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
                )}

                {rep.status === 'SUBMITTED' && (
                  <div className="mt-3">
                    <ReportDecisionForm
                      reportId={rep.id}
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
