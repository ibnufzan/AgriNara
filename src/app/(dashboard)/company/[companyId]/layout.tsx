import Link from 'next/link';
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  LogOut,
  Settings,
} from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { CompanyNavigation } from '@/features/company/navigation';
import { CompanySearch } from '@/features/company/search';
import { logout } from '@/server/auth/actions';
import { requireCompany } from '@/server/auth/route-access';
import { cachedRead } from '@/server/read-cache';
import { unreadNotifications } from '@/server/services/notifications';
import './company.css';

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ companyId: string }>;
  children: ReactNode;
}) {
  const { companyId } = await params;
  const company = await requireCompany(companyId, 'COMPANY_ADMIN');
  const root = '/company/' + companyId;
  const unread = await cachedRead(
    `company:unread:${companyId}:${company.userId}`,
    () => unreadNotifications(company.userId, companyId),
  );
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
        <CompanyNavigation root={root} company={company.companyName} />
      </Suspense>
      <div className="company-main">
        <header className="company-top">
          <details className="company-account">
            <summary className="company-select">
              <Building2
                size={20}
                aria-hidden="true"
                className="text-[#1a2b34]"
              />
              <span className="truncate">{company.companyName}</span>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="text-[#3b4a58]"
              />
            </summary>
            <div>
              <Link href="/workspace">Ruang kerja</Link>
              <Link href={root + '/partners?view=settings'}>
                <Settings size={15} aria-hidden="true" />
                Profil perusahaan
              </Link>
              <form action={logout}>
                <button type="submit">
                  <LogOut size={15} aria-hidden="true" />
                  Keluar
                </button>
              </form>
            </div>
          </details>

          <CompanySearch action={root + '/contracts'} />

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
