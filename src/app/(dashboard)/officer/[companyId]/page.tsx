import { requireCompany } from '@/server/auth/route-access';

import { ContractList } from '@/features/contracts/list';
import { records } from '@/server/repositories/contracts';
export default async function Page({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'FIELD_OFFICER');
  const scope = { role: 'officer', companyId, userId } as const;
  const root = '/officer/' + companyId + '/contracts';
  return (
    <div className="standalone">
      <div className="title">
        <h1>Kontrak petani binaan</h1>
      </div>
      <section className="panel">
        <ContractList rows={await records(scope)} root={root} />
      </section>
    </div>
  );
}
