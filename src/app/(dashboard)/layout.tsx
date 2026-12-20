import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { profile } from '@/server/auth/access';
import { logout } from '@/server/auth/actions';

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const account = await profile();
  if (!account) redirect('/login');
  if (account.status !== 'active') redirect('/workspace');

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-8">
      <header className="mb-8 flex flex-wrap items-center gap-5 border-b pb-4">
        <Link href="/" className="mr-auto text-xl font-semibold">
          AgriNara
        </Link>
        <Link href="/workspace" className="underline">
          Ruang kerja
        </Link>
        <form action={logout}>
          <button className="underline">Keluar</button>
        </form>
      </header>
      {children}
    </main>
  );
}
