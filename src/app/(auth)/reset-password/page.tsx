import { authConfig } from '@/server/auth/config';
import { ResetPasswordPanel } from '../recovery-panels';

export const metadata = { title: 'Atur ulang kata sandi' };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <ResetPasswordPanel notice={notice} available={Boolean(authConfig())} />
  );
}
