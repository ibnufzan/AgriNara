import { notify } from './notifications';
import 'server-only';

import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, inArray, isNull, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { assignments, contracts, farms } from '@/db/schema/contracts';
import {
  companies,
  companyFarmers,
  companyMembers,
  companySuppliers,
  farmers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { audit, invitations } from '@/db/schema/operations';
import { appUrl } from '@/server/auth/config';
import type { Tx } from '@/server/repositories/contracts';
import { ContractError } from './contracts';

type Admin = { companyId: string; userId: string };
const text = z.string().trim().min(1).max(250);
const uuid = z.uuid();
function pendingOfficer(companyId: string) {
  return sql<boolean>`exists (
    select 1 from invitations i where i.company_id=${companyId}
    and i.target_user_id=${companyMembers.userId}
    and i.target_role='FIELD_OFFICER' and i.accepted_at is null and i.revoked_at is null
  )`;
}

const hash = (token: string) =>
  createHash('sha256').update(token).digest('hex');
const optionalCoord = (limit: number) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (/^-?\d{1,3}(\.\d{1,7})?$/.test(value) &&
          Math.abs(Number(value)) <= limit),
    )
    .transform((value) => (value === '' ? null : value))
    .optional();

const companyFields = z.object({
  name: text,
  industry: text,
  address: text,
  phone: z.string().trim().max(32),
  latitude: optionalCoord(90),
  longitude: optionalCoord(180),
});

export async function partnerData(companyId: string) {
  const [company, growers, officers, parcels, kiosks] = await Promise.all([
    db().select().from(companies).where(eq(companies.id, companyId)),
    db()
      .select({
        id: farmers.id,
        name: users.fullName,
        address: farmers.address,
        status: companyFarmers.partnershipStatus,
        officerId: assignments.officerId,
      })
      .from(companyFarmers)
      .innerJoin(farmers, eq(farmers.id, companyFarmers.farmerId))
      .innerJoin(users, eq(users.id, farmers.userId))
      .leftJoin(
        assignments,
        and(
          eq(assignments.companyId, companyId),
          eq(assignments.farmerId, farmers.id),
          isNull(assignments.endedAt),
        ),
      )
      .where(eq(companyFarmers.companyId, companyId))
      .orderBy(users.fullName),
    db()
      .select({
        id: companyMembers.id,
        name: users.fullName,
        email: users.email,
        status: companyMembers.status,
        pending: pendingOfficer(companyId),
        approvalLimit: companyMembers.approvalLimit,
      })
      .from(companyMembers)
      .innerJoin(users, eq(users.id, companyMembers.userId))
      .where(
        and(
          eq(companyMembers.companyId, companyId),
          eq(companyMembers.role, 'FIELD_OFFICER'),
        ),
      )
      .orderBy(users.fullName),
    db().select().from(farms).where(eq(farms.companyId, companyId)),
    db()
      .select({
        id: companySuppliers.id,
        supplierId: suppliers.id,
        name: suppliers.name,
        address: suppliers.address,
        status: companySuppliers.partnershipStatus,
      })
      .from(companySuppliers)
      .innerJoin(suppliers, eq(suppliers.id, companySuppliers.supplierId))
      .where(eq(companySuppliers.companyId, companyId))
      .orderBy(suppliers.name),
  ]);
  return { company: company[0], growers, officers, parcels, kiosks };
}

