import Link from 'next/link';
import { ChevronRight, Sprout } from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import { RiskBadge } from '@/features/officer/badges';
import { officerContext, officerSummaryData } from '@/features/officer/data';

export default async function OfficerMonitoringPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ crop?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const { contracts, contractProgress, reports } =
    await officerSummaryData(scope);

  const cropFilter = (await searchParams).crop ?? 'Semua';
  const crops = Array.from(new Set(contracts.map((c) => c.crop))).sort();
  const filtered = contracts.filter(
    (c) => cropFilter === 'Semua' || c.crop === cropFilter,
  );

  const latestReportByContract = new Map<
    string,
    (typeof reports)[number]['report']
  >();
  for (const { report } of reports) {
    if (!latestReportByContract.has(report.contractId)) {
      latestReportByContract.set(report.contractId, report);
    }
  }

  const root = `/officer/${companyId}`;

  return (
    <>
      <div className="title">
        <div>
          <h1>Monitoring Budidaya</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau perkembangan, kondisi, dan laporan budidaya petani binaan.
          </p>
        </div>
      </div>

      {crops.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {['Semua', ...crops].map((crop) => {
            const isCurrent = cropFilter === crop;
            const href =
              crop === 'Semua'
                ? `${root}/monitoring`
                : `${root}/monitoring?crop=${encodeURIComponent(crop)}`;
            return (
              <Link
                key={crop}
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  'inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                  (isCurrent
                    ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                    : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                }
              >
                {crop === 'Semua' ? 'Semua Komoditas' : crop}
              </Link>
            );
          })}
        </div>
      )}

      {!filtered.length ? (
        <section className="panel">
          <div className="empty">
            <Sprout size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada lahan budidaya yang dipantau.
            </p>
            <small className="text-[#3b4a58]">
              Kartu progres pertumbuhan lahan akan muncul otomatis setelah
              kontrak petani binaan aktif.
            </small>
          </div>
        </section>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((c) => {
            const pct = contractProgress.get(c.id) ?? 0;
            const latest = latestReportByContract.get(c.id);
            return (
              <section
                key={c.id}
                className="panel !mb-0 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-[240px] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base">
                      {c.farm} - {c.crop}
                    </h2>
                    {latest ? (
                      <RiskBadge risk={latest.risk} />
                    ) : (
                      <span className="inline-flex rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a]">
                        Normal
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#3b4a58]">
                    Petani: <strong className="text-[#101719]">{c.farmer}</strong>{' '}
                    · {c.address} · Target panen {dateLabel(c.harvest)}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs text-[#3b4a58]">Pertumbuhan</span>
                    <div className="officer-progress-track">
                      <div
                        className="officer-progress-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <strong className="text-sm text-[#101719] tabular-nums">
                      {pct}%
                    </strong>
                  </div>
                </div>

                <Link
                  href={`${root}/contracts/${c.id}`}
                  className="text-link min-h-[40px] shrink-0 text-sm"
                >
                  <span>Lihat Detail</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
