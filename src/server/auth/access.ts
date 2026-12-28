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
import { cachedSupabaseJwks } from './jwks';
import { cachedRead } from '@/server/read-cache';

export type CompanyRole = 'COMPANY_ADMIN' | 'FIELD_OFFICER';

export const verifiedUser = cache(async () => {
  const client = await authClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  return !error && data.user.email_confirmed_at ? data.user : null;
});

export const verifiedSessionUserId = cache(async () => {
  const client = await authClient();
  if (!client) return null;
  const jwks = await cachedSupabaseJwks();
  const { data, error } = await client.auth.getClaims(
    undefined,
    jwks ? { jwks } : undefined,
  );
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
  return cachedRead(
    `auth:user:${userId}`,
    async () => {
      const [account] = await db()
        .select()
        .from(users)
        .where(eq(users.id, userId));
      return account ?? null;
    },
    15_000,
  );
});

export async function memberships(userId: string) {
  return cachedRead(
    `auth:memberships:${userId}`,
    () =>
      db()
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
        ),
    15_000,
  );
}

export const companyAccess = cache(
  async (companyId: string, role: CompanyRole) => {
    const userId = await verifiedSessionUserId();
    if (!userId) return null;
    return cachedRead(
      `auth:company-access:${companyId}:${role}:${userId}`,
      async () => {
        const [member] = await db()
          .select({
            memberId: companyMembers.id,
            companyId: companies.id,
            companyName: companies.name,
            userId: companyMembers.userId,
            avatarUrl: users.avatarUrl,
          })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .innerJoin(users, eq(users.id, companyMembers.userId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              eq(companyMembers.companyId, companyId),
              eq(companyMembers.role, role),
              eq(companyMembers.status, 'active'),
              eq(companies.status, 'active'),
              eq(users.status, 'active'),
            ),
          );
        return member ?? null;
      },
      15_000,
    );
  },
);

export function activeFarmer(userId: string) {
  return cachedRead(
    `auth:farmer:${userId}`,
    () =>
      db()
        .select({ id: farmers.id })
        .from(farmers)
        .where(and(eq(farmers.userId, userId), eq(farmers.status, 'active'))),
    15_000,
  );
}

export async function workspaces(userId: string) {
  const [companyList, farmerList, supplierList] = await Promise.all([
    memberships(userId),
    activeFarmer(userId),
    cachedRead(
      `auth:supplier:${userId}`,
      () =>
        db()
          .select({ name: suppliers.name })
          .from(suppliers)
          .where(
            and(eq(suppliers.userId, userId), eq(suppliers.status, 'active')),
          ),
      15_000,
    ),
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
