import { ContractDetail } from '@/features/contracts/detail';
import { officerContext } from '@/features/officer/data';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; companyId: string }>;
}) {
  const { companyId, id } = await params;
  const { scope } = await officerContext(companyId);
  return (
    <ContractDetail
      scope={scope}
      id={id}
      back={'/officer/' + companyId + '/farmers'}
    />
  );
}
