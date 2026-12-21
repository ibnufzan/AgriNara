import Link from 'next/link';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  LogOut,
  Settings,
} from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { farmerContext, farmerCounts } from '@/features/farmer/data';
import { FarmerNav } from '@/features/farmer/nav';
import { FarmerFarmPicker, FarmerSearch } from '@/features/farmer/ui';
import { logout } from '@/server/auth/actions';
import { records } from '@/server/repositories/contracts';
import './farmer.css';

export default async function FarmerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { account, scope } = await farmerContext();
  const [counts, contractList] = await Promise.all([
    farmerCounts(scope),
    records(scope),
  ]);

  const farms = contractList.map((c) => ({
    contractId: c.id,
    label: `${c.farm} - ${c.crop}`,
  }));

  const today = new Date();
  const dateText = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(today);

  const initials =
    account.fullName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'PT';

  return (
    <div className="farmer-shell">
      <a className="farmer-skip" href="#konten-petani">
        Lewati navigasi
      </a>

      <FarmerNav
        farmerName={account.fullName}
        pendingContracts={counts.pendingContracts}
        revisionReports={counts.revisionReports}
        activeVouchers={counts.activeVouchers}
      />

      <div className="farmer-main">
        <header className="farmer-top">
          <Suspense>
            <FarmerFarmPicker farms={farms} />
          </Suspense>
          <FarmerSearch />
          <Link
            href="/farmer/dashboard/notifications"
            className="farmer-bell"
            aria-label={
              counts.unreadNotifications
                ? `Notifikasi, ${counts.unreadNotifications} belum dibaca`
                : 'Notifikasi'
            }
          >
            <Bell size={21} aria-hidden="true" />
            {counts.unreadNotifications > 0 && <i aria-hidden="true" />}
          </Link>
          <time className="farmer-date" dateTime={today.toISOString()}>
            <CalendarDays size={18} aria-hidden="true" />
            {dateText}
          </time>
          <details className="farmer-account">
            <summary>
              <span className="farmer-account-avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="farmer-account-meta hidden sm:flex">
                <strong>{account.fullName}</strong>
                <small>Petani Mitra</small>
              </span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className="text-[#3b4a58]"
              />
            </summary>
            <div>
              <Link href="/workspace">Ruang kerja</Link>
              <Link href="/farmer/dashboard/profile">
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
