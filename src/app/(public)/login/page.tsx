import Link from 'next/link';
import { login } from '@/server/auth/actions';
import { AccountOptions } from '../account-access';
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
      afterForm={
        <>
          <h2 className="mt-7 mb-3 text-sm font-medium">Belum punya akun?</h2>
          <AccountOptions compact />
        </>
      }
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Kata sandi"
        name="password"
        type="password"
        autoComplete="current-password"
      />
      <Link
        href="/forgot-password"
        className="justify-self-end text-sm underline underline-offset-4"
      >
        Lupa kata sandi?
      </Link>
    </AuthForm>
  );
}
