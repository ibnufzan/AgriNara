import { register } from '@/server/auth/actions';
import { AuthForm, Field } from '../auth-form';

export const metadata = { title: 'Daftar AgriNara' };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <AuthForm
      title="Daftar AgriNara"
      notice={notice}
      action={register}
      submit="Daftar"
      links={[{ url: '/login', label: 'Sudah memiliki akun?' }]}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Kata sandi"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
      />
    </AuthForm>
  );
}
