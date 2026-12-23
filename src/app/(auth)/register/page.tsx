import { authConfig } from '@/server/auth/config';
import { RegisterPanel } from '../register-panel';

export const metadata = { title: 'Buat Akun AgriNara' };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; kind?: string }>;
}) {
  const { notice, kind } = await searchParams;
  const initialKind = kind === 'supplier' ? 'supplier' : 'company';
  return (
    <RegisterPanel
      initialKind={initialKind}
      notice={notice}
      available={Boolean(authConfig())}
    />
  );
}
