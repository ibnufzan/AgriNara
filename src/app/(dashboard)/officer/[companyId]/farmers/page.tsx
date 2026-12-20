import Link from 'next/link';
import { z } from 'zod';
import { contractStatus } from '@/db/schema/contracts';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import { officerContext } from '@/features/officer/data';
import { records } from '@/server/repositories/contracts';

export default async function OfficerFarmersPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const query = await searchParams;
  const status = z.enum(contractStatus.enumValues).safeParse(query.status).data;
  const q = typeof query.q === 'string' ? query.q.slice(0, 120) : '';
  const rows = await records(scope, { q, status });
  const root = '/officer/' + companyId;

  return (
    <>
      <div className="title">
        <div>
          <h1>Petani binaan</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Daftar petani, lahan, dan kontrak kemitraan yang ditugaskan kepada
            Anda.
          </p>
        </div>
      </div>

      <section className="panel">
        <form className="filters">
          <label className="min-w-[220px] flex-1">
            Cari petani atau kontrak
            <input
              placeholder="Nomor kontrak, nama petani, lahan, komoditas"
              name="q"
              defaultValue={q}
            />
          </label>
          <label className="min-w-[180px]">
            Status kontrak
            <select name="status" defaultValue={status ?? ''}>
              <option value="">Semua status</option>
              {Object.entries(statusNames).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end gap-3 self-end">
            <button
              className="secondary min-h-[44px] cursor-pointer"
              type="submit"
            >
              Terapkan
            </button>
            <Link
              className="inline-flex min-h-[44px] items-center px-2 text-sm text-[#167549]"
              href={root + '/farmers'}
            >
              Reset
            </Link>
          </div>
        </form>

        {!rows.length ? (
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              {q || status
                ? 'Tidak ada petani binaan yang sesuai filter.'
                : 'Belum ada petani binaan yang ditugaskan.'}
            </p>
            <p className="text-xs text-[#52685e]">
              {q || status
                ? 'Coba ubah kata kunci pencarian atau tekan Reset untuk melihat seluruh daftar.'
                : 'Admin perusahaan perlu menugaskan petani kepada akun Anda melalui menu Mitra.'}
            </p>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-[#dfe7e1]">
            {rows.map((row) => (
              <li key={row.id} className="py-5 first:pt-2 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-[#113e30]">
                        {row.farmer}
                      </h2>
                      <span className={'tag ' + row.status}>
                        {statusNames[row.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#52685e]">
                      {row.farm} ({row.area} ha) · {row.address}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <small>Modal virtual</small>
                    <strong className="text-[#113e30] tabular-nums">
                      {money(row.budget)}
                    </strong>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div>
                    <dt>Kontrak</dt>
                    <dd>{row.number}</dd>
                  </div>
                  <div>
                    <dt>Komoditas</dt>
                    <dd>
                      {row.crop}
                      {row.variety ? ` (${row.variety})` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt>Target panen</dt>
                    <dd className="tabular-nums">
                      {Number(row.target).toLocaleString('id-ID')} {row.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>Estimasi panen</dt>
                    <dd>{dateLabel(row.harvest)}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={root + '/contracts/' + row.id}
                    className="primary min-h-[44px] hover:no-underline"
                  >
                    Detail kontrak
                  </Link>
                  <Link
                    href={root + '/monitoring?farm=' + row.farmId}
                    className="secondary min-h-[44px] hover:no-underline"
                  >
                    Cuaca dan monitoring
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
