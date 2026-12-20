import Link from 'next/link';
import { ExternalLink, ImageIcon } from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import {
  ReportStatusBadge,
  RiskBadge,
  formatFileSize,
} from '@/features/officer/badges';
import {
  attachmentViewHref,
  officerContext,
} from '@/features/officer/data';
import { ReportDecisionForm } from '@/features/officer/decision-forms';
import { reportDetail, reports } from '@/server/services/monitoring';

export default async function OfficerVerificationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const tab = (await searchParams).tab === 'decided' ? 'decided' : 'pending';

  const allReports = await reports(scope);
  const pending = allReports.filter(
    ({ report }) => report.status === 'SUBMITTED',
  );
  const decided = allReports.filter(
    ({ report }) => report.status !== 'SUBMITTED' && report.status !== 'DRAFT',
  );
  const list = tab === 'pending' ? pending : decided;
  const details = await Promise.all(
    list.map(({ report }) => reportDetail(scope, report.id)),
  );
  const root = '/officer/' + companyId + '/verifications';

  return (
    <>
      <div className="title">
        <div>
          <h1>Pusat verifikasi laporan</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Verifikasi laporan berbeda dengan persetujuan pengadaan. Laporan
            terverifikasi tidak otomatis menggunakan saldo escrow virtual.
          </p>
        </div>
      </div>

      <div
        className="mb-5 inline-flex flex-wrap gap-1 rounded-xl border border-[#dfe7e1] bg-white p-1"
        role="tablist"
        aria-label="Filter status verifikasi"
      >
        <Link
          role="tab"
          aria-selected={tab === 'pending'}
          href={root + '?tab=pending'}
          className={
            'inline-flex min-h-[44px] items-center rounded-[10px] px-4 py-2 text-sm font-semibold hover:no-underline ' +
            (tab === 'pending'
              ? 'bg-[#e9f4e8] text-[#113e30]'
              : 'text-[#52685e] hover:bg-[#f5f8f5]')
          }
        >
          Menunggu verifikasi ({pending.length})
        </Link>
        <Link
          role="tab"
          aria-selected={tab === 'decided'}
          href={root + '?tab=decided'}
          className={
            'inline-flex min-h-[44px] items-center rounded-[10px] px-4 py-2 text-sm font-semibold hover:no-underline ' +
            (tab === 'decided'
              ? 'bg-[#e9f4e8] text-[#113e30]'
              : 'text-[#52685e] hover:bg-[#f5f8f5]')
          }
        >
          Sudah diputuskan ({decided.length})
        </Link>
      </div>

      {!list.length ? (
        <section className="panel">
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              {tab === 'pending'
                ? 'Tidak ada laporan petani yang menunggu verifikasi.'
                : 'Belum ada riwayat keputusan verifikasi.'}
            </p>
            <p className="text-xs text-[#52685e]">
              {tab === 'pending'
                ? 'Laporan baru akan muncul setelah petani mengirimnya dari dashboard petani.'
                : 'Keputusan yang Anda simpan di tab Menunggu verifikasi akan tercatat di sini.'}
            </p>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {list.map(({ report, farm, number }, index) => {
            const detail = details[index];
            return (
              <article key={report.id} className="panel">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dfe7e1] pb-4">
                  <div>
                    <h2>
                      {farm} · {report.stage}
                    </h2>
                    <small className="mt-1">
                      <Link
                        className="text-link inline"
                        href={'/officer/' + companyId + '/contracts/' + report.contractId}
                      >
                        {number}
                      </Link>{' '}
                      · Dibuat {dateLabel(report.createdAt)}
                    </small>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <RiskBadge risk={report.risk} />
                    <ReportStatusBadge status={report.status} />
                  </div>
                </div>

                <div className="py-4">
                  <h3 className="text-xs font-semibold text-[#52685e]">
                    Catatan petani
                  </h3>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#113e30]">
                    {report.notes}
                  </p>

                  <div className="mt-4">
                    <h3 className="text-xs font-semibold text-[#52685e]">
                      Dokumentasi foto ({detail.attachments.length})
                    </h3>
                    {detail.attachments.length === 0 ? (
                      <p className="mt-1 text-xs text-[#52685e]">
                        Petani belum melampirkan foto pada laporan ini.
                      </p>
                    ) : (
                      <ul
                        className="mt-2 flex flex-wrap gap-2.5"
                        aria-label="Lampiran foto laporan"
                      >
                        {detail.attachments.map((photo, photoIdx) => (
                          <li key={photo.id}>
                            <Link
                              prefetch={false}
                              target="_blank"
                              rel="noopener noreferrer"
                              href={attachmentViewHref(
                                report.id,
                                photo.id,
                                companyId,
                              )}
                              className="secondary min-h-[44px] text-xs hover:no-underline"
                            >
                              <ImageIcon size={15} aria-hidden="true" />
                              <span>
                                Foto {photoIdx + 1} (
                                {formatFileSize(photo.fileSize)})
                              </span>
                              <ExternalLink size={14} aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {detail.attachments.length > 0 && (
                      <small className="mt-1.5">
                        Tautan foto bersifat privat dan berlaku 5 menit setelah
                        dibuka.
                      </small>
                    )}
                  </div>
                </div>

                {detail.reviews.length > 0 && (
                  <div className="space-y-2 border-t border-[#dfe7e1] pt-3">
                    <h3 className="text-xs font-semibold text-[#52685e]">
                      Riwayat keputusan
                    </h3>
                    <ul className="divide-y divide-[#dfe7e1]">
                      {detail.reviews.map((rev) => (
                        <li key={rev.id} className="py-2.5 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <ReportStatusBadge status={rev.decision} />
                            <span className="text-[#52685e]">
                              {dateLabel(rev.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-[#113e30]">
                            {rev.notes}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.status === 'SUBMITTED' && (
                  <ReportDecisionForm
                    reportId={report.id}
                    companyId={companyId}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
