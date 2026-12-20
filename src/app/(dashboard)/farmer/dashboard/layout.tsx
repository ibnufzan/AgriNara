import type { ReactNode } from 'react';
import { Sprout } from 'lucide-react';
import { farmerContext, farmerCounts } from '@/features/farmer/data';
import { FarmerNav } from '@/features/farmer/nav';

export default async function FarmerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { account, scope } = await farmerContext();
  const counts = await farmerCounts(scope);

  return (
    <div className="workspace">
      <aside>
        <div className="org">
          <Sprout size={21} aria-hidden="true" />
          <div>
            <strong>{account.fullName}</strong>
            <small>Petani mitra</small>
          </div>
        </div>
        <FarmerNav
          pendingContracts={counts.pendingContracts}
          revisionReports={counts.revisionReports}
          activeVouchers={counts.activeVouchers}
          unreadCount={counts.unreadNotifications}
        />
      </aside>
      <div className="content pb-28 min-[1001px]:pb-12">{children}</div>
    </div>
  );
}
