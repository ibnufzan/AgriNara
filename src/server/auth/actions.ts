'use server';

import { eq, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { ContractError } from '@/server/services/contracts';
import {
  companies,
  companyMembers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { signUpPublic, type PublicRole } from './signup';
import { signIn } from './sign-in';
import { provisionAccountFromMetadata } from './provision';
import { resolveWorkspaceDestination, verifiedUser } from './access';
import { authClient } from './client';
import { appUrl } from './config';
import {
  buildHintCookieOptions,
  SESSION_HINT_COOKIE,
} from './cookie-options';
import { invalidateReadCache } from '@/server/read-cache';

const password = z.string().min(8).max(72);

function notice(path: string, code: string): never {
  redirect(path + '?notice=' + code);
}

export async function login(form: FormData) {
  let destination = '/workspace';
  try {
    destination = await signIn(Object.fromEntries(form));
  } catch (error) {
    if (error instanceof ContractError) {
      if (error.status === 503) notice('/login', 'unavailable');
      if (error.status === 429) notice('/login', 'login_limit');
      if (error.status === 403) notice('/login', 'account_inactive');
      if (error.status === 401) notice('/login', 'invalid');
    }
    notice('/login', error instanceof z.ZodError ? 'invalid' : 'failed');
  }
  redirect(destination);
}

export async function loginWithGoogle() {
  const client = await authClient();
  if (!client) notice('/login', 'unavailable');
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: appUrl('/auth/confirm').href,
    },
  });
  if (error || !data.url) {
    notice('/login', 'google_unavailable');
  }
  redirect(data.url);
}

async function register(kind: PublicRole, form: FormData) {
  let verified = false;
  let signedUpUser: Awaited<ReturnType<typeof signUpPublic>>['user'] = null;
  try {
    const result = await signUpPublic(kind, Object.fromEntries(form));
    verified = result.verified;
    signedUpUser = result.user;
  } catch (error) {
    const path = '/register?kind=' + kind + '&notice=';
    if (error instanceof ContractError) {
      if (error.status === 409) redirect(path + 'email_exists');
      if (error.status === 429) redirect(path + 'email_limit');
      if (error.status === 403) redirect(path + 'email_restricted');
      if (error.status === 503) redirect(path + 'unavailable');
    }
    redirect(path + (error instanceof z.ZodError ? 'invalid' : 'failed'));
  }
  if (verified) {
    const user = (await verifiedUser()) ?? signedUpUser;
    if (user) {
      await provisionAccountFromMetadata(user);
      redirect(await resolveWorkspaceDestination(user.id));
    }
    redirect('/workspace');
  }
  redirect('/register?kind=' + kind + '&notice=check_email');
}

export async function registerCompany(form: FormData) {
  return register('company', form);
}

export async function registerSupplier(form: FormData) {
  return register('supplier', form);
}

export async function forgot(form: FormData) {
  const email = z.email().max(254).safeParse(form.get('email'));
  if (!email.success) notice('/forgot-password', 'invalid');
  const client = await authClient();
  if (!client) notice('/forgot-password', 'unavailable');
  await client.auth.resetPasswordForEmail(email.data, {
    redirectTo: appUrl('/auth/confirm?next=/reset-password').href,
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
  const jar = await cookies();
  jar.set(SESSION_HINT_COOKIE, '', buildHintCookieOptions(true));
  invalidateReadCache();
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
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${email}, 0))`,
    );
    const [existing] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, identity.id));
    if (existing || identity.app_metadata.agrinara_managed_activation) return;
    const kind = identity.user_metadata.registration_kind;
    if ((kind === 'company' || kind === 'supplier') && input.kind !== kind)
      return;
    const metaPhone =
      typeof identity.user_metadata.phone === 'string' &&
      identity.user_metadata.phone.trim() !== ''
        ? identity.user_metadata.phone.trim()
        : null;
    await tx
      .insert(users)
      .values({
        id: identity.id,
        email,
        fullName: input.fullName,
        phone: input.kind === 'supplier' ? input.phone : metaPhone,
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
        phone: metaPhone,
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
  invalidateReadCache();
  redirect(await resolveWorkspaceDestination(identity.id));
}
