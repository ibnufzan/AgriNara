import { money } from '@/features/contracts/model';
import {
  officerContext,
  officerMemberDetails,
  officerUnreadCount,
} from '@/features/officer/data';
import {
  OfficerProfileClient,
  type OfficerSettingsSection,
} from '@/features/officer/profile-client';
import { profileAvatarHref } from '@/server/services/profile-avatar';

export default async function OfficerProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { companyId } = await params;
  const { membership, scope } = await officerContext(companyId);
  const [member, unreadCount, sp] = await Promise.all([
    officerMemberDetails(companyId, membership.userId),
    officerUnreadCount(scope),
    searchParams,
  ]);

  const rawSection = sp.section;
  const initialSection: OfficerSettingsSection =
    rawSection === 'security' || rawSection === 'notifications'
      ? rawSection
      : 'profile';

  const fullName = member?.fullName ?? 'Petugas Lapangan';
  const initials =
    fullName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'PL';

  const approvalLimitLabel = member?.approvalLimit
    ? money(member.approvalLimit)
    : 'Mengikuti ketentuan perusahaan';

  return (
    <>
      <div className="title">
        <div>
          <h1>Pengaturan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola informasi akun dan preferensi sistem Anda.
          </p>
        </div>
      </div>

      <OfficerProfileClient
        companyId={companyId}
        companyName={membership.companyName}
        initialSection={initialSection}
        fullName={fullName}
        initials={initials}
        avatarUrl={profileAvatarHref(member?.avatarUrl)}
        email={member?.email ?? '-'}
        phone={member?.phone ?? null}
        approvalLimitLabel={approvalLimitLabel}
        unreadCount={unreadCount}
      />
    </>
  );
}
