import 'server-only';

import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { activeFarmer, companyAccess, profile, type CompanyRole } from './access';

export async function requireCompany(id: string, role: CompanyRole) {
  if (!z.uuid().safeParse(id).success) notFound();
  const membership = await companyAccess(id, role);
  if (!membership) notFound();
  return membership;
}

export async function requireFarmer() {
  const account = await profile();
  if (account?.status !== 'active') redirect('/login');
  const [farmer] = await activeFarmer(account.id);
  if (!farmer) notFound();
  return account;
}
