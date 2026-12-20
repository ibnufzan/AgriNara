import { ContractDetail } from '@/features/contracts/detail';
import { farmerContext } from '@/features/farmer/data';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { scope } = await farmerContext();
  return (
    <ContractDetail
      scope={scope}
      id={(await params).id}
      back="/farmer/dashboard/contracts"
    />
  );
}
