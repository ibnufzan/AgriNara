import { and, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { suppliers } from '@/db/schema/identity';
import { profile } from '@/server/auth/access';

export default async function Page() {
  const account = await profile();
  if (account?.status !== 'active') notFound();
  const [record] = await db()
    .select({ id: suppliers.id })
    .from(suppliers)
    .where(
      and(eq(suppliers.userId, account.id), eq(suppliers.status, 'active')),
    );
  if (!record) notFound();
  return <h1 className="text-3xl font-semibold">Ruang kerja Kios</h1>;
}
