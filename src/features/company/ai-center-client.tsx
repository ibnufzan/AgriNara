'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lightbulb,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { parseInsightSummary } from '@/features/company/ai-summary';

export type AiRunItem = {
  id: string;
  contractId: string;
  contractNumber: string;
  crop: string;
  farmName: string;
  farmerName: string;
  triggerType: string;
  modelName: string;
  status: string;
  resultSummary: string | null;
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
};

type ToolCallRow = {
  id: string;
  toolName: string;
  status: string;
  durationMs: number | null;
  errorMessage: string | null;
};

const stateMeta: Record<string, { label: string; tone: string }> = {
  QUEUED: { label: 'Antrean', tone: 'neutral' },
  ANALYZING: { label: 'Dianalisis', tone: 'blue' },
  PLANNING: { label: 'Menyusun Rekomendasi', tone: 'blue' },
  WAITING_VERIFICATION: { label: 'Menunggu Verifikasi', tone: 'amber' },
  WAITING_APPROVAL: { label: 'Menunggu Persetujuan', tone: 'amber' },
  REVISION_REQUIRED: { label: 'Perlu Revisi', tone: 'amber' },
  APPROVED: { label: 'Disetujui', tone: 'green' },
  EXECUTING: { label: 'Diproses', tone: 'blue' },
  WAITING_SUPPLIER: { label: 'Menunggu Kios', tone: 'blue' },
  COMPLETED: { label: 'Berhasil', tone: 'green' },
  REJECTED: { label: 'Ditolak', tone: 'red' },
  FAILED: { label: 'Gagal', tone: 'red' },
  CANCELLED: { label: 'Dibatalkan', tone: 'neutral' },
};

const triggerLabels: Record<string, string> = {
  FARM_REPORT_SUBMITTED: 'Laporan Dikirim',
  FARM_REPORT_VERIFIED: 'Verifikasi Laporan',
  MANUAL_RUN: 'Eksekusi Manual',
  APPROVAL_DECISION: 'Keputusan Persetujuan',
  PROCUREMENT_REVISION: 'Revisi Pengadaan',
  INVENTORY_EXCEPTION: 'Pengecualian Stok',
  SCHEDULED_MONITORING: 'Monitoring Terjadwal',
  WEATHER_RISK_DETECTION: 'Deteksi Risiko Cuaca',
};

const timeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export function AiCommandCenterClient({
  companyId,
  schemaReady,
  runs,
  trend,
  stats,
  activeContracts,
  initialRunId,
}: {
  companyId: string;
  schemaReady: boolean;
  runs: AiRunItem[];
  trend: Array<{ label: string; count: number }>;
  stats: {
    total: number;
    recommendations: number;
    automated: number;
    succeeded: number;
    successRate: number;
  };
  activeContracts: Array<{
    id: string;
    number: string;
    crop: string;
    farmName: string;
    farmerName: string;
  }>;
  initialRunId?: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'summary' | 'recommendations' | 'logs' | 'detail'>(
    initialRunId ? 'detail' : 'summary',
  );
  const [selectedRunId, setSelectedRunId] = useState<string>(
    initialRunId ?? runs[0]?.id ?? '',
  );
  const [toolState, setToolState] = useState<{
    runId: string;
    rows: ToolCallRow[];
  }>({ runId: '', rows: [] });

  const [manualContractId, setManualContractId] = useState(
    activeContracts[0]?.id ?? '',
  );
  const [runningManual, setRunningManual] = useState(false);
  const [manualMessage, setManualMessage] = useState('');

  const selectedRun =
    runs.find((item) => item.id === selectedRunId) ?? runs[0] ?? null;
  const loadingTools = Boolean(
    tab === 'detail' && selectedRun && toolState.runId !== selectedRun.id,
  );
  const toolCalls =
    selectedRun && toolState.runId === selectedRun.id ? toolState.rows : [];

  useEffect(() => {
    if (tab !== 'detail' || !selectedRun) return;
    const runId = selectedRun.id;
    let cancelled = false;
    fetch(`/api/v1/agent/runs/${runId}/tool-calls?companyId=${companyId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!cancelled) {
          setToolState({
            runId,
            rows: Array.isArray(payload?.data) ? payload.data : [],
          });
        }
      })
      .catch(() => {
        if (!cancelled) setToolState({ runId, rows: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [tab, selectedRun, companyId]);

  async function triggerManualAnalysis() {
    if (!manualContractId || runningManual) return;
    setRunningManual(true);
    setManualMessage('');
    try {
      const response = await fetch(`/api/v1/agent/runs?companyId=${companyId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId: manualContractId }),
      });
      const result = await response.json();
      if (!response.ok) {
        setManualMessage(
          result?.error?.message ?? 'Gagal menjalankan analisis AI.',
        );
      } else {
        setManualMessage('Eksekusi AI selesai dijalankan.');
        router.refresh();
      }
    } catch {
      setManualMessage('Koneksi gagal saat menghubungi layanan AI.');
    } finally {
      setRunningManual(false);
    }
  }

  const recommendations = runs.filter((run) =>
    ['WAITING_APPROVAL', 'PLANNING', 'REVISION_REQUIRED', 'APPROVED'].includes(
      run.status,
    ),
  );

  // SVG Line Chart geometry (7-day trend)
  const maxVal = Math.max(4, ...trend.map((pt) => pt.count));
  const chartW = 460;
  const chartH = 170;
  const padX = 32;
  const padY = 18;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;

  const coords = trend.map((pt, index) => {
    const x =
      padX + (trend.length > 1 ? (index / (trend.length - 1)) * plotW : plotW / 2);
    const y = padY + plotH - (pt.count / maxVal) * plotH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const areaPath = coords.length
    ? `${linePath} L ${coords[coords.length - 1].x} ${padY + plotH} L ${coords[0].x} ${padY + plotH} Z`
    : '';

  const kpis = [
    {
      label: 'Eksekusi AI',
      value: String(stats.total),
      sub: 'Total tercatat',
      tone: 'green',
      icon: Cpu,
    },
    {
      label: 'Rekomendasi',
      value: String(stats.recommendations),
      sub: 'Perlu & telah ditinjau',
      tone: 'amber',
      icon: Lightbulb,
    },
    {
      label: 'Otomatisasi',
      value: String(stats.automated),
      sub: 'Pemicu otomatis',
      tone: 'blue',
      icon: Zap,
    },
    {
      label: 'Berhasil',
      value: String(stats.succeeded),
      sub: `${stats.successRate}% tingkat sukses`,
      tone: 'green',
      icon: CheckCircle2,
    },
  ] as const;

  const navTabs = [
    { key: 'summary', label: 'Ringkasan AI' },
    { key: 'recommendations', label: 'Rekomendasi' },
    { key: 'logs', label: 'Log Aktivitas' },
    { key: 'detail', label: 'Detail Eksekusi' },
  ] as const;

  const root = `/company/${companyId}`;

  return (
    <>
      {/* Sub-navigation matching Screen #9 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className="company-pill-tabs"
          role="tablist"
          aria-label="Navigasi AI Command Center"
        >
          {navTabs.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className="company-pill-tab"
            >
              {item.label}
            </button>
          ))}
        </div>

        {activeContracts.length > 0 && schemaReady && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Pilih kontrak aktif untuk analisis AI"
              value={manualContractId}
              onChange={(event) => setManualContractId(event.target.value)}
              className="!min-h-[40px] !rounded-xl !py-1.5 text-xs font-semibold"
            >
              {activeContracts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.number} · {item.farmName}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={runningManual}
              onClick={triggerManualAnalysis}
              className="primary !min-h-[40px] !px-3.5 text-xs"
            >
              <Play size={14} aria-hidden="true" />
              {runningManual ? 'Menjalankan…' : 'Jalankan AI'}
            </button>
          </div>
        )}
      </div>

      {manualMessage && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-[#cce9d4] bg-[#edf9f0] px-4 py-2.5 text-xs font-semibold text-[#08752a]"
        >
          {manualMessage}
        </p>
      )}

      {/* 4 KPI Cards matching Screen #9 */}
      <section className="company-metrics" aria-label="Metrik Agentic AI">
        {kpis.map(({ label, value, sub, tone, icon: Icon }) => (
          <div
            key={label}
            className={`company-metric company-metric-count tone-${tone}`}
          >
            <span className="company-metric-icon">
              <Icon size={23} aria-hidden="true" />
            </span>
            <span className="company-metric-copy">
              <span>{label}</span>
              <strong>{value}</strong>
              <small className="mt-0.5 block text-[11px] text-[#3b4a58]">
                {sub}
              </small>
            </span>
          </div>
        ))}
      </section>

      {!schemaReady ? (
        <section className="panel">
          <div className="empty">
            <Sparkles size={30} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-semibold text-[#101719]">
              Riwayat AI belum tersedia di lingkungan ini.
            </p>
            <small>
              Jalankan migrasi database agent_runs untuk mengaktifkan pencatatan
              AI Command Center.
            </small>
          </div>
        </section>
      ) : tab === 'summary' ? (
        /* 2-Column Overview matching Screen #9 */
        <div className="company-widgets-2">
          <section className="company-card">
            <div className="company-card-heading">
              <div className="company-card-heading-left">
                <Sparkles size={20} aria-hidden="true" />
                <div>
                  <h2>Tren Eksekusi AI (7 Hari)</h2>
                  <p>Jumlah eksekusi harian Agentic AI (WIB)</p>
                </div>
              </div>
            </div>

            <div className="mt-2 overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH + 24}`}
                className="h-auto w-full min-w-[320px]"
                role="img"
                aria-label="Grafik tren eksekusi AI 7 hari terakhir"
              >
                <defs>
                  <linearGradient id="aiTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#28a141" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#28a141" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = padY + plotH - ratio * plotH;
                  const labelVal = Math.round(ratio * maxVal);
                  return (
                    <g key={ratio}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartW - padX}
                        y2={y}
                        stroke="#e6edf3"
                        strokeWidth="1"
                      />
                      <text
                        x={padX - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#3b4a58"
                      >
                        {labelVal}
                      </text>
                    </g>
                  );
                })}

                {areaPath && <path d={areaPath} fill="url(#aiTrendFill)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#229648"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}

                {coords.map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      fill="#ffffff"
                      stroke="#229648"
                      strokeWidth="2.5"
                    />
                    <text
                      x={pt.x}
                      y={chartH + 14}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill="#3b4a58"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </section>

          <section className="company-card flex flex-col justify-between">
            <div>
              <div className="company-card-heading">
                <div className="company-card-heading-left">
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <div>
                    <h2>Aktivitas Terakhir</h2>
                    <p>Rekomendasi &amp; analisis terbaru oleh agen AI</p>
                  </div>
                </div>
              </div>

              {!runs.length ? (
                <p className="company-card-empty">
                  Belum ada eksekusi Agentic AI tercatat untuk perusahaan ini.
                </p>
              ) : (
                <ul className="divide-y divide-[#edf3ef]">
                  {runs.slice(0, 4).map((run) => {
                    const badge = stateMeta[run.status] ?? {
                      label: run.status,
                      tone: 'neutral',
                    };
                    return (
                      <li key={run.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRunId(run.id);
                            setTab('detail');
                          }}
                          className="flex min-h-[58px] w-full cursor-pointer items-start justify-between gap-3 py-2.5 text-left hover:bg-[#f6fbf7]"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <CheckCircle2
                              size={17}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[#229648]"
                            />
                            <div className="min-w-0">
                              <strong className="line-clamp-1 text-xs font-bold text-[#101719]">
                                {run.resultSummary
                                  ? parseInsightSummary(
                                      run.resultSummary,
                                      run.status,
                                    ).title
                                  : `Analisis ${run.farmName} (${run.crop})`}
                              </strong>
                              {run.resultSummary && (
                                <p className="mt-0.5 line-clamp-2 text-xs font-normal leading-relaxed text-[#4b5c69]">
                                  {
                                    parseInsightSummary(
                                      run.resultSummary,
                                      run.status,
                                    ).body
                                  }
                                </p>
                              )}
                              <small className="mt-0.5 block text-[11px] text-[#3b4a58]">
                                {timeFmt.format(new Date(run.createdAt))} WIB ·{' '}
                                {run.contractNumber}
                              </small>
                            </div>
                          </div>
                          <span
                            className={`company-status company-status-${badge.tone} shrink-0`}
                          >
                            {badge.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="mt-2 flex justify-end border-t border-[#edf3ef] pt-2">
              <button
                type="button"
                onClick={() => setTab('logs')}
                className="company-more !mt-0 cursor-pointer"
              >
                Lihat Semua Log
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      ) : tab === 'recommendations' ? (
        <section className="panel">
          <h2>Rekomendasi Agentic AI ({recommendations.length})</h2>
          {!recommendations.length ? (
            <p className="hint">
              Belum ada rekomendasi pengadaan aktif dari Agen AI.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {recommendations.map((run) => {
                const badge = stateMeta[run.status] ?? {
                  label: run.status,
                  tone: 'neutral',
                };
                return (
                  <div
                    key={run.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce5f0] bg-white p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <strong className="block text-sm font-bold text-[#101719]">
                        {run.farmName} ({run.crop}) · {run.contractNumber}
                      </strong>
                      {run.resultSummary ? (
                        <div className="mt-1">
                          <p className="text-xs font-semibold text-[#101719]">
                            {
                              parseInsightSummary(run.resultSummary, run.status)
                                .title
                            }
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#3b4a58]">
                            {
                              parseInsightSummary(run.resultSummary, run.status)
                                .body
                            }
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#3b4a58]">
                          Agen AI menyusun rekomendasi kebutuhan sarana
                          produksi.
                        </p>
                      )}
                      <small className="mt-1 block text-[11px] text-[#3b4a58]">
                        {timeFmt.format(new Date(run.createdAt))} WIB · Model{' '}
                        {run.modelName}
                      </small>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`company-status company-status-${badge.tone}`}
                      >
                        {badge.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRunId(run.id);
                          setTab('detail');
                        }}
                        className="secondary !min-h-[38px] !px-3 text-xs"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : tab === 'logs' ? (
        <section className="panel">
          <h2>Log Aktivitas AI ({runs.length})</h2>
          {!runs.length ? (
            <p className="hint">Belum ada log aktivitas AI.</p>
          ) : (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Ringkasan</th>
                    <th>Kontrak &amp; Lahan</th>
                    <th>Pemicu</th>
                    <th>Status</th>
                    <th>Waktu</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => {
                    const badge = stateMeta[run.status] ?? {
                      label: run.status,
                      tone: 'neutral',
                    };
                    return (
                      <tr key={run.id} id={'run-' + run.id}>
                        <td className="company-wrap-cell font-medium text-[#101719]">
                          <div className="max-w-md">
                            {run.resultSummary ? (
                              <>
                                <p className="line-clamp-1 text-xs font-semibold text-[#101719]">
                                  {
                                    parseInsightSummary(
                                      run.resultSummary,
                                      run.status,
                                    ).title
                                  }
                                </p>
                                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#4b5c69]">
                                  {
                                    parseInsightSummary(
                                      run.resultSummary,
                                      run.status,
                                    ).body
                                  }
                                </p>
                              </>
                            ) : (
                              <p className="text-xs text-[#4b5c69]">
                                Analisis budidaya
                              </p>
                            )}
                          </div>
                        </td>
                        <td>
                          <Link
                            className="text-link"
                            href={`${root}/contracts/${run.contractId}`}
                          >
                            {run.contractNumber}
                          </Link>
                          <small>{run.farmName}</small>
                        </td>
                        <td className="text-xs text-[#3b4a58]">
                          {triggerLabels[run.triggerType] ?? run.triggerType}
                        </td>
                        <td>
                          <span
                            className={`company-status company-status-${badge.tone}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="text-xs tabular-nums">
                          {timeFmt.format(new Date(run.createdAt))}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRunId(run.id);
                              setTab('detail');
                            }}
                            className="text-link cursor-pointer text-xs"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8eff5] pb-4">
            <div>
              <h2>Detail Eksekusi AI</h2>
              <p className="mt-0.5 text-xs text-[#3b4a58]">
                Ringkasan analisis dan jejak pemanggilan tool Agentic AI.
              </p>
            </div>
            {runs.length > 1 && (
              <select
                aria-label="Pilih eksekusi AI"
                value={selectedRun?.id ?? ''}
                onChange={(event) => setSelectedRunId(event.target.value)}
                className="!min-h-[40px] !rounded-xl !py-1.5 text-xs font-semibold"
              >
                {runs.map((run) => (
                  <option key={run.id} value={run.id}>
                    {run.contractNumber} ·{' '}
                    {timeFmt.format(new Date(run.createdAt))}
                  </option>
                ))}
              </select>
            )}
          </div>

          {!selectedRun ? (
            <p className="hint">Belum ada eksekusi AI untuk diperiksa.</p>
          ) : (
            <div className="mt-4 grid gap-4">
              <dl className="grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-xl border border-[#dce5f0] bg-[#fafcfb] px-4 py-3.5">
                  <dt className="text-xs font-medium text-[#3b4a58]">
                    Kontrak &amp; Lahan
                  </dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-[#101719]">
                    <Link
                      className="text-link !inline-flex"
                      href={`${root}/contracts/${selectedRun.contractId}`}
                    >
                      {selectedRun.contractNumber}
                    </Link>
                    <span className="font-normal text-[#3b4a58]">
                      · {selectedRun.farmName} ({selectedRun.crop})
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl border border-[#dce5f0] bg-[#fafcfb] px-4 py-3.5">
                  <dt className="text-xs font-medium text-[#3b4a58]">
                    Model &amp; Pemicu
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#101719]">
                    {selectedRun.modelName} ·{' '}
                    {triggerLabels[selectedRun.triggerType] ??
                      selectedRun.triggerType}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-[#cce9d4] bg-[#f4fbf6] p-4">
                <strong className="block text-xs font-bold text-[#08752a]">
                  Ringkasan Analisis Agen
                </strong>
                {selectedRun.resultSummary ? (
                  <div className="mt-1.5 space-y-1">
                    <p className="text-sm font-semibold text-[#101719]">
                      {
                        parseInsightSummary(
                          selectedRun.resultSummary,
                          selectedRun.status,
                        ).title
                      }
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#3b4a58]">
                      {
                        parseInsightSummary(
                          selectedRun.resultSummary,
                          selectedRun.status,
                        ).body
                      }
                    </p>
                  </div>
                ) : (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#3b4a58]">
                    Belum ada ringkasan teks untuk eksekusi ini.
                  </p>
                )}
                {selectedRun.errorMessage && (
                  <p className="mt-2 rounded-lg bg-[#fee2e2] px-3 py-2 text-xs font-semibold text-[#9e351c]">
                    Kendala: {selectedRun.errorMessage}
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#3b4a58]">
                  Jejak Pemanggilan Tool ({toolCalls.length})
                </h3>
                {loadingTools ? (
                  <p className="mt-2 text-xs text-[#3b4a58]">
                    Memuat jejak tool calling…
                  </p>
                ) : !toolCalls.length ? (
                  <p className="mt-2 text-xs text-[#3b4a58]">
                    Belum ada catatan tool calling pada eksekusi ini.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {toolCalls.map((tc) => (
                      <li
                        key={tc.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2.5 text-xs"
                      >
                        <code className="font-semibold text-[#08752a]">
                          {tc.toolName}
                        </code>
                        <div className="flex items-center gap-2">
                          {tc.durationMs !== null && (
                            <span className="text-[#3b4a58] tabular-nums">
                              {tc.durationMs} ms
                            </span>
                          )}
                          <span
                            className={
                              'company-status ' +
                              (tc.status === 'SUCCESS'
                                ? 'company-status-green'
                                : tc.status === 'FAILED'
                                  ? 'company-status-red'
                                  : 'company-status-amber')
                            }
                          >
                            {tc.status}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}
