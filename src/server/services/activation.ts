import { notify } from './notifications';
import 'server-only';

import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, gt, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import {
  companies,
  companyFarmers,
  companyMembers,
  farmers,
  users,
} from '@/db/schema/identity';
import { audit, invitations } from '@/db/schema/operations';
import type { ActivationProvider } from '@/server/auth/activation-delivery';
import type { Tx } from '@/server/repositories/contracts';
import { ContractError } from './contracts';

type Admin = { companyId: string; userId: string };
type Identity = { id: string; email: string };
const hash = (token: string) =>
  createHash('sha256').update(token).digest('hex');
const tokenSchema = z.string().regex(/^[a-zA-Z0-9_-]{43}$/);
const text = z.string().trim().min(1).max(250);
const createInput = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('FIELD_OFFICER'),
    email: z.email(),
    fullName: text,
  }),
  z.object({
    role: z.literal('FARMER'),
    email: z.email(),
    fullName: text,
    address: text,
  }),
]);

export async function managedInvitations(companyId: string) {
  return db()
    .select({
      id: invitations.id,
      fullName: users.fullName,
      email: invitations.email,
      role: invitations.role,
      expiresAt: invitations.expiresAt,
      sentAt: invitations.sentAt,
      acceptedAt: invitations.acceptedAt,
      pending: users.activationPending,
    })
    .from(invitations)
    .innerJoin(users, eq(users.id, invitations.targetUserId))
    .where(
      and(eq(invitations.companyId, companyId), isNull(invitations.revokedAt)),
    )
    .orderBy(desc(invitations.createdAt))
    .limit(100);
}

