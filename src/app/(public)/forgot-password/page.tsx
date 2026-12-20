import { forgot } from '@/server/auth/actions';
import { AuthForm, Field } from '../auth-form';

export const metadata = { title: 'Lupa kata sandi' };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <AuthForm
      title="Lupa kata sandi"
      notice={notice}
      action={forgot}
      submit="Kirim tautan pemulihan"
      links={[{ url: '/login', label: 'Kembali ke halaman masuk' }]}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
    </AuthForm>
  );
}
