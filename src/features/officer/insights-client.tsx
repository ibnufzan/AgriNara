'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Compass,
  Info,
  Leaf,
  Play,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { parseInsightSummary } from '@/features/company/ai-summary';
import type { OfficerAgentInsight } from '@/features/officer/data';

const statusLabels: Record<string, string> = {
  QUEUED: 'Antrean',
  ANALYZING: 'Dianalisis',
  PLANNING: 'Menyusun Rekomendasi',
  WAITING_VERIFICATION: 'Menunggu Verifikasi',
  WAITING_APPROVAL: 'Menunggu Persetujuan',
  REVISION_REQUIRED: 'Perlu Revisi',
  APPROVED: 'Disetujui',
  EXECUTING: 'Diproses',
  WAITING_SUPPLIER: 'Menunggu Kios',
  COMPLETED: 'Selesai',
  REJECTED: 'Ditolak',
  FAILED: 'Gagal',
  CANCELLED: 'Dibatalkan',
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

type ContractOption = {
  id: string;
  number: string;
  farm: string;
  crop: string;
};

const timeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export function OfficerInsightsClient({
  companyId,
  insights,
  contracts,
}: {
  companyId: string;
  insights: OfficerAgentInsight[];
  contracts: ContractOption[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<
    'Semua' | 'Peringatan' | 'Rekomendasi' | 'Informasi'
  >('Semua');
  const [selected, setSelected] = useState<OfficerAgentInsight | null>(null);
  const [selectedContractId, setSelectedContractId] = useState(
    contracts[0]?.id ?? '',
  );
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  async function triggerRun() {
    if (busy || !selectedContractId) return;
    setBusy(true);
    setActionError('');
    setActionNotice('');
    try {
      const query = new URLSearchParams({ role: 'officer', companyId });
      const response = await fetch(`/api/v1/agent/runs?${query.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId: selectedContractId }),
      });
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setActionError(
          result.error?.message ?? 'Analisis AI belum dapat dijalankan.',
        );
      } else {
        setActionNotice('Analisis Agen AI berhasil dijalankan.');
        router.refresh();
      }
    } catch {
      setActionError('Koneksi gagal saat menjalankan analisis AI.');
    } finally {
      setBusy(false);
    }
  }

  async function runLifecycleAction(runId: string, action: 'retry' | 'cancel') {
    if (busy) return;
    setBusy(true);
    setActionError('');
    setActionNotice('');
    try {
      const query = new URLSearchParams({ role: 'officer', companyId });
      const response = await fetch(
        `/api/v1/agent/runs/${runId}/${action}?${query.toString()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setActionError(
          result.error?.message ?? 'Aksi agen AI gagal diproses.',
        );
      } else {
        setActionNotice(
          action === 'retry'
            ? 'Analisis agen AI dijalankan ulang.'
            : 'Proses agen AI dibatalkan.',
        );
        setSelected(null);
        router.refresh();
      }
    } catch {
      setActionError('Koneksi gagal saat menghubungi layanan agen AI.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelected(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const filtered = insights.filter(
    (item) => filter === 'Semua' || item.category === filter,
  );
  const root = `/officer/${companyId}`;

  const filters = ['Semua', 'Peringatan', 'Rekomendasi', 'Informasi'] as const;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className="officer-seg"
          role="tablist"
          aria-label="Filter kategori insight AI"
        >
          {filters.map((cat) => {
            const count =
              cat === 'Semua'
                ? insights.length
                : insights.filter((i) => i.category === cat).length;
            const isCurrent = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => setFilter(cat)}
                className="officer-seg-btn gap-1.5"
              >
                {cat === 'Peringatan' && (
                  <AlertTriangle
                    size={14}
                    aria-hidden="true"
                    className={isCurrent ? 'text-white' : 'text-[#d92d20]'}
                  />
                )}
                <span>{cat}</span>
                <span className="tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {contracts.length > 0 && (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <label htmlFor="officer-ai-contract" className="sr-only">
              Pilih kontrak untuk analisis AI
            </label>
            <select
              id="officer-ai-contract"
              value={selectedContractId}
              disabled={busy}
              onChange={(event) => setSelectedContractId(event.target.value)}
              className="officer-select w-full sm:w-auto sm:max-w-[260px]"
            >
              {contracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.number} · {c.farm} ({c.crop})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy || !selectedContractId}
              onClick={triggerRun}
              className="primary min-h-[42px] w-full cursor-pointer text-xs disabled:cursor-not-allowed sm:w-auto"
            >
              <Play size={15} aria-hidden="true" />
              {busy ? 'Memproses...' : 'Jalankan Analisis AI'}
            </button>
          </div>
        )}
      </div>

      {actionError && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-[#f6d5c5] bg-[#fff5f2] px-3.5 py-2.5 text-sm font-medium text-[#9e351c]"
        >
          {actionError}
        </p>
      )}
      {actionNotice && (
        <p
          role="status"
          className="mb-3 rounded-xl border border-[#bfe8c7] bg-[#edf9f0] px-3.5 py-2.5 text-sm font-medium text-[#08752a]"
        >
          {actionNotice}
        </p>
      )}

      {!filtered.length ? (
        <section className="panel">
          <div className="empty">
            <Compass size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada insight dari Agen AI AgriNara.
            </p>
            <small className="text-[#3b4a58]">
              Analisis risiko cuaca, rekomendasi pemupukan, dan jejak tool
              calling agen AI akan tampil otomatis di sini saat eksekusi agen
              tercatat di database.
            </small>
          </div>
        </section>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filtered.map((item) => {
            const isWarn = item.category === 'Peringatan';
            const isInfo = item.category === 'Informasi';
            const parsed = parseInsightSummary(item.summary, item.status);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className={
                  'panel officer-item-link mb-0! flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 p-4! text-left transition sm:flex-nowrap sm:gap-4 ' +
                  (isWarn
                    ? 'border-[#f6d5c5]! hover:border-[#ebaa8b]!'
                    : isInfo
                      ? 'border-[#cce0f6]! hover:border-[#9ec3ef]!'
                      : 'border-[#cce9d4]! hover:border-[#9ad4aa]!')
                }
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span
                    className={
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ' +
                      (isWarn
                        ? 'bg-[#fee2e2] text-[#d92d20]'
                        : isInfo
                          ? 'bg-[#dfedfc] text-[#0061a8]'
                          : 'bg-[#def8e2] text-[#0a9b26]')
                    }
                  >
                    {isWarn ? (
                      <AlertTriangle size={20} aria-hidden="true" />
                    ) : isInfo ? (
                      <Info size={20} aria-hidden="true" />
                    ) : (
                      <Leaf size={20} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-sm font-bold text-[#101719]">
                      {parsed.title}
                    </strong>
                    <p className="mt-0.5 line-clamp-2 text-sm text-[#3b4a58]">
                      {parsed.body}
                    </p>
                    <small className="mt-1.5 block text-xs font-semibold text-[#08752a]">
                      {item.farmName} ({item.crop}) · {item.farmerName} ·{' '}
                      {item.toolCalls.length} tool ·{' '}
                      {timeFmt.format(new Date(item.createdAt))} WIB
                    </small>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className={
                      'inline-flex rounded-full px-3 py-1 text-xs font-semibold ' +
                      (isWarn
                        ? 'bg-[#fee2e2] text-[#9e351c]'
                        : isInfo
                          ? 'bg-[#dfedfc] text-[#0061a8]'
                          : 'bg-[#def8e2] text-[#08752a]')
                    }
                  >
                    {item.category}
                  </span>
                  <ChevronRight
                    size={18}
                    aria-hidden="true"
                    className="text-[#3b4a58]"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selected && (() => {
        const selectedParsed = parseInsightSummary(
          selected.summary,
          selected.status,
        );
        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Detail Analisis Agen AI"
            className="max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-[18px] border border-[#dce5f0] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#dce5f0] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#101719]">
                  Detail Analisis AI · {selected.farmName}
                </h2>
                <small className="mt-0.5 block text-xs text-[#3b4a58]">
                  {triggerLabels[selected.triggerType] ?? selected.triggerType}{' '}
                  · {selected.modelName} ·{' '}
                  {timeFmt.format(new Date(selected.createdAt))} WIB
                </small>
              </div>
              <button
                type="button"
                aria-label="Tutup detail insight"
                onClick={() => setSelected(null)}
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[10px] border border-[#dce5f0] bg-white text-[#101719]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={
                    'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                    (selected.category === 'Peringatan'
                      ? 'bg-[#fee2e2] text-[#9e351c]'
                      : selected.category === 'Informasi'
                        ? 'bg-[#dfedfc] text-[#0061a8]'
                        : 'bg-[#def8e2] text-[#08752a]')
                  }
                >
                  {selected.category}
                </span>
                <span className="inline-flex rounded-full bg-[#dfedfc] px-2.5 py-0.5 text-xs font-semibold text-[#0061a8]">
                  {statusLabels[selected.status] ?? selected.status}
                </span>
              </div>

              <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-3.5 text-[#101719]">
                <small className="mb-1 block text-[11px] font-bold uppercase text-[#3b4a58]">
                  Ringkasan &amp; Alasan Agen AI
                </small>
                <strong className="mb-1 block text-sm font-bold text-[#101719]">
                  {selectedParsed.title}
                </strong>
                <p className="whitespace-pre-wrap leading-relaxed text-[#3b4a58]">
                  {selectedParsed.body}
                </p>
              </div>

              <div className="rounded-xl border border-[#dce5f0] bg-white p-3.5 text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-[#3b4a58]">Kontrak</span>
                  <strong className="text-[#101719]">
                    {selected.contractNumber}
                  </strong>
                </div>
                <div className="flex justify-between border-t border-[#dce5f0] py-1">
                  <span className="text-[#3b4a58]">Petani &amp; Komoditas</span>
                  <strong className="text-[#101719]">
                    {selected.farmerName} ({selected.crop})
                  </strong>
                </div>
              </div>

              <div>
                <strong className="mb-2 block text-xs text-[#3b4a58]">
                  Jejak Tool Calling ({selected.toolCalls.length} langkah)
                </strong>
                {!selected.toolCalls.length ? (
                  <p className="text-xs text-[#3b4a58]">
                    Belum ada log pemanggilan tool pada eksekusi ini.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {selected.toolCalls.map((tc) => (
                      <li
                        key={tc.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-xs"
                      >
                        <code className="font-semibold text-[#08752a]">
                          {tc.toolName}
                        </code>
                        <span className="flex items-center gap-2">
                          {tc.durationMs !== null && (
                            <span className="text-[#3b4a58] tabular-nums">
                              {tc.durationMs} ms
                            </span>
                          )}
                          <span
                            className={
                              'rounded-full px-2 py-0.5 text-[10px] font-semibold ' +
                              (tc.status === 'SUCCESS'
                                ? 'bg-[#def8e2] text-[#08752a]'
                                : tc.status === 'FAILED'
                                  ? 'bg-[#fee2e2] text-[#9e351c]'
                                  : 'bg-[#fff1d4] text-[#8a5300]')
                            }
                          >
                            {tc.status}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {(selected.status === 'FAILED' ||
                  selected.status === 'REVISION_REQUIRED') && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runLifecycleAction(selected.id, 'retry')}
                    className="secondary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    {busy ? 'Memproses...' : 'Jalankan ulang'}
                  </button>
                )}
                {[
                  'QUEUED',
                  'ANALYZING',
                  'PLANNING',
                  'WAITING_VERIFICATION',
                  'WAITING_APPROVAL',
                  'REVISION_REQUIRED',
                  'APPROVED',
                  'WAITING_SUPPLIER',
                ].includes(selected.status) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runLifecycleAction(selected.id, 'cancel')}
                    className="min-h-[44px] cursor-pointer rounded-[10px] border border-[#e3b8ad] bg-white px-4 py-2 text-sm font-semibold text-[#9e351c] hover:bg-[#fee2e2] disabled:cursor-not-allowed"
                  >
                    <XCircle
                      size={16}
                      aria-hidden="true"
                      className="mr-1.5 inline"
                    />
                    {busy ? 'Memproses...' : 'Batalkan'}
                  </button>
                )}
                <Link
                  href={
                    selected.status === 'WAITING_APPROVAL'
                      ? `${root}/approvals`
                      : `${root}/verifications`
                  }
                  onClick={() => setSelected(null)}
                  className="primary min-h-[44px] flex-1 hover:no-underline"
                >
                  {selected.status === 'WAITING_APPROVAL'
                    ? 'Tinjau di Persetujuan Pengadaan'
                    : 'Buka Verifikasi Laporan'}
                </Link>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </>
  );
}
