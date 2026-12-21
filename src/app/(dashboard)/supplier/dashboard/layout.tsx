import Link from 'next/link';
import { Bell, ChevronDown, LogOut, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { supplierContext, supplierCounts } from '@/features/supplier/data';
import { SupplierNav } from '@/features/supplier/nav';
import { logout } from '@/server/auth/actions';
import './supplier.css';

export default async function SupplierLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { account, supplier, scope } = await supplierContext();
  const counts = await supplierCounts(scope);

  const initials =
    supplier.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'KM';

  return (
    <div className="supplier-shell">
      <a className="supplier-skip" href="#konten-kios">
        Lewati navigasi
      </a>

      <SupplierNav
        ownerName={account.fullName}
        pendingOrders={counts.pendingConfirmation + counts.processingOrders}
        readyForHandover={counts.readyForHandover}
        lowStockCount={counts.lowStockCount}
      />

      <div className="supplier-main">
        <header className="supplier-top">
          <Link
            href="/supplier/dashboard/notifications"
            className="supplier-bell"
            aria-label={
              counts.unreadNotifications
                ? `Notifikasi, ${counts.unreadNotifications} belum dibaca`
                : 'Notifikasi'
            }
          >
            <Bell size={21} aria-hidden="true" />
            {counts.unreadNotifications > 0 && <i aria-hidden="true" />}
          </Link>

          <details className="supplier-account">
            <summary>
              <span className="supplier-account-avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="supplier-account-meta hidden sm:flex">
                <strong>{supplier.name}</strong>
                <small>{account.fullName}</small>
              </span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className="text-[#3b4a58]"
              />
            </summary>
            <div>
              <Link href="/workspace">Ruang kerja</Link>
              <Link href="/supplier/dashboard/profile">
                <Settings size={15} aria-hidden="true" />
                Pengaturan
              </Link>
              <form action={logout}>
                <button type="submit">
                  <LogOut size={15} aria-hidden="true" />
                  Keluar
                </button>
              </form>
            </div>
          </details>
        </header>

        <div
          className="content supplier-content"
          id="konten-kios"
          tabIndex={-1}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
