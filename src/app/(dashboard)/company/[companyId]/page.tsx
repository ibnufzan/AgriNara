import { requireCompany } from '@/server/auth/route-access';

export default async function Page({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const company = await requireCompany(companyId, 'COMPANY_ADMIN');
  return <h1 className="text-3xl font-semibold">{company.companyName}</h1>;
}
