import { z } from 'zod';
import { contractStatus } from '@/db/schema/contracts';
import {
  CompanyContractsClient,
  type SerializedCompanyContract,
} from '@/features/company/contracts-client';
import { companyContractsAll } from '@/features/company/data';
import { statusNames } from '@/features/contracts/model';
import { requireCompany } from '@/server/auth/route-access';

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
  const [allContracts, query] = await Promise.all([
    companyContractsAll(companyId, userId),
    searchParams,
  ]);

  const status = z.enum(contractStatus.enumValues).safeParse(query.status).data;
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 120) : '';
  const page =
    z.coerce.number().int().min(1).max(100000).safeParse(query.page).data ?? 1;

  const serialized: SerializedCompanyContract[] = allContracts.map((row) => ({
    id: row.id,
    number: row.number,
    farmer: row.farmer,
    farm: row.farm,
    crop: row.crop,
    areaLabel: Number(row.area).toLocaleString('id-ID', {
      maximumFractionDigits: 2,
    }),
    status: row.status,
    statusTone: statusPillTone[row.status] ?? 'neutral',
    statusLabel: shortStatusLabel[row.status] ?? statusNames[row.status],
  }));

  const root = '/company/' + companyId + '/contracts';

  return (
    <>
      <div className="title">
        <div>
          <h1>Kontrak Kemitraan</h1>
          <p>Kelola seluruh kontrak kemitraan dengan petani mitra.</p>
        </div>
      </div>

      <CompanyContractsClient
        contracts={serialized}
        initialStatus={status ?? ''}
        initialQuery={q}
        initialPage={page}
        root={root}
      />
    </>
  );
}
