import Link from 'next/link';
import {
  Camera,
  ChevronDown,
  ClipboardList,
  Info,
  PlusCircle,
  Sprout,
} from 'lucide-react';
import { reports, reportDetailsBatch } from '@/server/services/monitoring';
import { cachedRead } from '@/server/read-cache';
import type { Scope } from '@/server/repositories/contracts';
import { dateLabel } from '@/features/contracts/model';
import { OperationForm } from './form';
import { Input } from './fields';

const STATUS_META = {
  DRAFT: {
    label: 'Draf',
    pill: 'bg-[#eef2f6] text-[#3b4a58]',
  },
  SUBMITTED: {
    label: 'Menunggu verifikasi',
    pill: 'bg-[#fff1d4] text-[#8a5300]',
  },
  VERIFIED: {
    label: 'Terverifikasi',
    pill: 'bg-[#def8e2] text-[#08752a]',
  },
  REJECTED: {
    label: 'Ditolak',
    pill: 'bg-[#fee2e2] text-[#9e351c]',
  },
  REVISION_REQUESTED: {
    label: 'Perlu revisi',
    pill: 'bg-[#dfedfc] text-[#0061a8]',
  },
} as const;

const RISK_META: Record<string, { label: string; pill: string }> = {
  LOW: {
    label: 'Risiko rendah',
    pill: 'bg-[#eef2f6] text-[#3b4a58]',
  },
  MEDIUM: {
    label: 'Risiko sedang',
    pill: 'bg-[#fff1d4] text-[#8a5300]',
  },
  HIGH: {
    label: 'Risiko tinggi',
    pill: 'bg-[#fee2e2] text-[#9e351c]',
  },
};

function stageIconTone(stage: string) {
  const lower = stage.toLowerCase();
  if (
    lower.includes('vegetatif') ||
    lower.includes('tanam') ||
    lower.includes('semai')
  ) {
    return 'border-[#cce9d4] bg-[#def8e2] text-[#08752a]';
  }
  if (
    lower.includes('generatif') ||
    lower.includes('panen') ||
    lower.includes('berbuah')
  ) {
    return 'border-[#f5dfa6] bg-[#fff1d4] text-[#8a5300]';
  }
  return 'border-[#cce1f5] bg-[#dfedfc] text-[#0061a8]';
}

