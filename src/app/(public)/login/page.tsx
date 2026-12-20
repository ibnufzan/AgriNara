import { login } from '@/server/auth/actions';
import { AuthForm, Field } from '../auth-form';

export const metadata = { title: 'Masuk ke AgriNara' };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <AuthForm
      title="Masuk ke AgriNara"
      notice={notice}
      action={login}
      submit="Masuk"
      links={[
        { url: '/forgot-password', label: 'Lupa kata sandi?' },
        { url: '/register', label: 'Daftar akun' },
      ]}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Kata sandi"
        name="password"
        type="password"
        autoComplete="current-password"
      />
    </AuthForm>
  );
}
