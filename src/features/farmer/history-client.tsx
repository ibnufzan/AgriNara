'use client';

import { useState } from 'react';
import {
  ClipboardList,
  FileText,
  History,
  Ticket,
  Wallet,
} from 'lucide-react';
import {
  ReportStatusBadge,
  TradeStatusBadge,
} from '@/features/officer/badges';

export type FarmerHistoryFilter =
  | 'ALL'
  | 'CONTRACT'
  | 'MODAL'
  | 'VOUCHER'
  | 'REPORT';

export type SerializedFarmerHistoryEntry = {
  id: string;
  type: Exclude<FarmerHistoryFilter, 'ALL'>;
  title: string;
  detail: string;
  badgeStatus?: string;
  dateText: string;
};

const ICON_BY_TYPE = {
  CONTRACT: FileText,
  MODAL: Wallet,
  VOUCHER: Ticket,
  REPORT: ClipboardList,
} as const;

export function FarmerHistoryClient({
  entries,
  initialFilter,
}: {
  entries: SerializedFarmerHistoryEntry[];
  initialFilter: FarmerHistoryFilter;
}) {
  const [filter, setFilter] = useState<FarmerHistoryFilter>(initialFilter);

  const filtered =
    filter === 'ALL' ? entries : entries.filter((e) => e.type === filter);

  return (
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce5f0] pb-4">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter riwayat aktivitas"
        >
          {(
            [
              ['ALL', 'Semua'],
              ['CONTRACT', 'Kontrak'],
              ['MODAL', 'Modal'],
              ['VOUCHER', 'Voucher'],
              ['REPORT', 'Laporan'],
            ] as const
          ).map(([value, label]) => {
            const isSelected = filter === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setFilter(value)}
                className={
                  'inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-4 py-1.5 text-xs font-semibold ' +
                  (isSelected
                    ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                    : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                }
              >
                {label}
              </button>
            );
          })}
        </div>
        <small className="text-[#3b4a58] tabular-nums">
          {filtered.length} aktivitas
        </small>
      </div>

      {!filtered.length ? (
        <div className="empty">
          <History size={28} aria-hidden="true" className="text-[#08a630]" />
          <p className="font-medium text-[#101719]">
            Belum ada aktivitas untuk filter ini.
          </p>
          <small className="text-[#3b4a58]">
            Seluruh perubahan kontrak, modal, voucher, dan laporan budidaya akan
            tercatat otomatis di sini.
          </small>
        </div>
      ) : (
        <ol className="relative ml-3 mt-5 space-y-3 border-l-2 border-[#d6ecdc] pl-6">
          {filtered.map((item) => {
            const Icon = ICON_BY_TYPE[item.type];
            return (
              <li
                key={item.id}
                className="relative flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-4 py-3"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-4 h-3 w-3 rounded-full border-2 border-[#28a141] bg-white"
                />
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <small className="font-semibold text-[#08752a]">
                        {item.dateText}
                      </small>
                      <strong className="text-sm text-[#101719]">
                        {item.title}
                      </strong>
                    </div>
                    <small className="mt-0.5 block text-[#3b4a58]">
                      {item.detail}
                    </small>
                  </div>
                </div>
                <div className="shrink-0">
                  {item.type === 'REPORT' && item.badgeStatus && (
                    <ReportStatusBadge status={item.badgeStatus} />
                  )}
                  {item.type === 'VOUCHER' && item.badgeStatus && (
                    <TradeStatusBadge status={item.badgeStatus} />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
