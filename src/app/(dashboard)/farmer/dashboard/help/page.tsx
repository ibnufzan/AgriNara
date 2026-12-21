import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import { HelpCenterClient } from '@/features/farmer/help-client';

export default async function FarmerHelpPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { scope } = await farmerContext();
  const { contracts } = await farmerDashboardData(scope);

  const initialQuery = (await searchParams).q ?? '';
  const activeContract =
    contracts.find((c) => c.status === 'ACTIVE') ?? contracts[0] ?? null;

  return (
    <>
      <div className="title">
        <div>
          <h1>Bantuan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Temukan panduan penggunaan, pertanyaan umum, atau informasi
            pendampingan kemitraan AgriNara.
          </p>
        </div>
      </div>

      <HelpCenterClient
        initialQuery={initialQuery}
        officerName={activeContract?.officer}
        companyName={activeContract?.company}
      />
    </>
  );
}
