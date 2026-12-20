import Link from 'next/link';
import { reports, reportDetail } from '@/server/services/monitoring';
import type { Scope } from '@/server/repositories/contracts';
import { dateLabel } from '@/features/contracts/model';
import { OperationForm } from './form';
import { Input } from './fields';

const names = {
  DRAFT: 'Draf',
  SUBMITTED: 'Menunggu verifikasi',
  VERIFIED: 'Terverifikasi',
  REJECTED: 'Ditolak',
  REVISION_REQUESTED: 'Perlu revisi',
};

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
  const rows = await reports(scope, contractId);
  return (
    <section className="panel">
      <h2>Laporan kebun</h2>
      {scope.role === 'farmer' && active && (
        <details className="mt-4">
          <summary>Buat laporan perkembangan</summary>
          <OperationForm
            url={route + suffix}
            label="Simpan draf"
            fixed={{ contractId }}
          >
            <ReportFields />
          </OperationForm>
        </details>
      )}
      {!rows.length && <p className="hint">Belum ada laporan perkembangan.</p>}
      {rows.map(({ report, farm, number }) => (
        <details key={report.id} className="mt-4 border-t pt-3">
          <summary>
            {report.stage} · {farm} · {names[report.status]}
          </summary>
          <p className="mt-3">
            {number} · {dateLabel(report.createdAt)} · Risiko{' '}
            {{ LOW: 'rendah', MEDIUM: 'sedang', HIGH: 'tinggi' }[report.risk] ??
              report.risk}
          </p>
          <p className="my-2 whitespace-pre-wrap break-words">{report.notes}</p>
          <ReviewHistory scope={scope} id={report.id} />
          {scope.role === 'farmer' &&
            active &&
            ['DRAFT', 'REVISION_REQUESTED'].includes(report.status) && (
              <>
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
              </>
            )}
          {scope.role === 'officer' && report.status === 'SUBMITTED' && (
            <div className="fields">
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
        </details>
      ))}
    </section>
  );
}

async function ReviewHistory({ scope, id }: { scope: Scope; id: string }) {
  const report = await reportDetail(scope, id);
  return (
    <>
      {report.reviews.map((review) => (
        <p key={review.id}>
          {dateLabel(review.createdAt)} · {names[review.decision]} ·{' '}
          {review.notes}
        </p>
      ))}
      {scope.role === 'admin' && report.attachments.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-4" aria-label="Foto laporan">
          {report.attachments.map((photo, index) => {
            const query = new URLSearchParams({
              companyId: scope.companyId!,
              view: '1',
            });
            return (
              <li key={photo.id}>
                <Link
                  className="text-link"
                  prefetch={false}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={
                    '/api/v1/farm-reports/' +
                    id +
                    '/attachments/' +
                    photo.id +
                    '?' +
                    query
                  }
                >
                  Lihat foto {index + 1}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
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
