'use client';

import { useMemo, useState } from 'react';
import { Check, History } from 'lucide-react';

export type HistoryFilter = 'ALL' | 'TRANSACTION' | 'ORDER' | 'VOUCHER';

export type SerializedHistoryEntry = {
  id: string;
  type: Exclude<HistoryFilter, 'ALL'>;
  dateLabel: string;
  activity: string;
  detail: string;
  amount: string;
  tone: 'green' | 'blue';
};

export function SupplierHistoryClient({
  entries,
  initialFilter = 'ALL',
}: {
  entries: SerializedHistoryEntry[];
  initialFilter?: HistoryFilter;
}) {
  const [filter, setFilter] = useState<HistoryFilter>(initialFilter);

  const counts = useMemo(
    () => ({
      ALL: entries.length,
      TRANSACTION: entries.filter((e) => e.type === 'TRANSACTION').length,
      ORDER: entries.filter((e) => e.type === 'ORDER').length,
      VOUCHER: entries.filter((e) => e.type === 'VOUCHER').length,
    }),
    [entries],
  );

  const filtered = useMemo(
    () => (filter === 'ALL' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter],
  );

  return (
    <>
      <nav
        aria-label="Filter riwayat kios"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {(
          [
            ['ALL', 'Semua', counts.ALL],
            ['TRANSACTION', 'Transaksi', counts.TRANSACTION],
            ['ORDER', 'Pesanan', counts.ORDER],
            ['VOUCHER', 'Voucher', counts.VOUCHER],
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
                'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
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
      </nav>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <History size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada riwayat aktivitas kios.
            </p>
            <small className="text-[#3b4a58]">
              Seluruh pesanan masuk, validasi voucher, dan settlement virtual
              akan tercatat otomatis di tabel ini.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Aktivitas</th>
                  <th>Detail</th>
                  <th className="text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="text-[#3b4a58] tabular-nums">
                      {item.dateLabel}
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className={
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ' +
                            (item.tone === 'green'
                              ? 'bg-[#def8e2] text-[#0a9b26]'
                              : 'bg-[#dfedfc] text-[#007bcf]')
                          }
                        >
                          <Check size={14} aria-hidden="true" />
                        </span>
                        <strong className="text-sm text-[#101719]">
                          {item.activity}
                        </strong>
                      </span>
                    </td>
                    <td className="text-[#3b4a58]">{item.detail}</td>
                    <td className="text-right font-bold text-[#101719] tabular-nums">
                      {item.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
