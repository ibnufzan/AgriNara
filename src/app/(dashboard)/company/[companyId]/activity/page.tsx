import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { companyAgentRuns } from '@/features/company/data';
import { dateLabel } from '@/features/contracts/model';
import { requireCompany } from '@/server/auth/route-access';

const stateLabels: Record<string, string> = {
  QUEUED: 'Dalam antrean', ANALYZING: 'Sedang dianalisis',
  PLANNING: 'Menyusun rekomendasi', WAITING_VERIFICATION: 'Menunggu verifikasi',
  WAITING_APPROVAL: 'Menunggu persetujuan', REVISION_REQUIRED: 'Perlu revisi',
  APPROVED: 'Disetujui', EXECUTING: 'Diproses', WAITING_SUPPLIER: 'Menunggu kios',
  COMPLETED: 'Selesai', REJECTED: 'Ditolak', FAILED: 'Gagal', CANCELLED: 'Dibatalkan',
};

export default async function Page({ params }: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const runs = await companyAgentRuns(companyId, 50);
  const root = '/company/' + companyId;
  return (
    <>
      <div className="title">
        <div><h1>Aktivitas AI</h1><p>Pantau hasil analisis dan status rekomendasi Agentic AI.</p></div>
      </div>
      <section className="panel">
        <h2>Riwayat analisis</h2>
        {runs?.length ? (
          <div className="scroll">
            <table>
              <thead><tr><th>Aktivitas</th><th>Status</th><th>Tanggal</th><th>Kontrak</th></tr></thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} id={'run-' + run.id}>
                    <td className="company-wrap-cell">{run.resultSummary || 'Analisis budidaya'}</td>
                    <td><span className="company-status">{stateLabels[run.status]}</span></td>
                    <td>{dateLabel(run.createdAt)}</td>
                    <td><Link className="text-link" href={root + '/contracts/' + run.contractId}>Lihat kontrak</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <Sparkles aria-hidden />
            <p>{runs ? 'Belum ada aktivitas AI untuk perusahaan ini.' : 'Riwayat AI belum tersedia di lingkungan ini.'}</p>
          </div>
        )}
      </section>
    </>
  );
}
