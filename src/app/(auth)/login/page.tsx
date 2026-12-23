import { authConfig } from '@/server/auth/config';
import { LoginPanel } from '../login-panel';

export const metadata = { title: 'Masuk ke AgriNara' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return <LoginPanel notice={notice} available={Boolean(authConfig())} />;
}
