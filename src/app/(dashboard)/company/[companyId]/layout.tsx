import Link from 'next/link';
import { Bell, Building2, CalendarDays, ChevronDown, LogOut } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { CompanyNavigation } from '@/features/company/navigation';
import { CompanySearch } from '@/features/company/search';
import { logout } from '@/server/auth/actions';
import { requireCompany } from '@/server/auth/route-access';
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
  const unread = await unreadNotifications(company.userId, companyId);
  const today = new Date();
  const date = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', day: 'numeric', month: 'short', year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(today);
  return (
    <div className="company-shell">
      <a className="company-skip" href="#konten-perusahaan">Lewati navigasi</a>
      <Suspense>
        <CompanyNavigation root={root} company={company.companyName} />
      </Suspense>
      <div className="company-main">
        <header className="company-top">
          <details className="company-account">
            <summary className="company-select">
              <Building2 size={23} aria-hidden />
              <span>{company.companyName}</span>
              <ChevronDown size={17} aria-hidden />
            </summary>
            <div>
              <Link href="/workspace">Ruang kerja</Link>
              <Link href={root + '/partners?view=settings'}>Profil perusahaan</Link>
              <form action={logout}>
                <button type="submit"><LogOut size={16} aria-hidden /> Keluar</button>
              </form>
            </div>
          </details>
          <CompanySearch action={root + '/contracts'} />
          <Link
            href={root + '/notifications'}
            className="company-bell"
            aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
          >
            <Bell size={22} aria-hidden />
            {unread > 0 && <i aria-hidden />}
          </Link>
          <time className="company-date" dateTime={today.toISOString()}>
            <CalendarDays size={19} aria-hidden />{date}
          </time>
        </header>
        <div className="content company-content" id="konten-perusahaan" tabIndex={-1}>
          {children}
        </div>
      </div>
    </div>
  );
}
