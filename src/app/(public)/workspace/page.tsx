import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  profile,
  verifiedSessionUserId,
  workspaces,
} from '@/server/auth/access';
import { logout } from '@/server/auth/actions';

export default async function WorkspacePage() {
  if (!(await verifiedSessionUserId())) redirect('/login');
  const account = await profile();
  if (!account) redirect('/onboarding');
  const choices =
    account.status === 'active' ? await workspaces(account.id) : [];
  if (choices.length === 1) redirect(choices[0].href);

  return (
    <section className="wrap block-space reading">
      <h1 className="headline">Ruang kerja</h1>
      {choices.length ? (
        <ul className="my-8 grid gap-4">
          {choices.map((item) => (
            <li key={item.href}>
              <Link className="underline" href={item.href}>
                {item.name} · {item.role}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {account.status === 'inactive'
            ? 'Akun Anda nonaktif.'
            : 'Belum ada ruang kerja yang tersedia untuk akun ini.'}
        </p>
      )}
      <form action={logout}>
        <button className="pill mt-8">Keluar</button>
      </form>
    </section>
  );
}
