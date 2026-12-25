'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Wallet } from 'lucide-react';
import { OrderStatusBadge } from '@/features/supplier/badges';

export type SettlementFilter = 'ALL' | 'DONE' | 'PROCESSING' | 'PENDING';

export type SerializedSettlementRow = {
  id: string;
  number: string;
  companyName: string;
  updatedLabel: string;
  totalLabel: string;
  status: string;
  bucket: Exclude<SettlementFilter, 'ALL'>;
};

export function SupplierSettlementsClient({
  rows,
  initialFilter = 'ALL',
}: {
  rows: SerializedSettlementRow[];
  initialFilter?: SettlementFilter;
}) {
  const [filter, setFilter] = useState<SettlementFilter>(initialFilter);

  const counts = useMemo(
    () => ({
      ALL: rows.length,
      DONE: rows.filter((r) => r.bucket === 'DONE').length,
      PROCESSING: rows.filter((r) => r.bucket === 'PROCESSING').length,
      PENDING: rows.filter((r) => r.bucket === 'PENDING').length,
    }),
    [rows],
  );

  const filtered = useMemo(
    () => (filter === 'ALL' ? rows : rows.filter((r) => r.bucket === filter)),
    [rows, filter],
  );

  return (
    <>
      <nav
        aria-label="Filter status settlement"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {(
          [
            ['ALL', 'Semua', counts.ALL],
            ['DONE', 'Selesai', counts.DONE],
            ['PROCESSING', 'Diproses', counts.PROCESSING],
            ['PENDING', 'Tertunda', counts.PENDING],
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
            <Wallet size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada catatan settlement virtual.
            </p>
            <small className="text-[#3b4a58]">
              Settlement virtual tercatat otomatis ketika pesanan diproses dan
              selesai setelah petani mengonfirmasi penerimaan barang.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>ID Settlement</th>
                  <th>Periode</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong className="text-[#101719] tabular-nums">
                        {row.number}
                      </strong>
                      <div className="text-xs text-[#3b4a58]">
                        {row.companyName}
                      </div>
                    </td>
                    <td className="text-[#3b4a58]">{row.updatedLabel}</td>
                    <td className="font-bold text-[#101719] tabular-nums">
                      {row.totalLabel}
                    </td>
                    <td>
                      <OrderStatusBadge status={row.status} />
                    </td>
                    <td>
                      <Link
                        href="/supplier/dashboard/orders"
                        className="text-link text-xs"
                      >
                        Detail
                      </Link>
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
