import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { LogOut } from 'lucide-react';
import { AgriNaraLogo } from '@/components/brand-logo';
import { profile } from '@/server/auth/access';
import { logout } from '@/server/auth/actions';
import './dashboard.css';

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const account = await profile();
  if (!account) redirect('/login');
  if (account.status !== 'active') redirect('/workspace');
  return (
    <div className="desk">
      <header className="bar">
        <Link href="/" className="wordmark">
          <AgriNaraLogo size={30} />
          AgriNara
        </Link>
        <Link href="/workspace" className="ml-auto hover:underline">
          Ruang kerja
        </Link>
        <span className="hidden sm:inline">{account.fullName}</span>
        <form action={logout}>
          <button className="flex items-center gap-2" aria-label="Keluar">
            <LogOut size={18} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </form>
      </header>
      <main>{children}</main>
    </div>
  );
}
