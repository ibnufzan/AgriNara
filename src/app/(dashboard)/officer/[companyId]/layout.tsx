import Link from 'next/link';
import { Bell, ChevronDown, LogOut, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  officerContext,
  officerCounts,
  officerMemberDetails,
} from '@/features/officer/data';
import { OfficerNav } from '@/features/officer/nav';
import { logout } from '@/server/auth/actions';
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
  const initials =
    officerName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'PL';

  const root = `/officer/${companyId}`;

  return (
    <div className="officer-shell">
      <a className="officer-skip" href="#konten-petugas">
        Lewati navigasi
      </a>

      <OfficerNav
        companyId={companyId}
        officerName={officerName}
        pendingReports={counts.pendingReports}
        pendingApprovals={counts.pendingApprovals}
      />

      <div className="officer-main">
        <header className="officer-top">
          <Link
            href={`${root}/notifications`}
            className="officer-bell"
            aria-label={
              counts.unreadNotifications
                ? `Notifikasi, ${counts.unreadNotifications} belum dibaca`
                : 'Notifikasi'
            }
          >
            <Bell size={21} aria-hidden="true" />
            {counts.unreadNotifications > 0 && <i aria-hidden="true" />}
          </Link>

          <details className="officer-account">
            <summary>
              <span className="officer-account-avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="officer-account-meta hidden sm:flex">
                <strong>Petugas Lapangan</strong>
                <small>
                  {officerName} · {membership.companyName}
                </small>
              </span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className="text-[#3b4a58]"
              />
            </summary>
            <div>
              <Link href="/workspace">Ruang kerja</Link>
              <Link href={`${root}/profile`}>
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
