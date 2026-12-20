import type { ReactNode } from 'react';
import { Store } from 'lucide-react';
import { supplierContext, supplierCounts } from '@/features/supplier/data';
import { SupplierNav } from '@/features/supplier/nav';

export default async function SupplierLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { supplier, scope } = await supplierContext();
  const counts = await supplierCounts(scope);

  return (
    <div className="workspace">
      <aside>
        <div className="org">
          <Store size={21} aria-hidden="true" />
          <div>
            <strong>{supplier.name}</strong>
            <small>Kios mitra</small>
          </div>
        </div>
        <SupplierNav
          pendingOrders={counts.pendingConfirmation + counts.processingOrders}
          readyForHandover={counts.readyForHandover}
          lowStockCount={counts.lowStockCount}
          unreadCount={counts.unreadNotifications}
        />
      </aside>
      <div className="content">{children}</div>
    </div>
  );
}
