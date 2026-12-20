'use server';

import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import {
  companies,
  companyMembers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { verifiedUser } from './access';
import { authClient } from './client';
import { appUrl } from './config';

const password = z.string().min(8).max(72);
const credentials = z.object({
  email: z
    .email()
    .max(254)
    .transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(72),
});

function notice(path: string, code: string): never {
  redirect(path + '?notice=' + code);
}

export async function login(form: FormData) {
  const data = credentials.safeParse(Object.fromEntries(form));
  if (!data.success) notice('/login', 'invalid');
  const client = await authClient();
  if (!client) notice('/login', 'unavailable');
  const { error } = await client.auth.signInWithPassword(data.data);
  if (error) notice('/login', 'invalid');
  redirect('/workspace');
}

export async function register(form: FormData) {
  const data = credentials
    .extend({ password })
    .safeParse(Object.fromEntries(form));
  if (!data.success) notice('/register', 'invalid');
  const client = await authClient();
  if (!client) notice('/register', 'unavailable');
  const { data: result, error } = await client.auth.signUp(data.data);
  if (error) notice('/register', 'failed');
  if (result.session) redirect('/workspace');
  notice('/register', 'check_email');
}

export async function forgot(form: FormData) {
  const email = z.email().max(254).safeParse(form.get('email'));
  if (!email.success) notice('/forgot-password', 'invalid');
  const client = await authClient();
  if (!client) notice('/forgot-password', 'unavailable');
  await client.auth.resetPasswordForEmail(email.data, {
    redirectTo: appUrl('/reset-password').href,
  });
  notice('/forgot-password', 'check_email');
}

export async function reset(form: FormData) {
  const pass = password.safeParse(form.get('password'));
  if (!pass.success) notice('/reset-password', 'invalid');
  const client = await authClient();
  if (!client || !(await verifiedUser())) notice('/login', 'invalid_link');
  const { error } = await client.auth.updateUser({ password: pass.data });
  if (error) notice('/reset-password', 'failed');
  await client.auth.signOut();
  notice('/login', 'password_saved');
}

export async function logout() {
  const client = await authClient();
  await client?.auth.signOut({ scope: 'local' });
  redirect('/login');
}

const inputText = z.string().trim().min(1).max(200);
const onboardingInput = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('company'),
    fullName: inputText,
    name: inputText,
    address: inputText,
    industry: inputText,
  }),
  z.object({
    kind: z.literal('supplier'),
    fullName: inputText,
    name: inputText,
    address: inputText,
    phone: inputText,
    latitude: z.preprocess(
      (v) => (v === '' ? undefined : v),
      z.coerce.number().min(-90).max(90),
    ),
    longitude: z.preprocess(
      (v) => (v === '' ? undefined : v),
      z.coerce.number().min(-180).max(180),
    ),
  }),
]);

export async function onboard(form: FormData) {
  const identity = await verifiedUser();
  if (!identity?.email) redirect('/login');
  const data = onboardingInput.safeParse(Object.fromEntries(form));
  if (!data.success) redirect('/onboarding?notice=invalid');
  const email = identity.email.toLowerCase();
  const input = data.data;
  await db().transaction(async (tx) => {
    await tx
      .insert(users)
      .values({
        id: identity.id,
        email,
        fullName: input.fullName,
      })
      .onConflictDoNothing({ target: users.id });

    const [account] = await tx
      .select()
      .from(users)
      .where(eq(users.id, identity.id))
      .for('update');
    if (account.status !== 'active') return;
    if (input.kind === 'supplier') {
      await tx
        .insert(suppliers)
        .values({
          userId: account.id,
          name: input.name,
          address: input.address,
          phone: input.phone,
          latitude: String(input.latitude),
          longitude: String(input.longitude),
        })
        .onConflictDoNothing({ target: suppliers.userId });
      return;
    }

    const [membership] = await tx
      .select({ id: companyMembers.id })
      .from(companyMembers)
      .where(eq(companyMembers.userId, account.id))
      .limit(1);
    if (membership) return;
    const [company] = await tx
      .insert(companies)
      .values({
        name: input.name,
        email,
        address: input.address,
        industry: input.industry,
      })
      .returning({ id: companies.id });
    await tx.insert(companyMembers).values({
      userId: account.id,
      companyId: company.id,
      role: 'COMPANY_ADMIN',
    });
  });
  redirect('/workspace');
}
