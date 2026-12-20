import 'server-only';

import { notFound } from 'next/navigation';
import { z } from 'zod';
import { companyAccess, type CompanyRole } from './access';

export async function requireCompany(id: string, role: CompanyRole) {
  if (!z.uuid().safeParse(id).success) notFound();
  const membership = await companyAccess(id, role);
  if (!membership) notFound();
  return membership;
}
