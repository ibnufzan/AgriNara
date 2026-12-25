'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Eye, Search, Users } from 'lucide-react';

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

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="officer-search-bar">
          <Search size={17} aria-hidden="true" />
          <label htmlFor="officer-farmers-search" className="sr-only">
            Cari nama petani, desa, atau komoditas
          </label>
          <input
            id="officer-farmers-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama petani, desa, atau komoditas..."
          />
        </div>

        {crops.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {['Semua', ...crops].map((crop) => {
              const isCurrent = cropFilter === crop;
              return (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setCropFilter(crop)}
                  aria-pressed={isCurrent}
                  className={
                    'inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold ' +
                    (isCurrent
                      ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                      : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                  }
                >
                  {crop}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <Users size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada petani binaan yang ditugaskan.
            </p>
            <small className="text-[#3b4a58]">
              Daftar petani dan lahan akan muncul di sini setelah admin
              perusahaan menugaskan petani kepada akun Anda.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Petani</th>
                  <th>Komoditas Utama</th>
                  <th>Luas Lahan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => (
                  <tr key={c.id}>
                    <td className="text-[#3b4a58] tabular-nums">{idx + 1}</td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#def8e2] text-xs font-bold text-[#08752a]">
                          {c.initials}
                        </span>
                        <div>
                          <strong className="block text-sm text-[#101719]">
                            {c.farmer}
                          </strong>
                          <small className="text-xs text-[#3b4a58]">
                            {c.farm} · {c.address}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td className="text-[#101719]">{c.crop}</td>
                    <td className="tabular-nums">{c.areaLabel} Ha</td>
                    <td>
                      <span className={'tag ' + c.status}>
                        {c.statusLabel}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`${root}/contracts/${c.id}`}
                        aria-label={`Lihat detail kontrak ${c.farmer}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5f0] bg-white text-[#3b4a58] hover:border-[#bfe8c7] hover:bg-[#edf9f0] hover:text-[#08752a]"
                      >
                        <Eye size={16} aria-hidden="true" />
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
