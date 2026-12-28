import Link from 'next/link';
import { Bell, CalendarDays } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { DashboardTopbarHeading } from '@/components/dashboard-topbar-heading';
import {
  officerContext,
  officerCounts,
  officerMemberDetails,
} from '@/features/officer/data';
import { OfficerNav } from '@/features/officer/nav';
import { profileAvatarHref } from '@/server/services/profile-avatar';
import './officer.css';

export default async function OfficerLayout({
  params,
  children,
}: {
  params: Promise<{ companyId: string }>;
  children: ReactNode;
}) {
  const { companyId } = await params;
  const { membership, scope } = await officerContext(companyId);
  const [counts, member] = await Promise.all([
    officerCounts(scope),
    officerMemberDetails(companyId, membership.userId),
  ]);

  const officerName = member?.fullName ?? 'Petugas Lapangan';
  const root = `/officer/${companyId}`;

  const today = new Date();
  const dateText = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(today);

  return (
    <div className="officer-shell">
      <a className="officer-skip" href="#konten-petugas">
        Lewati navigasi
      </a>

      <OfficerNav
        companyId={companyId}
        officerName={officerName}
        avatarUrl={profileAvatarHref(member?.avatarUrl)}
        pendingReports={counts.pendingReports}
        pendingApprovals={counts.pendingApprovals}
      />

      <div className="officer-main">
        <header className="officer-top">
          <Suspense fallback={<div className="dash-top-heading" />}>
            <DashboardTopbarHeading role="officer" />
          </Suspense>

          <div className="officer-top-right">
            <Link
              href={`${root}/notifications`}
              className="officer-bell"
              aria-label={
                counts.unreadNotifications
                  ? `Notifikasi, ${counts.unreadNotifications} belum dibaca`
                  : 'Notifikasi'
              }
            >
              <Bell size={20} aria-hidden="true" />
              {counts.unreadNotifications > 0 && <i aria-hidden="true" />}
            </Link>

            <span className="officer-top-divider" aria-hidden="true" />

            <time className="officer-date" dateTime={today.toISOString()}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>{dateText}</span>
            </time>
          </div>
        </header>

        <div
          className="content officer-content"
          id="konten-petugas"
          tabIndex={-1}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