export async function ReportsPanel({
  scope,
  contractId,
  active,
}: {
  scope: Scope;
  contractId?: string;
  active?: boolean;
}) {
  const suffix =
    '?' +
    new URLSearchParams({
      role: scope.role,
      ...(scope.companyId ? { companyId: scope.companyId } : {}),
    });
  const route = '/api/v1/farm-reports';
  const { rows, details } = await cachedRead(
    `reports-panel:${scope.role}:${scope.companyId ?? 'none'}:${scope.userId}:${contractId ?? 'all'}`,
    async () => {
      const list = await reports(scope, contractId);
      const batch = await reportDetailsBatch(
        scope,
        list.map(({ report }) => report),
      );
      return { rows: list, details: batch };
    },
  );

  const pendingCount = rows.filter(
    ({ report }) => report.status === 'SUBMITTED',
  ).length;
  const verifiedCount = rows.filter(
    ({ report }) => report.status === 'VERIFIED',
  ).length;

  return (
    <section className="panel">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2>Laporan Kebun</h2>
          <p className="mt-0.5 text-xs text-[#3b4a58]">
            {scope.role === 'admin'
              ? 'Perkembangan fase tanaman, tingkat risiko, dan hasil verifikasi oleh Petugas Lapangan.'
              : 'Perkembangan fase tanaman, tingkat risiko, dan hasil verifikasi lapangan.'}
          </p>
        </div>
        {rows.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            {pendingCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-[#fff1d4] px-2.5 py-1 text-[#8a5300] tabular-nums">
                {pendingCount} menunggu verifikasi
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-[#def8e2] px-2.5 py-1 text-[#08752a] tabular-nums">
              {verifiedCount} terverifikasi
            </span>
          </div>
        )}
      </div>

      {scope.role === 'farmer' && active && (
        <details className="group mt-4 overflow-hidden rounded-2xl border border-[#cce9d4] bg-[#f3fbf5]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#08752a] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#118c27] [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <PlusCircle size={17} aria-hidden="true" />
              Buat laporan perkembangan
            </span>
            <ChevronDown
              size={17}
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-[#cce9d4] bg-white px-4 pb-4 pt-1">
            <OperationForm
              url={route + suffix}
              label="Simpan draf"
              fixed={{ contractId }}
            >
              <ReportFields />
            </OperationForm>
          </div>
        </details>
      )}

      {!rows.length ? (
        <div className="empty">
          <ClipboardList
            size={28}
            aria-hidden="true"
            className="text-[#08752a]"
          />
          <p className="font-semibold text-[#101719]">
            Belum ada laporan perkembangan kebun.
          </p>
          <small>
            Laporan akan tampil di sini setelah petani mengirimkan pembaruan
            kondisi lahan.
          </small>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {rows.map(({ report, farm, number }, index) => {
            const status = STATUS_META[report.status] ?? {
              label: report.status,
              pill: 'bg-[#eef2f6] text-[#3b4a58]',
            };
            const risk = RISK_META[report.risk] ?? {
              label: `Risiko ${report.risk}`,
              pill: 'bg-[#eef2f6] text-[#3b4a58]',
            };
            const detail = details[index];

            return (
              <details
                key={report.id}
                className="group overflow-hidden rounded-2xl border border-[#dce5f0] bg-white transition-colors hover:border-[#bfe4c8] open:border-[#118c27]/50"
              >
                <summary className="flex min-h-[70px] cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#118c27] [&::-webkit-details-marker]:hidden">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${stageIconTone(report.stage)}`}
                      aria-hidden="true"
                    >
                      <Sprout size={19} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <strong className="truncate text-[14.5px] font-bold text-[#101719]">
                          {farm}
                        </strong>
                        <span className="text-xs font-semibold text-[#08752a]">
                          · Tahap {report.stage}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#3b4a58] tabular-nums">
                        {number} · {dateLabel(report.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${risk.pill}`}
                    >
                      {risk.label}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${status.pill}`}
                    >
                      {status.label}
                    </span>
                    <ChevronDown
                      size={17}
                      aria-hidden="true"
                      className="text-[#3b4a58] transition-transform duration-200 group-open:rotate-180"
                    />
                  </div>
                </summary>

                <div className="space-y-4 border-t border-[#e8eff5] bg-[#fafcfb] px-4 py-4">
                  <div>
                    <span className="text-xs font-semibold text-[#3b4a58]">
                      Catatan Lapangan
                    </span>
                    <p className="mt-1.5 max-w-[72ch] whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-[#101719]">
                      {report.notes}
                    </p>
                  </div>

                  {scope.role === 'admin' && report.status === 'SUBMITTED' && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#f5dfa6] bg-[#fffaf0] px-3 py-2.5 text-xs text-[#8a5300]">
                      <Info
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0"
                      />
                      <span>
                        Laporan ini menunggu pemeriksaan dan verifikasi oleh
                        Petugas Lapangan melalui menu Verifikasi.
                      </span>
                    </div>
                  )}

                  <ReviewHistory scope={scope} report={detail} />

                  {scope.role === 'farmer' &&
                    active &&
                    ['DRAFT', 'REVISION_REQUESTED'].includes(report.status) && (
                      <div className="space-y-3 border-t border-[#e8eff5] pt-3">
                        <OperationForm
                          url={route + '/' + report.id + suffix}
                          method="PATCH"
                          label="Simpan perubahan"
                        >
                          <ReportFields report={report} />
                        </OperationForm>
                        <OperationForm
                          url={route + '/' + report.id + '/submit' + suffix}
                          label="Kirim laporan"
                          confirm="Kirim laporan untuk diperiksa petugas?"
                        />
                      </div>
                    )}

                  {scope.role === 'officer' &&
                    report.status === 'SUBMITTED' && (
                      <div className="fields border-t border-[#e8eff5] pt-3">
                        {[
                          ['verify', 'Verifikasi'],
                          ['reject', 'Tolak'],
                          ['request-revision', 'Minta revisi'],
                        ].map(([action, label]) => (
                          <OperationForm
                            key={action}
                            url={route + '/' + report.id + '/' + action + suffix}
                            label={label}
                          >
                            <Input name="notes" label={'Catatan · ' + label} />
                          </OperationForm>
                        ))}
                      </div>
                    )}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ReviewHistory({
  scope,
  report,
}: {
  scope: Scope;
  report: Awaited<ReturnType<typeof reportDetailsBatch>>[number];
}) {
  const hasReviews = report.reviews.length > 0;
  const hasPhotos = scope.role === 'admin' && report.attachments.length > 0;

  if (!hasReviews && !hasPhotos) return null;

  return (
    <div className="space-y-3 border-t border-[#e8eff5] pt-3">
      {hasReviews && (
        <div>
          <span className="text-xs font-semibold text-[#3b4a58]">
            Riwayat Verifikasi
          </span>
          <ul className="mt-2 space-y-2">
            {report.reviews.map((review) => {
              const decision = STATUS_META[review.decision] ?? {
                label: review.decision,
                pill: 'bg-[#eef2f6] text-[#3b4a58]',
              };
              return (
                <li
                  key={review.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[#dce5f0] bg-white px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${decision.pill}`}
                    >
                      {decision.label}
                    </span>
                    <p className="max-w-[70ch] text-[13px] leading-relaxed text-[#101719]">
                      {review.notes}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11.5px] text-[#3b4a58] tabular-nums">
                    {dateLabel(review.createdAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {hasPhotos && (
        <div>
          <span className="text-xs font-semibold text-[#3b4a58]">
            Lampiran Foto Kebun
          </span>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Foto laporan">
            {report.attachments.map((photo, index) => {
              const query = new URLSearchParams({
                companyId: scope.companyId!,
                view: '1',
              });
              return (
                <li key={photo.id}>
                  <Link
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#08752a] transition-colors hover:border-[#bfe4c8] hover:bg-[#f2fbf4] hover:no-underline"
                    prefetch={false}
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                      '/api/v1/farm-reports/' +
                      report.id +
                      '/attachments/' +
                      photo.id +
                      '?' +
                      query
                    }
                  >
                    <Camera size={14} aria-hidden="true" />
                    Lihat foto {index + 1}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function ReportFields({
  report,
}: {
  report?: { stage: string; notes: string; risk: string };
}) {
  return (
    <>
      <Input name="stage" label="Tahap budidaya" value={report?.stage} />
      <label>
        Catatan
        <textarea
          name="notes"
          required
          maxLength={4000}
          defaultValue={report?.notes}
        />
      </label>
      <label>
        Risiko
        <select name="risk" defaultValue={report?.risk ?? 'LOW'}>
          <option value="LOW">Rendah</option>
          <option value="MEDIUM">Sedang</option>
          <option value="HIGH">Tinggi</option>
        </select>
      </label>
    </>
  );
}
