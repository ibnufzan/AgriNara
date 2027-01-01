import Link from 'next/link';
import { Bell, CalendarDays } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { DashboardTopbarHeading } from '@/components/dashboard-topbar-heading';
import { CompanyNavigation } from '@/features/company/navigation';
import { verifiedSessionUserId } from '@/server/auth/access';
import { requireCompany } from '@/server/auth/route-access';
import { cachedRead } from '@/server/read-cache';
import { unreadNotifications } from '@/server/services/notifications';
import { profileAvatarHref } from '@/server/services/profile-avatar';
import './company.css';

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ companyId: string }>;
  children: ReactNode;
}) {
  const [{ companyId }, sessionUserId] = await Promise.all([
    params,
    verifiedSessionUserId(),
  ]);
  const [company, unread] = await Promise.all([
    requireCompany(companyId, 'COMPANY_ADMIN'),
    sessionUserId
      ? cachedRead(`company:unread:${companyId}:${sessionUserId}`, () =>
          unreadNotifications(sessionUserId, companyId),
        )
      : Promise.resolve(0),
  ]);
  const root = '/company/' + companyId;
  const today = new Date();
  const date = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(today);

  return (
    <div className="company-shell">
      <a className="company-skip" href="#konten-perusahaan">
        Lewati navigasi
      </a>
      <Suspense>
        <CompanyNavigation
          root={root}
          company={company.companyName}
          avatarUrl={profileAvatarHref(company.avatarUrl)}
        />
      </Suspense>
      <div className="company-main">
        <header className="company-top">
          <Suspense fallback={<div className="dash-top-heading" />}>
            <DashboardTopbarHeading role="company" userName={company.companyName} />
          </Suspense>

          <div className="company-top-right">
            <Link
              href={root + '/notifications'}
              className="company-bell"
              aria-label={
                unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'
              }
            >
              <Bell size={20} aria-hidden="true" />
              {unread > 0 && <i aria-hidden="true" />}
            </Link>

            <span className="company-top-divider" aria-hidden="true" />

            <time className="company-date" dateTime={today.toISOString()}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>{date}</span>
            </time>
          </div>
        </header>

        <div
          className="content company-content"
          id="konten-perusahaan"
          tabIndex={-1}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