export async function changePartner(
  admin: Admin,
  operation: string,
  input: unknown,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const { companyId, userId: actorId } = admin;
  return connection.transaction(async (tx) => {
    const [allowed] = await tx.execute(sql`
      select m.id from company_members m join companies c on c.id=m.company_id
      join users u on u.id=m.user_id where m.company_id=${companyId}
      and m.user_id=${actorId} and m.role='COMPANY_ADMIN' and m.status='active'
      and c.status='active' and u.status='active' for update of c for share of m,u
    `);
    if (!allowed) throw new ContractError('Akses ditolak.', 403);

    const record = async (action: string, targetId: string) => {
      await tx.insert(audit).values({ companyId, actorId, action, targetId });
    };

    if (operation === 'profile') {
      await tx
        .update(companies)
        .set(companyFields.parse(input))
        .where(eq(companies.id, companyId));
      await record('company.update', companyId);
      return {};
    }

    if (operation === 'invite') {
      const { email, role } = z
        .object({
          email: z
            .email()
            .max(254)
            .transform((value) => value.toLowerCase()),
          role: z.enum(['FIELD_OFFICER', 'FARMER']),
        })
        .parse(input);
      const token = randomBytes(32).toString('base64url');
      const [invite] = await tx
        .insert(invitations)
        .values({
          companyId,
          email,
          role,
          tokenHash: hash(token),
          invitedBy: actorId,
          expiresAt: new Date(Date.now() + 7 * 86400000),
        })
        .returning({ id: invitations.id });
      await record('partner.invite', invite.id);
      return { url: appUrl('/invitation?token=' + token).href };
    }

    if (
      operation === 'farm' ||
      operation === 'assign' ||
      operation === 'farmer-status'
    ) {
      const { farmerId } = z.object({ farmerId: uuid }).parse(input);
      const [partner] = await tx
        .select()
        .from(companyFarmers)
        .where(
          and(
            eq(companyFarmers.companyId, companyId),
            eq(companyFarmers.farmerId, farmerId),
          ),
        );
      if (!partner) throw new ContractError('Petani tidak ditemukan.', 404);

      if (operation === 'farmer-status') {
        if (partner.partnershipStatus === 'pending') {
          throw new ContractError('Petani masih menunggu aktivasi email.');
        }
        const { status } = z
          .object({ status: z.enum(['active', 'inactive']) })
          .parse(input);
        if (status === 'inactive') {
          const [open] = await tx
            .select({ id: contracts.id })
            .from(contracts)
            .where(
              and(
                eq(contracts.companyId, companyId),
                eq(contracts.farmerId, farmerId),
                inArray(contracts.status, [
                  'PENDING_ACCEPTANCE',
                  'ACCEPTED',
                  'ACTIVE',
                  'SUSPENDED',
                ]),
              ),
            )
            .limit(1);
          if (open) {
            throw new ContractError(
              'Selesaikan kontrak berjalan sebelum menonaktifkan mitra.',
            );
          }
        }
        await tx
          .update(companyFarmers)
          .set({ partnershipStatus: status })
          .where(eq(companyFarmers.id, partner.id));
        if (status === 'inactive')
          await tx
            .update(assignments)
            .set({ endedAt: new Date() })
            .where(
              and(
                eq(assignments.companyId, companyId),
                eq(assignments.farmerId, farmerId),
                isNull(assignments.endedAt),
              ),
            );
        await record('farmer.' + status, farmerId);
        return {};
      }
      if (partner.partnershipStatus === 'inactive') {
        throw new ContractError('Kemitraan petani belum aktif.');
      }

      if (operation === 'farm') {
        const values = z
          .object({
            name: text,
            address: text,
            latitude: z
              .string()
              .regex(/^-?\d{1,3}(\.\d{1,7})?$/)
              .refine((value) => Math.abs(Number(value)) <= 90),
            longitude: z
              .string()
              .regex(/^-?\d{1,3}(\.\d{1,7})?$/)
              .refine((value) => Math.abs(Number(value)) <= 180),
            area: z
              .string()
              .regex(/^\d{1,8}(\.\d{1,4})?$/)
              .refine((value) => Number(value) > 0),
          })
          .parse(input);
        const [farm] = await tx
          .insert(farms)
          .values({ ...values, companyId, farmerId })
          .returning({ id: farms.id });
        await record('farm.create', farm.id);
        return {};
      }

      const { officerId } = z
        .object({ officerId: z.union([uuid, z.literal('')]) })
        .parse(input);
      if (officerId) {
        const [officer] = await tx
          .select({ id: companyMembers.id })
          .from(companyMembers)
          .innerJoin(users, eq(users.id, companyMembers.userId))
          .where(
            and(
              eq(companyMembers.id, officerId),
              eq(companyMembers.companyId, companyId),
              eq(companyMembers.role, 'FIELD_OFFICER'),
              or(
                and(
                  eq(companyMembers.status, 'active'),
                  eq(users.status, 'active'),
                ),
                pendingOfficer(companyId),
              ),
            ),
          );
        if (!officer)
          throw new ContractError('Petugas aktif tidak ditemukan.', 404);
      }
      await tx
        .update(assignments)
        .set({ endedAt: new Date() })
        .where(
          and(
            eq(assignments.companyId, companyId),
            eq(assignments.farmerId, farmerId),
            isNull(assignments.endedAt),
          ),
        );
      if (officerId)
        await tx.insert(assignments).values({
          companyId,
          farmerId,
          officerId,
          assignedBy: actorId,
        });
      await record('farmer.assign', farmerId);
      return {};
    }

    if (operation === 'officer') {
      const { memberId, status, limit } = z
        .object({
          memberId: uuid,
          status: z.enum(['active', 'inactive']),
          limit: z.string().regex(/^\d{0,15}$/),
        })
        .parse(input);
      const [member] = await tx
        .select({ pending: pendingOfficer(companyId) })
        .from(companyMembers)
        .where(
          and(
            eq(companyMembers.id, memberId),
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.role, 'FIELD_OFFICER'),
          ),
        );
      if (member?.pending && status === 'active') {
        throw new ContractError('Petugas masih menunggu aktivasi email.');
      }
      const [officer] = await tx
        .update(companyMembers)
        .set({
          status,
          approvalLimit: limit ? BigInt(limit) : null,
        })
        .where(
          and(
            eq(companyMembers.id, memberId),
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.role, 'FIELD_OFFICER'),
          ),
        )
        .returning();
      if (!officer) throw new ContractError('Petugas tidak ditemukan.', 404);
      if (status === 'inactive' && !member?.pending) {
        await tx
          .update(assignments)
          .set({ endedAt: new Date() })
          .where(
            and(
              eq(assignments.companyId, companyId),
              eq(assignments.officerId, memberId),
              isNull(assignments.endedAt),
            ),
          );
      }
      await record('officer.update', memberId);
      return {};
    }

    if (operation === 'supplier-add') {
      const { email } = z
        .object({ email: z.email().transform((value) => value.toLowerCase()) })
        .parse(input);
      const [supplier] = await tx
        .select({ id: suppliers.id, name: suppliers.name })
        .from(suppliers)
        .innerJoin(users, eq(users.id, suppliers.userId))
        .where(
          and(
            eq(users.email, email),
            eq(suppliers.status, 'active'),
            eq(users.status, 'active'),
          ),
        );
      if (!supplier)
        throw new ContractError('Kios terdaftar tidak ditemukan.', 404);
      const [partner] = await tx
        .insert(companySuppliers)
        .values({
          companyId,
          supplierId: supplier.id,
        })
        .onConflictDoNothing()
        .returning({ id: companySuppliers.id });
      if (partner) {
        await record('supplier.add', partner.id);
        await notify(tx, 'supplier.invited', {
          companyId,
          supplierId: supplier.id,
          detail: supplier.name,
        });
      }
      return {};
    }

    if (operation === 'supplier-status') {
      const { id, status } = z
        .object({ id: uuid, status: z.enum(['active', 'inactive']) })
        .parse(input);
      const [row] = await tx
        .update(companySuppliers)
        .set({
          partnershipStatus: status,
          ...(status === 'active'
            ? { approvedBy: actorId, approvedAt: new Date() }
            : {}),
        })
        .where(
          and(
            eq(companySuppliers.id, id),
            eq(companySuppliers.companyId, companyId),
          ),
        )
        .returning();
      if (!row) throw new ContractError('Kemitraan kios tidak ditemukan.', 404);
      await record('supplier.' + status, id);
      if (status === 'active') {
        await notify(tx, 'supplier.approved', {
          companyId,
          supplierId: row.supplierId,
        });
      }
      return {};
    }
    throw new ContractError('Tindakan tidak ditemukan.', 404);
  });
}

