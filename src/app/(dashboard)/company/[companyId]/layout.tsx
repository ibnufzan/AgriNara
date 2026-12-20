import Link from 'next/link';
import { Bell, UsersRound, ClipboardList } from 'lucide-react';
import {
  LayoutGrid,
  FileText,
  ChartPie,
  History,
  Building2,
} from 'lucide-react';
import { requireCompany } from '@/server/auth/route-access';
import { unreadNotifications } from '@/server/services/notifications';
import type { ReactNode } from 'react';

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
  return (
    <div className="workspace">
      <aside>
        <div className="org">
          <Building2 size={21} />
          <div>
            <strong>{company.companyName}</strong>
            <small>Admin perusahaan</small>
          </div>
        </div>
        <nav aria-label="Perusahaan">
          <Link href={root + '/partners'}>
            <UsersRound />
            Mitra
          </Link>
          <Link href={root + '/operations'}>
            <ClipboardList />
            Operasional
          </Link>
          <Link href={root}>
            <LayoutGrid />
            Ringkasan
          </Link>
          <Link href={root + '/contracts'}>
            <FileText />
            Kontrak tani
          </Link>
          <Link href={root + '/escrow'}>
            <ChartPie />
            Modal virtual
          </Link>
          <Link href={root + '/notifications'}>
            <Bell /> Notifikasi{' '}
            {unread > 0 && <span className="tag">{unread}</span>}
          </Link>
          <Link href={root + '#aktivitas'}>
            <History />
            Aktivitas
          </Link>
        </nav>
      </aside>
      <div className="content">{children}</div>
    </div>
  );
}
