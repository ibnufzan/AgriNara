import type { ReactNode } from 'react';
import { Building2 } from 'lucide-react';
import { officerContext, officerCounts } from '@/features/officer/data';
import { OfficerNav } from '@/features/officer/nav';

export default async function OfficerLayout({
  params,
  children,
}: {
  params: Promise<{ companyId: string }>;
  children: ReactNode;
}) {
  const { companyId } = await params;
  const { membership, scope } = await officerContext(companyId);
  const { pendingReports, pendingApprovals, unreadNotifications } =
    await officerCounts(scope);

  return (
    <div className="workspace">
      <aside>
        <div className="org">
          <Building2 size={21} aria-hidden="true" />
          <div>
            <strong>{membership.companyName}</strong>
            <small>Petugas lapangan</small>
          </div>
        </div>
        <OfficerNav
          companyId={companyId}
          pendingReports={pendingReports}
          pendingApprovals={pendingApprovals}
          unreadCount={unreadNotifications}
        />
      </aside>
      <div className="content">{children}</div>
    </div>
  );
}
