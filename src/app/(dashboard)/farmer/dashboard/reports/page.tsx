import Link from 'next/link';
import { ExternalLink, ImageIcon } from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import { EditReportForm, FarmerReportForm } from '@/features/farmer/actions';
import {
  farmerAttachmentHref,
  farmerContext,
} from '@/features/farmer/data';
import {
  ReportStatusBadge,
  RiskBadge,
  formatFileSize,
} from '@/features/officer/badges';
import { records } from '@/server/repositories/contracts';
import { reportDetail, reports } from '@/server/services/monitoring';

export default async function FarmerReportsPage() {
  const { scope } = await farmerContext();
  const [contractList, reportRows] = await Promise.all([
    records(scope),
    reports(scope),
  ]);
  const activeContracts = contractList.filter((c) => c.status === 'ACTIVE');
  const details = await Promise.all(
    reportRows.map(({ report }) => reportDetail(scope, report.id)),
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Laporan progres kebun</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Catat kondisi tanaman, lampirkan foto bila ada, lalu kirim ke petugas
            lapangan untuk diverifikasi.
          </p>
        </div>
      </div>

      <section className="panel">
        <h2>Buat laporan baru</h2>
        {!activeContracts.length ? (
          <p className="hint">
            Laporan progres dapat dibuat setelah Anda memiliki kontrak berstatus
            aktif.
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

      <section className="panel">
        <h2>Daftar laporan saya ({reportRows.length})</h2>
        {!reportRows.length ? (
          <p className="hint">
            Belum ada laporan perkembangan kebun yang tersimpan.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#dfe7e1]">
            {reportRows.map(({ report, farm, number }, index) => {
              const detail = details[index];
              const canEdit =
                report.status === 'DRAFT' ||
                report.status === 'REVISION_REQUESTED';
              return (
                <li key={report.id} className="py-5 first:pt-2 last:pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-base text-[#113e30]">
                      {report.stage}
                    </strong>
                    <div className="flex flex-wrap gap-1.5">
                      <RiskBadge risk={report.risk} />
                      <ReportStatusBadge status={report.status} />
                    </div>
                  </div>
                  <small className="mt-1">
                    {number} · {farm} · {dateLabel(report.createdAt)}
                  </small>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#113e30]">
                    {report.notes}
                  </p>

                  {detail.attachments.length > 0 && (
                    <div className="mt-3">
                      <small className="mb-1.5 font-medium text-[#52685e]">
                        Foto terlampir ({detail.attachments.length}/5)
                      </small>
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
                    </div>
                  )}

                  {detail.reviews.length > 0 && (
                    <div className="mt-3 space-y-2 border-l-2 border-[#dfe7e1] pl-3">
                      {detail.reviews.map((rev) => (
                        <div key={rev.id} className="text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <ReportStatusBadge status={rev.decision} />
                            <span className="text-[#52685e]">
                              {dateLabel(rev.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-[#113e30]">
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
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