export async function acceptInvitation(
  identity: { id: string; email: string },
  input: unknown,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const { token, fullName, address } = z
    .object({
      token: z.string().regex(/^[a-zA-Z0-9_-]{43}$/),
      fullName: text,
      address: z.string().trim().max(250),
    })
    .parse(input);
  const email = identity.email.toLowerCase();
  return connection.transaction(async (tx) => {
    const [invite] = await tx
      .select({ row: invitations })
      .from(invitations)
      .innerJoin(companies, eq(companies.id, invitations.companyId))
      .where(
        and(
          eq(invitations.tokenHash, hash(token)),
          eq(invitations.email, email),
          isNull(invitations.targetUserId),
          isNull(invitations.revokedAt),
          eq(companies.status, 'active'),
          isNull(invitations.acceptedAt),
          gt(invitations.expiresAt, new Date()),
        ),
      )
      .for('update', { of: invitations });
    if (!invite)
      throw new ContractError(
        'Undangan sudah tidak berlaku atau email berbeda.',
      );
    const { id, companyId, role } = invite.row;
    await tx
      .insert(users)
      .values({ id: identity.id, fullName, email })
      .onConflictDoNothing();
    const [account] = await tx
      .select()
      .from(users)
      .where(eq(users.id, identity.id))
      .for('update');
    if (account?.status !== 'active')
      throw new ContractError('Akun belum aktif.', 403);
    if (role === 'FARMER') {
      if (!address) throw new ContractError('Isi alamat petani.', 400);
      await tx
        .insert(farmers)
        .values({ userId: identity.id, address })
        .onConflictDoNothing();
      const [farmer] = await tx
        .select()
        .from(farmers)
        .where(eq(farmers.userId, identity.id));
      if (farmer.status !== 'active')
        throw new ContractError('Profil petani nonaktif.', 403);
      await tx
        .insert(companyFarmers)
        .values({
          companyId,
          farmerId: farmer.id,
          partnershipStatus: 'active',
          joinedAt: new Date(),
        })
        .onConflictDoNothing();
    } else {
      const [member] = await tx
        .insert(companyMembers)
        .values({
          companyId,
          userId: identity.id,
          role,
        })
        .onConflictDoNothing()
        .returning();
      if (!member)
        throw new ContractError('Akun sudah terdaftar di perusahaan ini.');
    }
    await tx
      .update(invitations)
      .set({ acceptedAt: new Date() })
      .where(eq(invitations.id, id));
    await tx.insert(audit).values({
      companyId,
      actorId: identity.id,
      action: 'partner.accept',
      targetId: id,
    });
  });
}
