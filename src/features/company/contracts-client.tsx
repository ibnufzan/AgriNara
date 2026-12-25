'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  Search,
} from 'lucide-react';

const PAGE_SIZE = 10;

export type SerializedCompanyContract = {
  id: string;
  number: string;
  farmer: string;
  farm: string;
  crop: string;
  areaLabel: string;
  status: string;
  statusTone: string;
  statusLabel: string;
};

export function CompanyContractsClient({
  contracts,
  initialStatus,
  initialQuery,
  initialPage,
  root,
}: {
  contracts: SerializedCompanyContract[];
  initialStatus: string;
  initialQuery: string;
  initialPage: number;
  root: string;
}) {
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(initialPage);

  const byStatus: Record<string, number> = {};
  for (const row of contracts) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
  }

  const normalizedQuery = query.trim().toLowerCase();
  const matched = contracts.filter((row) => {
    if (statusFilter && row.status !== statusFilter) return false;
    if (!normalizedQuery) return true;
    return (
      row.number.toLowerCase().includes(normalizedQuery) ||
      row.farmer.toLowerCase().includes(normalizedQuery) ||
      row.farm.toLowerCase().includes(normalizedQuery) ||
      row.crop.toLowerCase().includes(normalizedQuery)
    );
  });

  const totalPages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageRows = matched.slice(startIdx, startIdx + PAGE_SIZE);

  const draftCount = byStatus.DRAFT ?? 0;
  const tabs = [
    { key: '', label: 'Semua', count: contracts.length },
    { key: 'ACTIVE', label: 'Aktif', count: byStatus.ACTIVE ?? 0 },
    {
      key: 'PENDING_ACCEPTANCE',
      label: 'Menunggu',
      count: byStatus.PENDING_ACCEPTANCE ?? 0,
    },
    { key: 'COMPLETED', label: 'Selesai', count: byStatus.COMPLETED ?? 0 },
    ...(draftCount > 0 ? [{ key: 'DRAFT', label: 'Draf', count: draftCount }] : []),
  ];

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, i) => {
      const base = Math.max(1, Math.min(safePage - 2, totalPages - 4));
      return base + i;
    },
  );

  return (
    <section className="panel">
      {/* Search & CTA bar matching Screen #2 */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="company-search-bar">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            aria-label="Cari nomor kontrak, nama petani, atau komoditas"
            placeholder="Cari nomor kontrak, nama petani..."
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setPage(1);
              }}
              className="cursor-pointer border-0 bg-transparent text-xs font-semibold text-[#3b4a58] hover:text-[#101719]"
            >
              Reset
            </button>
          )}
        </div>

        <Link className="primary shrink-0" href={root + '/new'}>
          <Plus size={18} aria-hidden="true" />
          Buat Kontrak
        </Link>
      </div>

      {/* Filter pill tabs matching Screen #2 */}
      <div
        className="company-pill-tabs mt-4"
        role="tablist"
        aria-label="Filter status kontrak"
      >
        {tabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className="company-pill-tab cursor-pointer"
              data-active={active ? 'true' : undefined}
            >
              <span>{tab.label}</span>
              <span className="tabular-nums">({tab.count})</span>
            </button>
          );
        })}
      </div>

      {/* Contracts Table matching Screen #2 */}
      {!pageRows.length ? (
        <div className="empty">
          <FileText size={30} aria-hidden="true" className="text-[#08a630]" />
          <p className="font-semibold text-[#101719]">
            Belum ada kontrak yang cocok dengan filter ini.
          </p>
          <small>
            {normalizedQuery || statusFilter
              ? 'Ubah kata kunci pencarian atau pilih tab Semua untuk melihat seluruh kontrak.'
              : 'Buat kontrak kemitraan pertama bersama petani mitra Anda.'}
          </small>
          {!normalizedQuery && !statusFilter && (
            <Link className="primary mt-2" href={root + '/new'}>
              <Plus size={17} aria-hidden="true" />
              Buat Kontrak
            </Link>
          )}
        </div>
      ) : (
        <div className="scroll mt-4">
          <table className="!mt-0">
            <thead>
              <tr>
                <th className="w-12">No.</th>
                <th>Kode Kontrak</th>
                <th>Petani</th>
                <th>Komoditas</th>
                <th>Luas Lahan</th>
                <th>Status</th>
                <th className="w-10">
                  <span className="sr-only">Detail</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, idx) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[#f7fbf8]"
                >
                  <td className="tabular-nums text-[#3b4a58]">
                    {startIdx + idx + 1}
                  </td>
                  <td>
                    <Link
                      className="text-link font-semibold"
                      href={root + '/' + row.id}
                    >
                      {row.number}
                    </Link>
                  </td>
                  <td>
                    <strong className="font-semibold text-[#101719]">
                      {row.farmer}
                    </strong>
                    <small>{row.farm}</small>
                  </td>
                  <td>{row.crop}</td>
                  <td className="tabular-nums">{row.areaLabel} Ha</td>
                  <td>
                    <span
                      className={`company-status company-status-${row.statusTone}`}
                    >
                      {row.statusLabel}
                    </span>
                  </td>
                  <td className="text-right">
                    <Link
                      aria-label={'Buka detail kontrak ' + row.number}
                      href={root + '/' + row.id}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#3b4a58] hover:bg-[#edf9f0] hover:text-[#08752a]"
                    >
                      <ChevronRight size={17} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination matching Screen #2 */}
      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman kontrak"
          className="mt-5 flex items-center justify-center gap-1.5"
        >
          {safePage > 1 ? (
            <button
              type="button"
              onClick={() => setPage(safePage - 1)}
              aria-label="Halaman sebelumnya"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#dce5f0] bg-white text-[#3b4a58] hover:bg-[#edf9f0]"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          ) : (
            <span
              aria-disabled="true"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5f0] bg-[#f8fafc] text-[#9aa8b6]"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </span>
          )}

          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              aria-current={num === safePage ? 'page' : undefined}
              className={
                'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 text-sm font-semibold tabular-nums ' +
                (num === safePage
                  ? 'bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'bg-transparent text-[#3b4a58] hover:bg-[#edf9f0]')
              }
            >
              {num}
            </button>
          ))}

          {safePage < totalPages ? (
            <button
              type="button"
              onClick={() => setPage(safePage + 1)}
              aria-label="Halaman berikutnya"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#dce5f0] bg-white text-[#3b4a58] hover:bg-[#edf9f0]"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <span
              aria-disabled="true"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5f0] bg-[#f8fafc] text-[#9aa8b6]"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </span>
          )}
        </nav>
      )}
    </section>
  );
}
