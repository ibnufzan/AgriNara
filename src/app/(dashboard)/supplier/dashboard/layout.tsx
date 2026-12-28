import Link from 'next/link';
import { Bell, CalendarDays } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { DashboardTopbarHeading } from '@/components/dashboard-topbar-heading';
import { supplierContext, supplierCounts } from '@/features/supplier/data';
import { SupplierNav } from '@/features/supplier/nav';
import { profileAvatarHref } from '@/server/services/profile-avatar';
import './supplier.css';

export default async function SupplierLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { account, supplier, scope } = await supplierContext();
  const counts = await supplierCounts(scope);

  const today = new Date();
  const dateText = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(today);

  return (
    <div className="supplier-shell">
      <a className="supplier-skip" href="#konten-kios">
        Lewati navigasi
      </a>

      <SupplierNav
        supplierName={supplier.name}
        avatarUrl={profileAvatarHref(account.avatarUrl)}
        pendingOrders={counts.pendingConfirmation + counts.processingOrders}
        readyForHandover={counts.readyForHandover}
        lowStockCount={counts.lowStockCount}
      />

      <div className="supplier-main">
        <header className="supplier-top">
          <Suspense fallback={<div className="dash-top-heading" />}>
            <DashboardTopbarHeading role="supplier" />
          </Suspense>

          <div className="supplier-top-right">
            <Link
              href="/supplier/dashboard/notifications"
              className="supplier-bell"
              aria-label={
                counts.unreadNotifications
                  ? `Notifikasi, ${counts.unreadNotifications} belum dibaca`
                  : 'Notifikasi'
              }
            >
              <Bell size={20} aria-hidden="true" />
              {counts.unreadNotifications > 0 && <i aria-hidden="true" />}
            </Link>

            <span className="supplier-top-divider" aria-hidden="true" />

            <time className="supplier-date" dateTime={today.toISOString()}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>{dateText}</span>
            </time>
          </div>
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
