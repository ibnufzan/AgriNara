'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ExternalLink, ImageIcon, Plus } from 'lucide-react';
import { EditReportForm, FarmerReportForm } from '@/features/farmer/actions';
import { ReportStatusBadge, RiskBadge } from '@/features/officer/badges';

export type FarmerReportsTab = 'mine' | 'reviews';

export type SerializedFarmerReport = {
  id: string;
  stage: string;
  risk: string;
  status: string;
  notes: string;
  farm: string;
  number: string;
  createdAtLabel: string;
  canEdit: boolean;
  attachments: Array<{
    id: string;
    href: string;
    sizeLabel: string;
  }>;
  reviews: Array<{
    id: string;
    decision: string;
    notes: string;
    createdAtLabel: string;
  }>;
};

export function FarmerReportsClient({
  activeContracts,
  reports,
  initialTab,
  initialShowCreate,
}: {
  activeContracts: Array<{
    id: string;
    number: string;
    crop: string;
    farm: string;
  }>;
  reports: SerializedFarmerReport[];
  initialTab: FarmerReportsTab;
  initialShowCreate: boolean;
}) {
  const [activeTab, setActiveTab] = useState<FarmerReportsTab>(initialTab);
  const [showCreate, setShowCreate] = useState<boolean>(initialShowCreate);

  const reviewedEntries = reports.filter((item) => item.reviews.length > 0);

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
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="primary min-h-[44px] cursor-pointer"
        >
          <Plus size={17} aria-hidden="true" />
          <span>{showCreate ? 'Tutup Form' : 'Buat Laporan'}</span>
        </button>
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
            <FarmerReportForm contracts={activeContracts} />
          )}
        </section>
      )}

      <section className="panel">
        <div
          className="farmer-subtabs"
          role="tablist"
          aria-label="Sub menu laporan budidaya"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mine'}
            onClick={() => setActiveTab('mine')}
            className="farmer-subtab cursor-pointer"
          >
            Laporan Saya ({reports.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            onClick={() => setActiveTab('reviews')}
            className="farmer-subtab cursor-pointer"
          >
            Riwayat Verifikasi ({reviewedEntries.length})
          </button>
        </div>

        {activeTab === 'mine' ? (
          !reports.length ? (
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
                    {reports.map((rep) => (
                      <tr key={rep.id}>
                        <td>{rep.createdAtLabel}</td>
                        <td className="font-medium text-[#101719]">
                          {rep.stage}
                          <small>{rep.number}</small>
                        </td>
                        <td>{rep.farm}</td>
                        <td>
                          <RiskBadge risk={rep.risk} />
                        </td>
                        <td>
                          <ReportStatusBadge status={rep.status} />
                        </td>
                        <td className="tabular-nums">
                          {rep.attachments.length}/5
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 divide-y divide-[#dce5f0] border-t border-[#dce5f0]">
                {reports.map((rep) => (
                  <details
                    key={rep.id}
                    open={rep.canEdit}
                    className="py-3.5"
                  >
                    <summary className="flex min-h-[44px] cursor-pointer flex-wrap items-center justify-between gap-2 text-sm font-medium text-[#101719]">
                      <span>
                        {rep.stage} · {rep.farm} ({rep.number})
                      </span>
                      <span className="flex items-center gap-2">
                        <ReportStatusBadge status={rep.status} />
                        <small>{rep.createdAtLabel}</small>
                      </span>
                    </summary>

                    <div className="mt-3 space-y-3 pl-1">
                      <p className="whitespace-pre-wrap break-words text-sm text-[#101719]">
                        {rep.notes}
                      </p>

                      {rep.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {rep.attachments.map((photo, photoIdx) => (
                            <Link
                              key={photo.id}
                              prefetch={false}
                              target="_blank"
                              rel="noopener noreferrer"
                              href={photo.href}
                              className="secondary min-h-[44px] text-xs hover:no-underline"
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

                      {rep.reviews.length > 0 && (
                        <div className="space-y-2 border-l-2 border-[#dce5f0] pl-3">
                          {rep.reviews.map((rev) => (
                            <div key={rev.id} className="text-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <ReportStatusBadge status={rev.decision} />
                                <span className="text-[#3b4a58]">
                                  {rev.createdAtLabel}
                                </span>
                              </div>
                              <p className="mt-1 whitespace-pre-wrap text-[#101719]">
                                {rev.notes}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {rep.canEdit && (
                        <EditReportForm
                          report={{
                            id: rep.id,
                            stage: rep.stage,
                            risk: rep.risk,
                            notes: rep.notes,
                          }}
                          existingPhotoCount={rep.attachments.length}
                        />
                      )}
                    </div>
                  </details>
                ))}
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
            {reviewedEntries.map((rep) => (
              <li key={rep.id} className="space-y-2 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-[#101719]">
                    {rep.stage} · {rep.farm} ({rep.number})
                  </strong>
                  <ReportStatusBadge status={rep.status} />
                </div>
                {rep.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <ReportStatusBadge status={rev.decision} />
                      <span className="text-[#3b4a58]">
                        {rev.createdAtLabel}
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
