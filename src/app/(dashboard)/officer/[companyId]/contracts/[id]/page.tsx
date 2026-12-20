import { ContractDetail } from '@/features/contracts/detail';
import { requireCompany } from '@/server/auth/route-access';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'FIELD_OFFICER');
  const scope = { role: 'officer', companyId, userId } as const;
  const root = '/officer/' + companyId + '/contracts';
  return (
    <div className="standalone">
      <ContractDetail
        scope={scope}
        id={(await params).id}
        back={root.replace('/contracts', '')}
      />
    </div>
  );
}
