import { redirect } from 'next/navigation';
import {
  resolveWorkspaceDestination,
  verifiedSessionUserId,
} from '@/server/auth/access';
import { authConfig } from '@/server/auth/config';
import { LoginPanel } from '../login-panel';

export const metadata = { title: 'Masuk ke AgriNara' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  if (!notice) {
    const userId = await verifiedSessionUserId();
    if (userId) {
      redirect(await resolveWorkspaceDestination(userId));
    }
  }
  return <LoginPanel notice={notice} available={Boolean(authConfig())} />;
}
