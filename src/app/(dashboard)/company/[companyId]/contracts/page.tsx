import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  Search,
} from 'lucide-react';
import { z } from 'zod';
import { contractStatus } from '@/db/schema/contracts';
import { companyContractCounts } from '@/features/company/data';
import { statusNames } from '@/features/contracts/model';
import { requireCompany } from '@/server/auth/route-access';
import { cachedRead } from '@/server/read-cache';
import { records } from '@/server/repositories/contracts';

const PAGE_SIZE = 10;

const statusPillTone: Record<string, string> = {
  ACTIVE: 'green',
  ACCEPTED: 'green',
  COMPLETED: 'blue',
  PENDING_ACCEPTANCE: 'amber',
  SUSPENDED: 'amber',
  DRAFT: 'neutral',
  REJECTED: 'red',
  CANCELLED: 'red',
};

const shortStatusLabel: Record<string, string> = {
  ACTIVE: 'Aktif',
  ACCEPTED: 'Disetujui',
  COMPLETED: 'Selesai',
  PENDING_ACCEPTANCE: 'Menunggu',
  SUSPENDED: 'Ditangguhkan',
  DRAFT: 'Draf',
  REJECTED: 'Ditolak',
  CANCELLED: 'Dibatalkan',
};

export default async function ContractsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const query = await searchParams;

  const status = z.enum(contractStatus.enumValues).safeParse(query.status).data;
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 120) : '';
  const page =
    z.coerce.number().int().min(1).max(100000).safeParse(query.page).data ?? 1;

  const [allMatched, counts] = await Promise.all([
    cachedRead(
      `company:contracts:${companyId}:${status ?? 'all'}:${q}`,
      () => records({ role: 'admin', companyId, userId }, { q, status }),
    ),
    companyContractCounts(companyId),
  ]);

  const totalPages = Math.max(1, Math.ceil(allMatched.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageRows = allMatched.slice(startIdx, startIdx + PAGE_SIZE);

  const root = '/company/' + companyId + '/contracts';
  function buildHref(next: { q?: string; status?: string; page?: number }) {
    const sp = new URLSearchParams();
    const nextQ = next.q !== undefined ? next.q : q;
    const nextStatus = next.status !== undefined ? next.status : status ?? '';
    const nextPage = next.page ?? 1;
    if (nextQ) sp.set('q', nextQ);
    if (nextStatus) sp.set('status', nextStatus);
    if (nextPage > 1) sp.set('page', String(nextPage));
    const qs = sp.toString();
    return qs ? `${root}?${qs}` : root;
  }

  const tabs = [
    { key: '', label: 'Semua', count: counts.total },
    { key: 'ACTIVE', label: 'Aktif', count: counts.active },
    {
      key: 'PENDING_ACCEPTANCE',
      label: 'Menunggu',
      count: counts.byStatus.PENDING_ACCEPTANCE ?? 0,
    },
    { key: 'COMPLETED', label: 'Selesai', count: counts.completed },
    ...(counts.draft > 0
      ? [{ key: 'DRAFT', label: 'Draf', count: counts.draft }]
      : []),
  ];

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, i) => {
      const base = Math.max(1, Math.min(safePage - 2, totalPages - 4));
      return base + i;
    },
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Kontrak Kemitraan</h1>
          <p>Kelola seluruh kontrak kemitraan dengan petani mitra.</p>
        </div>
      </div>

      <section className="panel">
        {/* Search & CTA bar matching Screen #2 */}
        <div className="flex flex-wrap items-center gap-3">
          <form action={root} className="company-search-bar">
            <Search size={18} aria-hidden="true" />
            {status && <input type="hidden" name="status" value={status} />}
            <input
              type="search"
              name="q"
              defaultValue={q}
              aria-label="Cari nomor kontrak, nama petani, atau komoditas"
              placeholder="Cari nomor kontrak, nama petani..."
            />
            {q && (
              <Link
                href={buildHref({ q: '', page: 1 })}
                className="text-xs font-semibold text-[#3b4a58] hover:text-[#101719]"
              >
                Reset
              </Link>
            )}
          </form>

          <Link className="primary shrink-0" href={root + '/new'}>
            <Plus size={18} aria-hidden="true" />
            Buat Kontrak
          </Link>
        </div>

        {/* Filter pill tabs matching Screen #2 */}
        <div
          className="company-pill-tabs mt-4"
          role="navigation"
          aria-label="Filter status kontrak"
        >
          {tabs.map((tab) => {
            const active = (status ?? '') === tab.key;
            return (
              <Link
                key={tab.label}
                href={buildHref({ status: tab.key, page: 1 })}
                className="company-pill-tab"
                data-active={active ? 'true' : undefined}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums">({tab.count})</span>
              </Link>
            );
          })}
        </div>

        {/* Contracts Table matching Screen #2 */}
        {!pageRows.length ? (
          <div className="empty">
            <FileText
              size={30}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-semibold text-[#101719]">
              Belum ada kontrak yang cocok dengan filter ini.
            </p>
            <small>
              {q || status
                ? 'Ubah kata kunci pencarian atau pilih tab Semua untuk melihat seluruh kontrak.'
                : 'Buat kontrak kemitraan pertama bersama petani mitra Anda.'}
            </small>
            {!q && !status && (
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
                {pageRows.map((row, idx) => {
                  const tone = statusPillTone[row.status] ?? 'neutral';
                  const label =
                    shortStatusLabel[row.status] ?? statusNames[row.status];
                  return (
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
                      <td className="tabular-nums">
                        {Number(row.area).toLocaleString('id-ID', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        Ha
                      </td>
                      <td>
                        <span
                          className={`company-status company-status-${tone}`}
                        >
                          {label}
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
                  );
                })}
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
              <Link
                href={buildHref({ page: safePage - 1 })}
                aria-label="Halaman sebelumnya"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5f0] bg-white text-[#3b4a58] hover:bg-[#edf9f0]"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5f0] bg-[#f8fafc] text-[#9aa8b6]"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </span>
            )}

            {pageNumbers.map((num) => (
              <Link
                key={num}
                href={buildHref({ page: num })}
                aria-current={num === safePage ? 'page' : undefined}
                className={
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold tabular-nums hover:no-underline ' +
                  (num === safePage
                    ? 'bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                    : 'text-[#3b4a58] hover:bg-[#edf9f0]')
                }
              >
                {num}
              </Link>
            ))}

            {safePage < totalPages ? (
              <Link
                href={buildHref({ page: safePage + 1 })}
                aria-label="Halaman berikutnya"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5f0] bg-white text-[#3b4a58] hover:bg-[#edf9f0]"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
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
    </>
  );
}
