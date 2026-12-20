import { ContractDetail } from '@/features/contracts/detail';
import { requireFarmer } from '@/server/auth/route-access';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const account = await requireFarmer();
  const scope = { role: 'farmer', userId: account.id } as const;
  const root = '/farmer/dashboard/contracts';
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
