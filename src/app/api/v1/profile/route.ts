import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { farmers, suppliers, users } from '@/db/schema/identity';
import { profile } from '@/server/auth/access';
import { invalidateReadCache } from '@/server/read-cache';
import { profileAvatarHref } from '@/server/services/profile-avatar';

const headers = { 'Cache-Control': 'private, no-store' };

const fail = (status: number, message: string) =>
  Response.json({ success: false, error: { message } }, { status, headers });

const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(120, 'Nama lengkap maksimal 120 karakter.')
      .optional(),
    phone: z
      .string()
      .trim()
      .min(6, 'Nomor telepon minimal 6 karakter.')
      .max(30, 'Nomor telepon maksimal 30 karakter.')
      .nullable()
      .optional(),
    address: z
      .string()
      .trim()
      .min(5, 'Alamat minimal 5 karakter.')
      .max(300, 'Alamat maksimal 300 karakter.')
      .optional(),
    supplierName: z
      .string()
      .trim()
      .min(2, 'Nama kios minimal 2 karakter.')
      .max(120, 'Nama kios maksimal 120 karakter.')
      .optional(),
    latitude: z
      .string()
      .trim()
      .regex(/^-?\d{1,3}(\.\d{1,7})?$/, 'Format lintang tidak valid.')
      .refine((v) => Math.abs(Number(v)) <= 90, 'Lintang harus -90 s.d. 90.')
      .optional(),
    longitude: z
      .string()
      .trim()
      .regex(/^-?\d{1,3}(\.\d{1,7})?$/, 'Format bujur tidak valid.')
      .refine((v) => Math.abs(Number(v)) <= 180, 'Bujur harus -180 s.d. 180.')
      .optional(),
  })
  .refine(
    (data) =>
      data.fullName !== undefined ||
      data.phone !== undefined ||
      data.address !== undefined ||
      data.supplierName !== undefined ||
      data.latitude !== undefined ||
      data.longitude !== undefined,
    { message: 'Minimal satu kolom profil harus diisi.' },
  );

export async function GET() {
  const account = await profile();
  if (!account) return fail(401, 'Silakan masuk.');
  if (account.status !== 'active') return fail(403, 'Akun nonaktif.');

  const [[farmer], [supplier]] = await Promise.all([
    db().select().from(farmers).where(eq(farmers.userId, account.id)),
    db().select().from(suppliers).where(eq(suppliers.userId, account.id)),
  ]);

  return Response.json(
    {
      success: true,
      data: {
        user: {
          id: account.id,
          fullName: account.fullName,
          email: account.email,
          phone: account.phone,
          avatarUrl: profileAvatarHref(account.avatarUrl),
        },
        farmer: farmer
          ? {
              id: farmer.id,
              farmerCode: farmer.farmerCode,
              address: farmer.address,
            }
          : null,
        supplier: supplier
          ? {
              id: supplier.id,
              name: supplier.name,
              supplierCode: supplier.supplierCode,
              phone: supplier.phone,
              address: supplier.address,
            }
          : null,
      },
    },
    { headers },
  );
}

export async function PATCH(request: Request) {
  const account = await profile();
  if (!account) return fail(401, 'Silakan masuk.');
  if (account.status !== 'active') return fail(403, 'Akun nonaktif.');

  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return fail(415, 'Gunakan JSON.');
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return fail(400, 'Format JSON tidak valid.');
  }

  const parsed = updateProfileSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return fail(400, firstIssue?.message ?? 'Data profil tidak valid.');
  }

  const input = parsed.data;
  const normalizedPhone =
    input.phone === undefined
      ? undefined
      : input.phone === null || input.phone === ''
        ? null
        : input.phone;

  const updated = await db().transaction(async (tx) => {
    const [existingFarmer] = await tx
      .select()
      .from(farmers)
      .where(eq(farmers.userId, account.id));
    const [existingSupplier] = await tx
      .select()
      .from(suppliers)
      .where(eq(suppliers.userId, account.id));

    const userPatch: Partial<typeof users.$inferInsert> = {};
    if (input.fullName !== undefined) userPatch.fullName = input.fullName;
    if (normalizedPhone !== undefined) userPatch.phone = normalizedPhone;

    let nextUser = account;
    if (Object.keys(userPatch).length > 0) {
      const [row] = await tx
        .update(users)
        .set(userPatch)
        .where(eq(users.id, account.id))
        .returning();
      if (row) nextUser = row;
    }

    let nextFarmer = existingFarmer ?? null;
    if (existingFarmer && input.address !== undefined) {
      const [row] = await tx
        .update(farmers)
        .set({ address: input.address })
        .where(eq(farmers.id, existingFarmer.id))
        .returning();
      if (row) nextFarmer = row;
    }

    let nextSupplier = existingSupplier ?? null;
    if (existingSupplier) {
      const supplierPatch: Partial<typeof suppliers.$inferInsert> = {};
      if (input.supplierName !== undefined) {
        supplierPatch.name = input.supplierName;
      }
      if (input.address !== undefined) {
        supplierPatch.address = input.address;
      }
      if (input.latitude !== undefined) {
        supplierPatch.latitude = input.latitude;
      }
      if (input.longitude !== undefined) {
        supplierPatch.longitude = input.longitude;
      }
      if (normalizedPhone) {
        supplierPatch.phone = normalizedPhone;
      }
      if (Object.keys(supplierPatch).length > 0) {
        const [row] = await tx
          .update(suppliers)
          .set(supplierPatch)
          .where(eq(suppliers.id, existingSupplier.id))
          .returning();
        if (row) nextSupplier = row;
      }
    }

    return { nextUser, nextFarmer, nextSupplier };
  });

  invalidateReadCache((key) => !key.includes(':weather:'));

  return Response.json(
    {
      success: true,
      data: {
        user: {
          id: updated.nextUser.id,
          fullName: updated.nextUser.fullName,
          email: updated.nextUser.email,
          phone: updated.nextUser.phone,
          avatarUrl: profileAvatarHref(updated.nextUser.avatarUrl),
        },
        farmer: updated.nextFarmer
          ? {
              id: updated.nextFarmer.id,
              farmerCode: updated.nextFarmer.farmerCode,
              address: updated.nextFarmer.address,
            }
          : null,
        supplier: updated.nextSupplier
          ? {
              id: updated.nextSupplier.id,
              name: updated.nextSupplier.name,
              supplierCode: updated.nextSupplier.supplierCode,
              phone: updated.nextSupplier.phone,
              address: updated.nextSupplier.address,
            }
          : null,
      },
    },
    { headers },
  );
}
