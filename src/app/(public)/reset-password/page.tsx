import { reset } from '@/server/auth/actions';
import { AuthForm, Field } from '../auth-form';

export const metadata = { title: 'Atur ulang kata sandi' };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <AuthForm
      title="Atur ulang kata sandi"
      notice={notice}
      action={reset}
      submit="Simpan kata sandi"
      links={[{ url: '/forgot-password', label: 'Minta tautan baru' }]}
    >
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
