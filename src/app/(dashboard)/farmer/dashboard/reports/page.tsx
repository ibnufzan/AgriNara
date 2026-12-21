import Link from 'next/link';
import { ExternalLink, ImageIcon, Plus } from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import { EditReportForm, FarmerReportForm } from '@/features/farmer/actions';
import {
  farmerAttachmentHref,
  farmerContext,
  farmerContractsList,
  farmerReportsList,
} from '@/features/farmer/data';
import {
  ReportStatusBadge,
  RiskBadge,
  formatFileSize,
} from '@/features/officer/badges';
import { reportDetailsBatch } from '@/server/services/monitoring';

type ReportsTab = 'mine' | 'reviews';

export default async function FarmerReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; create?: string }>;
}) {
  const { scope } = await farmerContext();
  const [contracts, reportRows] = await Promise.all([
    farmerContractsList(scope),
    farmerReportsList(scope),
  ]);

  const params = await searchParams;
  const activeTab: ReportsTab = params.tab === 'reviews' ? 'reviews' : 'mine';
  const showCreate = params.create === '1';

  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');
  const details = await reportDetailsBatch(
    scope,
    reportRows.map(({ report }) => report),
  );

  const root = '/farmer/dashboard/reports';
  const reviewedEntries = reportRows
    .map((row, idx) => ({ ...row, detail: details[idx] }))
    .filter((item) => item.detail.reviews.length > 0);

  return (
    <>
      <div className="title">
        <div>
          <h1>Laporan Budidaya</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Catat dan kirim perkembangan kegiatan budidaya Anda ke petugas
            lapangan.
          </p>
        </div>
        <Link
          href={showCreate ? root : `${root}?create=1`}
          className="primary min-h-[44px] hover:no-underline"
        >
          <Plus size={17} aria-hidden="true" />
          <span>{showCreate ? 'Tutup Form' : 'Buat Laporan'}</span>
        </Link>
      </div>

      {showCreate && (
        <section className="panel">
          <h2>Buat laporan baru</h2>
          {!activeContracts.length ? (
            <p className="hint">
              Laporan budidaya dapat dibuat setelah Anda memiliki kontrak
              berstatus aktif.
            </p>
          ) : (
            <FarmerReportForm
              contracts={activeContracts.map((c) => ({
                id: c.id,
                number: c.number,
                crop: c.crop,
                farm: c.farm,
              }))}
            />
          )}
        </section>
      )}

      <section className="panel">
        <div
          className="farmer-subtabs"
          role="tablist"
          aria-label="Sub menu laporan budidaya"
        >
          <Link
            role="tab"
            aria-selected={activeTab === 'mine'}
            href={root}
            className="farmer-subtab"
          >
            Laporan Saya ({reportRows.length})
          </Link>
          <Link
            role="tab"
            aria-selected={activeTab === 'reviews'}
            href={`${root}?tab=reviews`}
            className="farmer-subtab"
          >
            Riwayat Verifikasi ({reviewedEntries.length})
          </Link>
        </div>

        {activeTab === 'mine' ? (
          !reportRows.length ? (
            <div className="empty">
              <p className="font-medium text-[#101719]">
                Belum ada laporan budidaya tersimpan.
              </p>
              <small>
                Tekan tombol Buat Laporan di kanan atas untuk mencatat kondisi
                lahan dan melampirkan foto.
              </small>
            </div>
          ) : (
            <>
              <div className="scroll">
                <table className="!mt-4">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Kegiatan / Fase</th>
                      <th>Lahan</th>
                      <th>Risiko</th>
                      <th>Status</th>
                      <th>Foto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportRows.map(({ report, farm, number }, index) => {
                      const detail = details[index];
                      return (
                        <tr key={report.id}>
                          <td>{dateLabel(report.createdAt)}</td>
                          <td className="font-medium text-[#101719]">
                            {report.stage}
                            <small>{number}</small>
                          </td>
                          <td>{farm}</td>
                          <td>
                            <RiskBadge risk={report.risk} />
                          </td>
                          <td>
                            <ReportStatusBadge status={report.status} />
                          </td>
                          <td className="tabular-nums">
                            {detail.attachments.length}/5
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 divide-y divide-[#dce5f0] border-t border-[#dce5f0]">
                {reportRows.map(({ report, farm, number }, index) => {
                  const detail = details[index];
                  const canEdit =
                    report.status === 'DRAFT' ||
                    report.status === 'REVISION_REQUESTED';
                  return (
                    <details
                      key={report.id}
                      open={canEdit}
                      className="py-3.5"
                    >
                      <summary className="flex min-h-[44px] cursor-pointer flex-wrap items-center justify-between gap-2 text-sm font-medium text-[#101719]">
                        <span>
                          {report.stage} · {farm} ({number})
                        </span>
                        <span className="flex items-center gap-2">
                          <ReportStatusBadge status={report.status} />
                          <small>{dateLabel(report.createdAt)}</small>
                        </span>
                      </summary>

                      <div className="mt-3 space-y-3 pl-1">
                        <p className="whitespace-pre-wrap break-words text-sm text-[#101719]">
                          {report.notes}
                        </p>

                        {detail.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {detail.attachments.map((photo, photoIdx) => (
                              <Link
                                key={photo.id}
                                prefetch={false}
                                target="_blank"
                                rel="noopener noreferrer"
                                href={farmerAttachmentHref(report.id, photo.id)}
                                className="secondary min-h-[44px] text-xs hover:no-underline"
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

                        {detail.reviews.length > 0 && (
                          <div className="space-y-2 border-l-2 border-[#dce5f0] pl-3">
                            {detail.reviews.map((rev) => (
                              <div key={rev.id} className="text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                  <ReportStatusBadge status={rev.decision} />
                                  <span className="text-[#3b4a58]">
                                    {dateLabel(rev.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-1 whitespace-pre-wrap text-[#101719]">
                                  {rev.notes}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {canEdit && (
                          <EditReportForm
                            report={report}
                            existingPhotoCount={detail.attachments.length}
                          />
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
            </>
          )
        ) : !reviewedEntries.length ? (
          <div className="empty">
            <p className="font-medium text-[#101719]">
              Belum ada riwayat verifikasi petugas.
            </p>
            <small>
              Catatan hasil peninjauan petugas lapangan atas laporan Anda akan
              muncul di sini.
            </small>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#dce5f0]">
            {reviewedEntries.map(({ report, farm, number, detail }) => (
              <li key={report.id} className="space-y-2 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-[#101719]">
                    {report.stage} · {farm} ({number})
                  </strong>
                  <ReportStatusBadge status={report.status} />
                </div>
                {detail.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <ReportStatusBadge status={rev.decision} />
                      <span className="text-[#3b4a58]">
                        {dateLabel(rev.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#101719]">
                      {rev.notes}
                    </p>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
