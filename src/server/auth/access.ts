import 'server-only';

import { and, eq } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/db';
import {
  companies,
  companyMembers,
  farmers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { authClient } from './client';

export type CompanyRole = 'COMPANY_ADMIN' | 'FIELD_OFFICER';

export const verifiedUser = cache(async () => {
  const client = await authClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  return !error && data.user.email_confirmed_at ? data.user : null;
});

const verifiedSessionUserId = cache(async () => {
  const client = await authClient();
  if (!client) return null;
  const { data, error } = await client.auth.getClaims();
  const claims = !error ? data?.claims : null;
  if (
    typeof claims?.sub === 'string' &&
    claims.user_metadata?.email_verified === true
  ) {
    return claims.sub;
  }
  const identity = await verifiedUser();
  return identity?.id ?? null;
});

export const profile = cache(async () => {
  const userId = await verifiedSessionUserId();
  if (!userId) return null;
  const [account] = await db()
    .select()
    .from(users)
    .where(eq(users.id, userId));
  return account ?? null;
});

export async function memberships(userId: string) {
  return db()
    .select({
      memberId: companyMembers.id,
      companyId: companies.id,
      name: companies.name,
      role: companyMembers.role,
    })
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.userId, userId),
        eq(companyMembers.status, 'active'),
        eq(companies.status, 'active'),
      ),
    );
}

export async function companyAccess(companyId: string, role: CompanyRole) {
  const account = await profile();
  if (account?.status !== 'active') return null;
  const [member] = await db()
    .select({
      memberId: companyMembers.id,
      companyId: companies.id,
      companyName: companies.name,
      userId: companyMembers.userId,
    })
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.userId, account.id),
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.role, role),
        eq(companyMembers.status, 'active'),
        eq(companies.status, 'active'),
      ),
    );
  return member ?? null;
}

export function activeFarmer(userId: string) {
  return db()
    .select({ id: farmers.id })
    .from(farmers)
    .where(and(eq(farmers.userId, userId), eq(farmers.status, 'active')));
}

export async function workspaces(userId: string) {
  const [companyList, farmerList, supplierList] = await Promise.all([
    memberships(userId),
    activeFarmer(userId),
    db()
      .select({ name: suppliers.name })
      .from(suppliers)
      .where(and(eq(suppliers.userId, userId), eq(suppliers.status, 'active'))),
  ]);
  return [
    ...companyList.map((item) => ({
      href:
        item.role === 'COMPANY_ADMIN'
          ? '/company/' + item.companyId
          : '/officer/' + item.companyId,
      name: item.name,
      role:
        item.role === 'COMPANY_ADMIN' ? 'Admin perusahaan' : 'Petugas lapangan',
    })),
    ...farmerList.map(() => ({
      href: '/farmer/dashboard',
      name: 'Kemitraan tani',
      role: 'Petani',
    })),
    ...supplierList.map((item) => ({
      href: '/supplier/dashboard',
      name: item.name,
      role: 'Kios',
    })),
  ];
}

export async function resolveWorkspaceDestination(
  userId: string,
  account?: { status: string } | null,
) {
  const current =
    account !== undefined
      ? account
      : (
          await db()
            .select({ status: users.status })
            .from(users)
            .where(eq(users.id, userId))
        )[0] ?? null;
  if (!current) return '/onboarding';
  if (current.status !== 'active') return '/workspace';
  const choices = await workspaces(userId);
  return choices.length === 1 ? choices[0].href : '/workspace';
}
