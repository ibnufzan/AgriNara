import Link from 'next/link';
import {
  ClipboardCheck,
  ExternalLink,
  ImageIcon,
  Search,
} from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import {
  ReportStatusBadge,
  RiskBadge,
  formatFileSize,
} from '@/features/officer/badges';
import {
  attachmentViewHref,
  officerContext,
  officerSummaryData,
} from '@/features/officer/data';
import { ReportDecisionForm } from '@/features/officer/decision-forms';
import { reportDetail } from '@/server/services/monitoring';

type VerifyFilter = 'PENDING' | 'VERIFIED' | 'REVISION';

export default async function OfficerVerificationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const { reports } = await officerSummaryData(scope);

  const sp = await searchParams;
  const rawStatus = (sp.status ?? 'PENDING').toUpperCase();
  const filter: VerifyFilter =
    rawStatus === 'VERIFIED' || rawStatus === 'REVISION'
      ? rawStatus
      : 'PENDING';
  const query = (sp.q ?? '').trim().toLowerCase();

  const matchFilter = (status: string, f: VerifyFilter) => {
    if (f === 'PENDING') return status === 'SUBMITTED';
    if (f === 'VERIFIED') return status === 'VERIFIED';
    return status === 'REVISION_REQUESTED';
  };

  const filtered = reports.filter((row) => {
    if (!matchFilter(row.report.status, filter)) return false;
    if (!query) return true;
    return (
      row.number.toLowerCase().includes(query) ||
      row.farm.toLowerCase().includes(query) ||
      row.report.stage.toLowerCase().includes(query)
    );
  });

  const details = await Promise.all(
    filtered.map(({ report }) => reportDetail(scope, report.id)),
  );

  const root = `/officer/${companyId}/verifications`;
  const counts = {
    PENDING: reports.filter((r) => r.report.status === 'SUBMITTED').length,
    VERIFIED: reports.filter((r) => r.report.status === 'VERIFIED').length,
    REVISION: reports.filter((r) => r.report.status === 'REVISION_REQUESTED')
      .length,
  };

  return (
    <>
      <div className="title">
        <div>
          <h1>Verifikasi Laporan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Periksa dan verifikasi laporan budidaya dari petani binaan.
          </p>
        </div>
      </div>

      {/* Filter pills + search bar on same row matching Image 2 */}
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
          className="officer-search-bar max-w-[340px]"
        >
          <Search size={16} aria-hidden="true" />
          <label htmlFor="verify-search" className="sr-only">
            Cari ID laporan atau nama lahan
          </label>
          <input
            id="verify-search"
            name="q"
            type="search"
            defaultValue={sp.q ?? ''}
            placeholder="Cari ID kontrak, lahan, atau komoditas..."
          />
          {filter !== 'PENDING' && (
            <input type="hidden" name="status" value={filter} />
          )}
        </form>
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
            {filtered.map(({ report, number, farm }, idx) => {
              const detail = details[idx];
              return (
                <article key={report.id} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm text-[#101719]">
                          {number} · {report.stage}
                        </strong>
                        <ReportStatusBadge status={report.status} />
                        <RiskBadge risk={report.risk} />
                      </div>
                      <small className="mt-1 block text-xs text-[#3b4a58]">
                        {farm} · Dikirim {dateLabel(report.createdAt)}
                      </small>
                    </div>
                  </div>

                  <p className="mt-2.5 whitespace-pre-wrap text-sm text-[#101719]">
                    {report.notes}
                  </p>

                  {detail.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {detail.attachments.map((photo, photoIdx) => (
                        <Link
                          key={photo.id}
                          prefetch={false}
                          target="_blank"
                          rel="noopener noreferrer"
                          href={attachmentViewHref(
                            report.id,
                            photo.id,
                            companyId,
                          )}
                          className="secondary min-h-[40px] text-xs hover:no-underline"
                        >
                          <ImageIcon size={14} aria-hidden="true" />
                          <span>
                            Foto {photoIdx + 1} (
                            {formatFileSize(photo.fileSize)})
                          </span>
                          <ExternalLink size={13} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {report.status === 'SUBMITTED' && (
                    <div className="mt-3">
                      <ReportDecisionForm
                        reportId={report.id}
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
