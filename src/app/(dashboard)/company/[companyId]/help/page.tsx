import { CompanyHelpClient } from '@/features/company/help-client';
import { requireCompany } from '@/server/auth/route-access';

export default async function CompanyHelpPage({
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
          <h1>Bantuan</h1>
          <p>Temukan panduan, FAQ, dan dukungan penggunaan AgriNara.</p>
        </div>
      </div>

      <CompanyHelpClient />
    </>
  );
}
