import { ContractDetail } from '@/features/contracts/detail';
import { requireCompany } from '@/server/auth/route-access';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; companyId: string }>;
}) {
  const { companyId, id } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const scope = { role: 'admin', companyId, userId } as const;
  const root = '/company/' + companyId + '/contracts';
  return <ContractDetail scope={scope} id={id} back={root} />;
}
