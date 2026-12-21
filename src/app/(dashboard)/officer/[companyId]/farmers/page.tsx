import Link from 'next/link';
import { Eye, Search, Users } from 'lucide-react';
import { statusNames } from '@/features/contracts/model';
import { officerContext, officerContractsList } from '@/features/officer/data';

export default async function OfficerFarmersPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ q?: string; crop?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const contracts = await officerContractsList(scope);

  const sp = await searchParams;
  const query = (sp.q ?? '').trim().toLowerCase();
  const cropFilter = sp.crop ?? 'Semua';

  const crops = Array.from(new Set(contracts.map((c) => c.crop))).sort();
  const filtered = contracts.filter((c) => {
    const matchCrop = cropFilter === 'Semua' || c.crop === cropFilter;
    const matchQ =
      !query ||
      c.farmer.toLowerCase().includes(query) ||
      c.farm.toLowerCase().includes(query) ||
      c.crop.toLowerCase().includes(query) ||
      c.address.toLowerCase().includes(query);
    return matchCrop && matchQ;
  });

  const root = `/officer/${companyId}`;

  return (
    <>
      <div className="title">
        <div>
          <h1>Petani Binaan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola daftar petani binaan dan kontrak lahan di wilayah kerja Anda.
          </p>
        </div>
      </div>

      {/* Toolbar outside table matching Image 2 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form
          action={`${root}/farmers`}
          method="get"
          className="officer-search-bar"
        >
          <Search size={17} aria-hidden="true" />
          <label htmlFor="officer-farmers-search" className="sr-only">
            Cari nama petani, desa, atau komoditas
          </label>
          <input
            id="officer-farmers-search"
            name="q"
            type="search"
            defaultValue={sp.q ?? ''}
            placeholder="Cari nama petani, desa, atau komoditas..."
          />
          {cropFilter !== 'Semua' && (
            <input type="hidden" name="crop" value={cropFilter} />
          )}
        </form>

        {crops.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {['Semua', ...crops].map((crop) => {
              const isCurrent = cropFilter === crop;
              const qs = new URLSearchParams();
              if (crop !== 'Semua') qs.set('crop', crop);
              if (sp.q) qs.set('q', sp.q);
              const href = qs.toString()
                ? `${root}/farmers?${qs.toString()}`
                : `${root}/farmers`;
              return (
                <Link
                  key={crop}
                  href={href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={
                    'inline-flex min-h-[40px] items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold hover:no-underline ' +
                    (isCurrent
                      ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                      : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                  }
                >
                  {crop}
                </Link>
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
                {filtered.map((c, idx) => {
                  const initials =
                    c.farmer
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? '')
                      .join('') || 'PT';
                  return (
                    <tr key={c.id}>
                      <td className="text-[#3b4a58] tabular-nums">{idx + 1}</td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#def8e2] text-xs font-bold text-[#08752a]">
                            {initials}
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
                      <td className="tabular-nums">
                        {Number(c.area).toLocaleString('id-ID')} Ha
                      </td>
                      <td>
                        <span className={'tag ' + c.status}>
                          {statusNames[c.status]}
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
