import Link from 'next/link';
import { requireCompany } from '@/server/auth/route-access';
import { parcels } from '@/server/repositories/contracts';
import { DraftForm } from '@/features/contracts/form';

export default async function NewContract({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  return (
    <>
      <div className="title">
        <div>
          <Link href={'/company/' + companyId + '/contracts'}>
            Kontrak tani
          </Link>{' '}
          / Baru<h1>Buat kontrak tani</h1>
        </div>
      </div>
      <DraftForm companyId={companyId} options={await parcels(companyId)} />
    </>
  );
}
