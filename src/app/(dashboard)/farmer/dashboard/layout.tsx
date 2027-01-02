import Link from 'next/link';
import { Bell, CalendarDays } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { DashboardTopbarHeading } from '@/components/dashboard-topbar-heading';
import { farmerContext, farmerCounts } from '@/features/farmer/data';
import { FarmerNav } from '@/features/farmer/nav';
import { profileAvatarHref } from '@/server/services/profile-avatar';
import './farmer.css';

export default async function FarmerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { account, scope } = await farmerContext();
  const counts = await farmerCounts(scope);

  const today = new Date();
  const dateText = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(today);

  return (
    <div className="farmer-shell">
      <a className="farmer-skip" href="#konten-petani">
        Lewati navigasi
      </a>

      <FarmerNav
        farmerName={account.fullName}
        avatarUrl={profileAvatarHref(account.avatarUrl)}
        pendingContracts={counts.pendingContracts}
        revisionReports={counts.revisionReports}
        activeVouchers={counts.activeVouchers}
      />

      <div className="farmer-main">
        <header className="farmer-top">
          <Suspense fallback={<div className="dash-top-heading" />}>
            <DashboardTopbarHeading role="farmer" userName={account.fullName} />
          </Suspense>

          <div className="farmer-top-right">
            <Link
              href="/farmer/dashboard/notifications"
              className="farmer-bell"
              aria-label={
                counts.unreadNotifications
                  ? `Notifikasi, ${counts.unreadNotifications} belum dibaca`
                  : 'Notifikasi'
              }
            >
              <Bell size={20} aria-hidden="true" />
              {counts.unreadNotifications > 0 && <i aria-hidden="true" />}
            </Link>

            <span className="farmer-top-divider" aria-hidden="true" />

            <time className="farmer-date" dateTime={today.toISOString()}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>{dateText}</span>
            </time>
          </div>
        </header>

        <div
          className="content farmer-content"
          id="konten-petani"
          tabIndex={-1}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
