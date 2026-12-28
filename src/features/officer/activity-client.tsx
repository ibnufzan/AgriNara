'use client';

import { useState } from 'react';
import { CalendarDays, History } from 'lucide-react';

export type OfficerActivityFilter = 'ALL' | 'VERIFICATION' | 'APPROVAL';

export type SerializedOfficerActivityItem = {
  id: string;
  type: 'VERIFICATION' | 'APPROVAL';
  title: string;
  contractNumber: string;
  actor: string;
  notes: string;
  createdAtText: string;
  monthKey: string;
  monthLabel: string;
};

export function OfficerActivityClient({
  items,
  initialFilter,
}: {
  items: SerializedOfficerActivityItem[];
  initialFilter: OfficerActivityFilter;
}) {
  const [filter, setFilter] = useState<OfficerActivityFilter>(initialFilter);
  const [monthFilter, setMonthFilter] = useState<string>('ALL');

  const monthMap = new Map<string, string>();
  for (const item of items) {
    if (!monthMap.has(item.monthKey)) {
      monthMap.set(item.monthKey, item.monthLabel);
    }
  }
  const months = Array.from(monthMap.entries()).sort((a, b) =>
    b[0].localeCompare(a[0]),
  );

  const filtered = items.filter((item) => {
    const matchType = filter === 'ALL' || item.type === filter;
    const matchMonth =
      monthFilter === 'ALL' || item.monthKey === monthFilter;
    return matchType && matchMonth;
  });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <label htmlFor="officer-activity-type" className="sr-only">
            Filter jenis aktivitas
          </label>
          <select
            id="officer-activity-type"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as OfficerActivityFilter)
            }
            className="officer-select"
          >
            <option value="ALL">Semua Aktivitas ({items.length})</option>
            <option value="VERIFICATION">
              Verifikasi Laporan (
              {items.filter((i) => i.type === 'VERIFICATION').length})
            </option>
            <option value="APPROVAL">
              Persetujuan Pengadaan (
              {items.filter((i) => i.type === 'APPROVAL').length})
            </option>
          </select>

          <div className="relative inline-flex w-full items-center sm:w-auto">
            <CalendarDays
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 text-[#3b4a58]"
            />
            <label htmlFor="officer-activity-month" className="sr-only">
              Filter bulan aktivitas
            </label>
            <select
              id="officer-activity-month"
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
              className="officer-select pl-9!"
            >
              <option value="ALL">Semua Bulan</option>
              {months.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <span className="rounded-full bg-[#edf3ef] px-3 py-1.5 text-xs font-semibold text-[#3b4a58] tabular-nums">
          {filtered.length} catatan
        </span>
      </div>

      <section className="panel">
        {!filtered.length ? (
          <div className="empty">
            <History size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada riwayat aktivitas tercatat.
            </p>
            <small className="text-[#3b4a58]">
              Seluruh keputusan verifikasi laporan dan persetujuan pengadaan
              akan tampil berurutan di sini.
            </small>
          </div>
        ) : (
          <ol className="relative ml-2.5 space-y-5 border-l-2 border-[#cce9d4] pl-6 py-1">
            {filtered.map((item) => (
              <li key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-[#16a34a] ring-4 ring-[#edf9f0]"
                />
                <small className="block text-xs font-bold text-[#08752a] tabular-nums">
                  {item.createdAtText}
                </small>
                <strong className="mt-0.5 block text-sm font-bold text-[#101719]">
                  {item.title}
                </strong>
                <p className="mt-0.5 text-xs leading-relaxed text-[#3b4a58]">
                  {item.contractNumber} · Oleh {item.actor}
                  {item.notes ? ` · ${item.notes}` : ''}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
