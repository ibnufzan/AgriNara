import { redirect } from 'next/navigation';
import {
  resolveWorkspaceDestination,
  verifiedSessionUserId,
} from '@/server/auth/access';
import { authConfig } from '@/server/auth/config';
import { RegisterPanel } from '../register-panel';

export const metadata = { title: 'Buat Akun AgriNara' };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; kind?: string }>;
}) {
  const { notice, kind } = await searchParams;
  if (!notice) {
    const userId = await verifiedSessionUserId();
    if (userId) {
      redirect(await resolveWorkspaceDestination(userId));
    }
  }
  const initialKind = kind === 'supplier' ? 'supplier' : 'company';
  return (
    <RegisterPanel
      initialKind={initialKind}
      notice={notice}
      available={Boolean(authConfig())}
    />
  );
}
