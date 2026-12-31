import { authConfig } from '@/server/auth/config';
import { ForgotPasswordPanel } from '../recovery-panels';

export const metadata = { title: 'Lupa kata sandi' };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <ForgotPasswordPanel notice={notice} available={Boolean(authConfig())} />
  );
}