export async function issueActivation(
  admin: Admin,
  input: unknown,
  provider: ActivationProvider,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const { companyId, userId } = admin;
  const resend = z.object({ resendId: z.uuid() }).safeParse(input);
  const create = resend.success ? null : createInput.parse(input);
  const delivery = await connection.transaction(async (tx) => {
    const [allowed] = await tx
      .select({ id: companyMembers.id })
      .from(companyMembers)
      .innerJoin(users, eq(users.id, companyMembers.userId))
      .innerJoin(companies, eq(companies.id, companyMembers.companyId))
      .where(
        and(
          eq(companyMembers.companyId, companyId),
          eq(companyMembers.userId, userId),
          eq(companyMembers.role, 'COMPANY_ADMIN'),
          eq(companyMembers.status, 'active'),
          eq(users.status, 'active'),
          eq(companies.status, 'active'),
        ),
      )
      .for('update', { of: companies });
    if (!allowed) throw new ContractError('Akses ditolak.', 403);

    let email = create?.email.toLowerCase() ?? '';
    let role = create?.role;
    let targetUserId: string;
    if (resend.success) {
      const [invite] = await tx
        .select()
        .from(invitations)
        .where(
          and(
            eq(invitations.id, resend.data.resendId),
            eq(invitations.companyId, companyId),
            isNull(invitations.acceptedAt),
            isNull(invitations.revokedAt),
          ),
        )
        .for('update');
      if (!invite?.targetUserId)
        throw new ContractError('Aktivasi tertunda tidak ditemukan.', 404);
      email = invite.email;
      role = invite.role;
      targetUserId = invite.targetUserId;
    } else if (create) {
      // Per-email lock also covers simultaneous provisioning by different companies.
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${email}, 0))`,
      );
      targetUserId = await prepareAccount(
        tx,
        companyId,
        { ...create, email },
        provider,
      );
    } else throw new ContractError('Periksa data akun.', 400);

    const [recent] = await tx
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.companyId, companyId),
          eq(invitations.email, email),
          eq(invitations.role, role!),
          isNull(invitations.acceptedAt),
          isNull(invitations.revokedAt),
        ),
      )
      .orderBy(desc(invitations.createdAt))
      .limit(1)
      .for('update');
    if (recent && recent.createdAt.getTime() > Date.now() - 60000) {
      throw new ContractError('Tunggu satu menit sebelum mengirim ulang.', 429);
    }

    const token = randomBytes(32).toString('base64url');
    await tx
      .update(invitations)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(invitations.companyId, companyId),
          eq(invitations.email, email),
          eq(invitations.role, role!),
          isNull(invitations.acceptedAt),
          isNull(invitations.revokedAt),
        ),
      );
    const [invite] = await tx
      .insert(invitations)
      .values({
        companyId,
        email,
        role: role!,
        invitedBy: userId,
        targetUserId,
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + 86400000),
      })
      .returning({ id: invitations.id });
    await tx.insert(audit).values({
      companyId,
      actorId: userId,
      action: resend.success ? 'activation.resend' : 'activation.issue',
      targetId: invite.id,
    });
    return { email, token, id: invite.id };
  });

  const sent = await provider.sendEmail(
    delivery.email,
    delivery.token,
    delivery.id,
  );
  if (sent)
    await connection
      .update(invitations)
      .set({ sentAt: new Date() })
      .where(eq(invitations.id, delivery.id));
  return { id: delivery.id, sent };
}

async function prepareAccount(
  tx: Tx,
  companyId: string,
  input: z.infer<typeof createInput>,
  provider: ActivationProvider,
) {
  const [existing] = await tx
    .select()
    .from(users)
    .where(eq(users.email, input.email))
    .for('update');
  let targetUserId = existing?.id;
  if (existing && existing.status !== 'active' && !existing.activationPending) {
    throw new ContractError('Akun sudah terdaftar dalam keadaan nonaktif.');
  }

  if (!targetUserId) {
    const [auth] = await tx.execute<{ id: string; managed: boolean }>(sql`
      select id, coalesce(raw_app_meta_data->>'agrinara_managed_activation', '') = 'true' managed
      from auth.users where lower(email)=${input.email} and deleted_at is null
    `);
    if (auth && !auth.managed) {
      throw new ContractError(
        'Pemilik email perlu menyelesaikan profil akunnya dahulu.',
      );
    }
    targetUserId = auth?.id ?? (await provider.createAccount(input.email));
    await tx.insert(users).values({
      id: targetUserId,
      email: input.email,
      fullName: input.fullName,
      status: 'inactive',
      activationPending: true,
    });
  }

  const [farmer] = await tx
    .select()
    .from(farmers)
    .where(eq(farmers.userId, targetUserId));
  const memberships = await tx
    .select()
    .from(companyMembers)
    .where(eq(companyMembers.userId, targetUserId));

  if (input.role === 'FIELD_OFFICER') {
    if (
      farmer ||
      (existing && !memberships.some((row) => row.role === 'FIELD_OFFICER'))
    ) {
      throw new ContractError('Email sudah terdaftar dengan peran lain.');
    }
    const membership = memberships.find((row) => row.companyId === companyId);
    if (membership) {
      if (
        membership.status !== 'inactive' ||
        membership.role !== 'FIELD_OFFICER'
      ) {
        throw new ContractError('Petugas sudah menjadi anggota perusahaan.');
      }
      const [pending] = await tx
        .select({ id: invitations.id })
        .from(invitations)
        .where(
          and(
            eq(invitations.companyId, companyId),
            eq(invitations.targetUserId, targetUserId),
            isNull(invitations.acceptedAt),
            isNull(invitations.revokedAt),
          ),
        )
        .limit(1);
      if (!pending)
        throw new ContractError('Keanggotaan petugas dinonaktifkan.');
    } else {
      await tx.insert(companyMembers).values({
        companyId,
        userId: targetUserId,
        role: 'FIELD_OFFICER',
        status: 'inactive',
      });
    }
  } else {
    if (memberships.length || (existing && !farmer)) {
      throw new ContractError('Email sudah terdaftar dengan peran lain.');
    }
    const [created] = farmer
      ? [farmer]
      : await tx
          .insert(farmers)
          .values({
            userId: targetUserId,
            address: input.address,
            status: 'inactive',
          })
          .returning({ id: farmers.id });
    const [partner] = await tx
      .select()
      .from(companyFarmers)
      .where(
        and(
          eq(companyFarmers.companyId, companyId),
          eq(companyFarmers.farmerId, created.id),
        ),
      );
    if (partner && partner.partnershipStatus !== 'pending') {
      throw new ContractError(
        'Petani sudah memiliki kemitraan di perusahaan ini.',
      );
    }
    if (!partner)
      await tx
        .insert(companyFarmers)
        .values({ companyId, farmerId: created.id });
  }
  return targetUserId;
}

export async function tokenDetails(token: string) {
  if (!tokenSchema.safeParse(token).success) return null;
  const [invite] = await db()
    .select({
      pending: users.activationPending,
      role: invitations.role,
      target: invitations.targetUserId,
      company: companies.name,
      email: invitations.email,
    })
    .from(invitations)
    .leftJoin(users, eq(users.id, invitations.targetUserId))
    .innerJoin(companies, eq(companies.id, invitations.companyId))
    .where(
      and(
        eq(invitations.tokenHash, hash(token)),
        isNull(invitations.revokedAt),
        isNull(invitations.acceptedAt),
        gt(invitations.expiresAt, new Date()),
        eq(companies.status, 'active'),
      ),
    );
  return invite ? { ...invite, managed: Boolean(invite.target) } : null;
}

export async function finishActivation(
  input: unknown,
  identity: Identity | null,
  provider: ActivationProvider,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const { token, password } = z
    .object({
      token: tokenSchema,
      password: z.string().min(8).max(72).optional(),
    })
    .parse(input);
  return connection.transaction(async (tx) => {
    const [invite] = await tx
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.tokenHash, hash(token)),
          isNull(invitations.revokedAt),
          isNull(invitations.acceptedAt),
          gt(invitations.expiresAt, new Date()),
        ),
      )
      .for('update');
    if (!invite?.targetUserId)
      throw new ContractError('Tautan aktivasi tidak berlaku.', 410);
    const [account] = await tx
      .select()
      .from(users)
      .where(eq(users.id, invite.targetUserId))
      .for('update');
    const [company] = await tx
      .select({ id: companies.id })
      .from(companies)
      .where(
        and(eq(companies.id, invite.companyId), eq(companies.status, 'active')),
      );
    if (!account || account.email !== invite.email || !company) {
      throw new ContractError('Tautan aktivasi tidak berlaku.', 410);
    }
    const [auth] = await tx.execute<{ email: string }>(sql`
      select email from auth.users where id=${account.id} and deleted_at is null
    `);
    if (auth?.email?.toLowerCase() !== invite.email) {
      throw new ContractError('Email akun sudah berubah.', 409);
    }
    if (account.activationPending) {
      if (!password)
        throw new ContractError('Buat kata sandi minimal 8 karakter.', 400);
      await tx
        .update(users)
        .set({ activationPending: false, status: 'active' })
        .where(eq(users.id, account.id));
    } else if (
      account.status !== 'active' ||
      identity?.id !== account.id ||
      identity.email.toLowerCase() !== invite.email
    ) {
      throw new ContractError('Masuk dengan email tujuan aktivasi.', 401);
    }

    if (invite.role === 'FIELD_OFFICER') {
      const [member] = await tx
        .update(companyMembers)
        .set({ status: 'active' })
        .where(
          and(
            eq(companyMembers.companyId, invite.companyId),
            eq(companyMembers.userId, account.id),
            eq(companyMembers.role, 'FIELD_OFFICER'),
            eq(companyMembers.status, 'inactive'),
          ),
        )
        .returning();
      if (!member)
        throw new ContractError('Keanggotaan petugas tidak dapat diaktifkan.');
    } else {
      const [farmer] = account.activationPending
        ? await tx
            .update(farmers)
            .set({ status: 'active' })
            .where(eq(farmers.userId, account.id))
            .returning()
        : await tx
            .select()
            .from(farmers)
            .where(
              and(eq(farmers.userId, account.id), eq(farmers.status, 'active')),
            );
      if (!farmer)
        throw new ContractError('Profil petani tidak dapat diaktifkan.');
      const [partner] = await tx
        .update(companyFarmers)
        .set({ partnershipStatus: 'active', joinedAt: new Date() })
        .where(
          and(
            eq(companyFarmers.companyId, invite.companyId),
            eq(companyFarmers.farmerId, farmer.id),
            eq(companyFarmers.partnershipStatus, 'pending'),
          ),
        )
        .returning();
      if (!partner)
        throw new ContractError('Kemitraan petani tidak dapat diaktifkan.');
    }

    await tx
      .update(invitations)
      .set({ acceptedAt: new Date() })
      .where(eq(invitations.id, invite.id));
    await tx.insert(audit).values({
      companyId: invite.companyId,
      actorId: account.id,
      action: 'activation.accept',
      targetId: invite.id,
    });
    if (account.activationPending && password) {
      await provider.setFirstPassword(account.id, password);
    }
    await notify(tx, 'activation.accepted', {
      companyId: invite.companyId,
      detail: `${account.fullName} (${account.email})`,
    });
    return { email: account.email, first: account.activationPending };
  });
}
