import Link from 'next/link';
import { Plus } from 'lucide-react';
import { z } from 'zod';
import { requireCompany } from '@/server/auth/route-access';
import { records } from '@/server/repositories/contracts';
import { contractStatus } from '@/db/schema/contracts';
import { statusNames } from '@/features/contracts/model';
import { ContractList } from '@/features/contracts/list';

export default async function List({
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
  const q = typeof query.q === 'string' ? query.q.slice(0, 120) : '';
  const page =
    z.coerce.number().int().min(1).max(100000).safeParse(query.page).data ?? 1;
  const rows = await records(
    { role: 'admin', companyId, userId },
    { q, status },
  )
    .limit(21)
    .offset((page - 1) * 20);
  const root = '/company/' + companyId + '/contracts';
  function href(n: number) {
    return (
      root +
      '?' +
      new URLSearchParams({ q, status: status ?? '', page: String(n) })
    );
  }
  return (
    <>
      <div className="title">
        <div>
          <Link href={'/company/' + companyId}>Ringkasan</Link> / Kontrak tani
          <h1>Kontrak tani</h1>
        </div>
        <Link className="primary" href={root + '/new'}>
          <Plus size={18} />
          Buat kontrak
        </Link>
      </div>
      <section className="panel">
        <form className="filters">
          <input
            aria-label="Cari kontrak"
            placeholder="Cari nomor, petani, lahan, komoditas"
            name="q"
            defaultValue={q}
          />
          <select
            aria-label="Status kontrak"
            name="status"
            defaultValue={status ?? ''}
          >
            <option value="">Semua status</option>
            {Object.entries(statusNames).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button className="secondary">Terapkan</button>
          <Link href={root}>Reset</Link>
        </form>
        <ContractList root={root} rows={rows.slice(0, 20)} />
        <div className="pair mt-4">
          {page > 1 && <Link href={href(page - 1)}>Sebelumnya</Link>}
          {rows.length > 20 && <Link href={href(page + 1)}>Berikutnya</Link>}
        </div>
      </section>
    </>
  );
}
