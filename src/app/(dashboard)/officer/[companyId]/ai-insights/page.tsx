import Link from 'next/link';
import { Activity, Info } from 'lucide-react';
import { money } from '@/features/contracts/model';
import { officerContext, officerSummaryData } from '@/features/officer/data';

// TODO: Sambungkan ke modul Agentic AI di src/server/agent/ setelah orkestrasi Gemini tersedia.
export default async function OfficerAiInsightsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const { contracts, reports, trades, escrowTotals } =
    await officerSummaryData(scope);

  const root = '/officer/' + companyId;
  const highRiskPending = reports.filter(
    ({ report }) => report.risk === 'HIGH' && report.status === 'SUBMITTED',
  );
  const pendingApprovals = trades.filter(
    ({ request }) => request.status === 'PENDING_APPROVAL',
  );
  const activeCount = contracts.filter((c) => c.status === 'ACTIVE').length;

  return (
    <>
      <div className="title">
        <div>
          <h1>AI Insights</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Ringkasan kondisi operasional saat ini. Rekomendasi otomatis agen AI
            akan terhubung setelah modul agent selesai.
          </p>
        </div>
        <span className="tag text-xs font-medium text-[#52685e]">
          Segera hadir
        </span>
      </div>

      <div
        className="mb-5 flex items-start gap-3 rounded-2xl border
          border-[#f5dfa6] bg-[#fffaf0] p-4 text-sm text-[#815007]"
      >
        <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <strong className="block">Integrasi Agentic AI belum aktif</strong>
          <p className="mt-0.5 text-xs">
            Tampilan frontend ini sudah disiapkan sesuai daftar fitur PRD (P1).
            Angka di bawah dibaca langsung dari database saat ini tanpa simulasi
            rekomendasi AI, menunggu orkestrasi Gemini di{' '}
            <code>src/server/agent/</code>.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel">
          <div className="flex items-center gap-2">
            <Activity
              size={18}
              aria-hidden="true"
              className="text-[#167549]"
            />
            <h2>Laporan risiko tinggi</h2>
          </div>
          <p className="mt-2 text-sm text-[#113e30]">
            {highRiskPending.length > 0
              ? `Terdapat ${highRiskPending.length} laporan berisiko tinggi yang menunggu verifikasi Anda.`
              : 'Tidak ada laporan berisiko tinggi yang menunggu verifikasi saat ini.'}
          </p>
          <Link
            href={root + '/verifications'}
            className="secondary mt-4 min-h-[44px] hover:no-underline"
          >
            Buka pusat verifikasi
          </Link>
        </section>

        <section className="panel">
          <h2>Antrean persetujuan pengadaan</h2>
          <p className="mt-2 text-sm text-[#113e30]">
            {pendingApprovals.length > 0
              ? `Terdapat ${pendingApprovals.length} pengadaan menunggu keputusan manusia.`
              : 'Seluruh pengadaan petani binaan sudah memiliki keputusan.'}
          </p>
          <Link
            href={root + '/approvals'}
            className="secondary mt-4 min-h-[44px] hover:no-underline"
          >
            Buka persetujuan pengadaan
          </Link>
        </section>

        <section className="panel md:col-span-2">
          <h2>Ringkasan modal virtual kontrak aktif (simulasi)</h2>
          <p className="mt-2 text-sm text-[#52685e]">
            {activeCount} kontrak aktif · Total alokasi{' '}
            <strong className="text-[#113e30] tabular-nums">
              {money(escrowTotals.allocated)}
            </strong>{' '}
            · Tersedia{' '}
            <strong className="text-[#113e30] tabular-nums">
              {money(escrowTotals.available)}
            </strong>{' '}
            · Dicadangkan{' '}
            <strong className="text-[#113e30] tabular-nums">
              {money(escrowTotals.reserved)}
            </strong>
            .
          </p>
        </section>
      </div>
    </>
  );
}
