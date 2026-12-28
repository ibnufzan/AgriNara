'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Leaf,
  Search,
  Users,
} from 'lucide-react';

export type SerializedOfficerFarmer = {
  id: string;
  farmer: string;
  initials: string;
  farm: string;
  address: string;
  crop: string;
  areaLabel: string;
  status: string;
  statusLabel: string;
};

const PAGE_SIZE = 8;

export function OfficerFarmersClient({
  items,
  crops,
  initialQuery,
  initialCrop,
  root,
}: {
  items: SerializedOfficerFarmer[];
  crops: string[];
  initialQuery: string;
  initialCrop: string;
  root: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [cropFilter, setCropFilter] = useState(initialCrop);
  const [page, setPage] = useState(1);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = items.filter((c) => {
    const matchCrop = cropFilter === 'Semua' || c.crop === cropFilter;
    const matchQ =
      !normalizedQuery ||
      c.farmer.toLowerCase().includes(normalizedQuery) ||
      c.farm.toLowerCase().includes(normalizedQuery) ||
      c.crop.toLowerCase().includes(normalizedQuery) ||
      c.address.toLowerCase().includes(normalizedQuery);
    return matchCrop && matchQ;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="officer-search-bar w-full sm:w-auto sm:max-w-[420px]">
          <Search size={17} aria-hidden="true" />
          <label htmlFor="officer-farmers-search" className="sr-only">
            Cari nama petani, desa, atau komoditas
          </label>
          <input
            id="officer-farmers-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Cari nama petani, desa, atau komoditas..."
          />
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <label className="sr-only" htmlFor="officer-farmers-crop">
            Filter komoditas
          </label>
          <select
            id="officer-farmers-crop"
            value={cropFilter}
            onChange={(event) => {
              setCropFilter(event.target.value);
              setPage(1);
            }}
            className="officer-select"
          >
            <option value="Semua">Semua Komoditas</option>
            {crops.map((crop) => (
              <option key={crop} value={crop}>
                {crop}
              </option>
            ))}
          </select>
          <span className="rounded-full bg-[#edf3ef] px-3 py-1.5 text-xs font-semibold text-[#3b4a58] tabular-nums">
            {filtered.length} petani
          </span>
        </div>
      </div>

      <section className="panel p-4!">
        {!filtered.length ? (
          <div className="empty">
            <Users size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada petani binaan yang sesuai filter.
            </p>
            <small className="text-[#3b4a58]">
              Daftar petani dan lahan akan muncul di sini setelah admin
              perusahaan menugaskan petani kepada akun Anda.
            </small>
          </div>
        ) : (
          <>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th className="w-[54px]">No</th>
                    <th>Nama Petani</th>
                    <th>Komoditas Utama</th>
                    <th>Luas Lahan</th>
                    <th>Status</th>
                    <th className="w-[72px] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((c, idx) => (
                    <tr key={c.id}>
                      <td className="text-[#3b4a58] tabular-nums">
                        {startIdx + idx + 1}
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#def8e2] text-xs font-bold text-[#08752a]">
                            {c.initials}
                          </span>
                          <div className="min-w-0">
                            <strong className="block truncate text-sm text-[#101719]">
                              {c.farmer}
                            </strong>
                            <small className="block truncate text-xs text-[#3b4a58]">
                              {c.farm} · {c.address}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#101719]">
                          <Leaf
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-[#0a9b26]"
                          />
                          <span>{c.crop}</span>
                        </span>
                      </td>
                      <td className="font-medium text-[#101719] tabular-nums">
                        {c.areaLabel} Ha
                      </td>
                      <td>
                        <span className={'tag ' + c.status}>
                          {c.statusLabel}
                        </span>
                      </td>
                      <td className="text-center">
                        <Link
                          href={`${root}/contracts/${c.id}`}
                          aria-label={`Lihat detail kontrak ${c.farmer}`}
                          className="officer-icon-btn"
                        >
                          <Eye size={16} aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman petani binaan"
                className="officer-pagination"
              >
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Halaman sebelumnya"
                  className="officer-page-btn"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      aria-current={safePage === num ? 'page' : undefined}
                      className={
                        'officer-page-btn tabular-nums ' +
                        (safePage === num ? 'is-active' : '')
                      }
                    >
                      {num}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Halaman berikutnya"
                  className="officer-page-btn"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
