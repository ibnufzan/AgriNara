import { authConfig } from '@/server/auth/config';
import { ForgotPasswordPanel } from '../recovery-panels';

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
