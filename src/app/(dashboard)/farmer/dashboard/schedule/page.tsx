import Link from 'next/link';
import { CalendarDays, Check, Sprout } from 'lucide-react';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import {
  CULTIVATION_PHASES,
  farmerContext,
  farmerDashboardData,
} from '@/features/farmer/data';
import {
  ReportStatusBadge,
  TradeStatusBadge,
} from '@/features/officer/badges';

type BudidayaTab = 'progress' | 'schedule' | 'history';

export default async function FarmerSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ contract?: string; tab?: string }>;
}) {
  const { scope } = await farmerContext();
  const {
    contracts,
    planRows,
    reports,
    trades,
    latestPhoto,
    contractProgress,
  } = await farmerDashboardData(scope);

  const params = await searchParams;
  const rawTab = params.tab;
  const activeTab: BudidayaTab =
    rawTab === 'schedule' || rawTab === 'history' ? rawTab : 'progress';

  const selectedContract =
    contracts.find((c) => c.id === params.contract) ??
    contracts.find((c) => c.status === 'ACTIVE') ??
    contracts[0] ??
    null;

  const progress = selectedContract
    ? contractProgress.get(selectedContract.id)
    : null;

  const selectedPlan = selectedContract
    ? planRows.find((p) => p.plan.contractId === selectedContract.id) ??
      planRows[0]
    : planRows[0];

  const activityLines = selectedPlan
    ? selectedPlan.plan.activities
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  const root = '/farmer/dashboard/schedule';
  const tabHref = (tab: BudidayaTab) => {
    const query = new URLSearchParams();
    if (selectedContract) query.set('contract', selectedContract.id);
    if (tab !== 'progress') query.set('tab', tab);
    const qs = query.toString();
    return qs ? `${root}?${qs}` : root;
  };

  const approvedTrades = trades.filter(
    ({ request }) => request.status === 'APPROVED',
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Budidaya</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau jadwal, kegiatan, dan perkembangan budidaya lahan Anda.
          </p>
        </div>
      </div>

      <section className="panel">
        <div
          className="farmer-subtabs"
          role="tablist"
          aria-label="Sub menu budidaya"
        >
          {[
            ['progress', 'Perkembangan'],
            ['schedule', 'Jadwal Kegiatan'],
            ['history', 'Riwayat Kegiatan'],
          ].map(([key, label]) => {
            const isActive = activeTab === key;
            return (
              <Link
                key={key}
                role="tab"
                aria-selected={isActive}
                href={tabHref(key as BudidayaTab)}
                className="farmer-subtab"
              >
                {label}
              </Link>
            );
          })}
        </div>

        {activeTab === 'progress' && (
          <>
            {selectedContract && progress && (
              <ol
                className="mt-6 grid grid-cols-5 gap-2"
                aria-label="Tahapan fase budidaya"
              >
                {CULTIVATION_PHASES.map((phase, idx) => {
                  const currentIdx = progress.phaseIndex;
                  const done = idx < currentIdx;
                  const current = idx === currentIdx;
                  return (
                    <li
                      key={phase}
                      className="relative flex flex-col items-center text-center"
                    >
                      {idx < CULTIVATION_PHASES.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={
                            'absolute left-1/2 top-4 h-0.5 w-full ' +
                            (done ? 'bg-[#28a141]' : 'bg-[#dce5f0]')
                          }
                        />
                      )}
                      <span
                        className={
                          'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ' +
                          (done
                            ? 'border-[#118c27] bg-[#118c27] text-white'
                            : current
                              ? 'border-[#08a630] bg-[#def8e2] text-[#08752a]'
                              : 'border-[#c6d6e5] bg-white text-[#3b4a58]')
                        }
                      >
                        {done ? (
                          <Check size={14} aria-hidden="true" />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <span
                        className={
                          'mt-2 text-xs ' +
                          (current
                            ? 'font-bold text-[#101719]'
                            : 'font-medium text-[#3b4a58]')
                        }
                      >
                        {phase}
                      </span>
                      {current && (
                        <span className="mt-0.5 text-[11px] font-semibold text-[#08752a]">
                          Saat ini
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,1fr)]">
            <div className="rounded-2xl border border-[#dce5f0] bg-[#edf9f0] p-4">
              {selectedContract && progress ? (
                <div
                  className={
                    'grid gap-4 ' +
                    (latestPhoto
                      ? 'sm:grid-cols-[176px_minmax(0,1fr)] sm:items-center'
                      : '')
                  }
                >
                  {latestPhoto && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={latestPhoto}
                      alt={`Kondisi lahan ${selectedContract.farm}`}
                      className="h-32 w-full rounded-xl border border-[#dce5f0] object-cover"
                    />
                  )}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base">
                        {selectedContract.farm} - {selectedContract.crop}
                      </h2>
                      <span className={'tag ' + selectedContract.status}>
                        {statusNames[selectedContract.status]}
                      </span>
                    </div>
                    <p className="text-xs text-[#3b4a58]">
                      Fase:{' '}
                      <strong className="text-[#101719]">
                        {progress.phaseLabel}
                      </strong>{' '}
                      · Usia Tanaman:{' '}
                      <strong className="text-[#101719] tabular-nums">
                        {progress.daysElapsed} hari
                      </strong>
                    </p>
                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-[#3b4a58]">Progres Fase</span>
                        <strong className="text-[#101719] tabular-nums">
                          {progress.progressPercent}%
                        </strong>
                      </div>
                      <div className="farmer-progress-track">
                        <div
                          className="farmer-progress-fill"
                          style={{ width: `${progress.progressPercent}%` }}
                        />
                      </div>
                    </div>
                    <small>
                      Estimasi panen: {dateLabel(selectedContract.harvest)} ·
                      Target:{' '}
                      <span className="tabular-nums">
                        {Number(selectedContract.target).toLocaleString('id-ID')}{' '}
                        {selectedContract.unit}
                      </span>
                    </small>
                  </div>
                </div>
              ) : (
                <div className="empty !py-6">
                  <Sprout size={24} aria-hidden="true" />
                  <p className="font-medium text-[#101719]">
                    Belum ada budidaya aktif
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#dce5f0] bg-white p-4">
              <h2 className="text-base">Kegiatan Terdekat</h2>
              {!activityLines.length ? (
                <p className="mt-3 text-xs text-[#3b4a58]">
                  Belum ada jadwal kegiatan dari rencana budidaya.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#dce5f0]">
                  {activityLines.slice(0, 4).map((line, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 py-2.5 text-sm"
                    >
                      <CalendarDays
                        size={16}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#08a630]"
                      />
                      <span className="text-[#101719]">{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            </div>
          </>
        )}

        {activeTab === 'schedule' && (
          <div className="mt-6">
            {!selectedPlan ? (
              <p className="text-sm text-[#3b4a58]">
                Rencana budidaya akan muncul setelah kontrak kemitraan tersedia.
              </p>
            ) : (
              <div>
                <div className="pb-3">
                  <h2 className="text-base">
                    {selectedPlan.plan.name} · {selectedPlan.crop}
                  </h2>
                  <small>
                    Validasi: {selectedPlan.plan.validator} (
                    {dateLabel(selectedPlan.plan.validatedAt)}) · Sumber:{' '}
                    {selectedPlan.plan.source}
                  </small>
                </div>
                <ol className="relative ml-3 mt-3 space-y-4 border-l-2 border-[#dce5f0] pl-6">
                  {activityLines.map((line, index) => (
                    <li key={index} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#08a630] bg-white"
                      />
                      <p className="text-sm text-[#101719]">{line}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="mt-6 space-y-4">
            {!reports.length && !approvedTrades.length ? (
              <p className="text-sm text-[#3b4a58]">
                Belum ada riwayat kegiatan budidaya atau pengadaan tercatat.
              </p>
            ) : (
              <ul className="divide-y divide-[#dce5f0]">
                {reports.map(({ report, farm, number }) => (
                  <li
                    key={report.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <strong className="text-sm text-[#101719]">
                        {report.stage}
                      </strong>
                      <small>
                        {number} · {farm} · {dateLabel(report.createdAt)}
                      </small>
                    </div>
                    <ReportStatusBadge status={report.status} />
                  </li>
                ))}
                {approvedTrades.map(({ request, order, supplier, number }) => (
                  <li
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <strong className="text-sm text-[#101719]">
                        Pengadaan {supplier} ({money(request.total)})
                      </strong>
                      <small>
                        {number} · {dateLabel(request.createdAt)}
                      </small>
                    </div>
                    <TradeStatusBadge status={order?.status ?? request.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </>
  );
}
