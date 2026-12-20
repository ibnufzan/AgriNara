import { ContractDetail } from '@/features/contracts/detail';
import { profile } from '@/server/auth/access';
import { redirect } from 'next/navigation';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const account = await profile();
  if (account?.status !== 'active') redirect('/login');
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
