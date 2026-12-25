'use client';

import { useState } from 'react';
import { History } from 'lucide-react';

export type OfficerActivityFilter = 'ALL' | 'VERIFICATION' | 'APPROVAL';

export type SerializedOfficerActivityItem = {
  id: string;
  type: 'VERIFICATION' | 'APPROVAL';
  title: string;
  contractNumber: string;
  actor: string;
  notes: string;
  createdAtText: string;
};

export function OfficerActivityClient({
  items,
  initialFilter,
}: {
  items: SerializedOfficerActivityItem[];
  initialFilter: OfficerActivityFilter;
}) {
  const [filter, setFilter] = useState<OfficerActivityFilter>(initialFilter);

  const filtered =
    filter === 'ALL' ? items : items.filter((item) => item.type === filter);

  const verificationCount = items.filter(
    (i) => i.type === 'VERIFICATION',
  ).length;
  const approvalCount = items.filter((i) => i.type === 'APPROVAL').length;

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            ['ALL', 'Semua Aktivitas', items.length],
            ['VERIFICATION', 'Verifikasi Laporan', verificationCount],
            ['APPROVAL', 'Persetujuan Pengadaan', approvalCount],
          ] as const
        ).map(([key, label, count]) => {
          const isCurrent = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={isCurrent}
              className={
                'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{label}</span>
              <span className="tabular-nums">({count})</span>
            </button>
          );
        })}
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
          <ol className="relative ml-3 space-y-3 border-l-2 border-[#d6ecdc] pl-6">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="relative rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-4 py-3"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-4 h-3 w-3 rounded-full border-2 border-[#28a141] bg-white"
                />
                <small className="block font-semibold text-[#08752a]">
                  {item.createdAtText}
                </small>
                <strong className="mt-0.5 block text-sm text-[#101719]">
                  {item.title}
                </strong>
                <small className="mt-0.5 block text-xs text-[#3b4a58]">
                  {item.contractNumber} · Oleh {item.actor}
                  {item.notes ? ` · ${item.notes}` : ''}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
