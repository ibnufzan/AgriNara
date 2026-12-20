import { and, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { farmers } from '@/db/schema/identity';
import { profile } from '@/server/auth/access';

export default async function Page() {
  const account = await profile();
  if (account?.status !== 'active') notFound();
  const [record] = await db()
    .select({ id: farmers.id })
    .from(farmers)
    .where(and(eq(farmers.userId, account.id), eq(farmers.status, 'active')));
  if (!record) notFound();
  return <h1 className="text-3xl font-semibold">Ruang kerja Petani</h1>;
}
