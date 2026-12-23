import 'server-only';

import { eq, sql } from 'drizzle-orm';
import type { User } from '@supabase/supabase-js';
import { db } from '@/db';
import {
  companies,
  companyMembers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { invalidateReadCache } from '@/server/read-cache';

const USER_AGENT = 'AgriNara/1.0 (https://agrinara.local)';

const PROVINCE_FALLBACK_COORDS: Record<string, readonly [number, number]> = {
  'Jawa Barat': [-6.597147, 106.806039],
  'Jawa Tengah': [-7.150975, 110.140259],
  'Jawa Timur': [-7.536064, 112.238402],
  'DI Yogyakarta': [-7.79558, 110.36949],
  Banten: [-6.405817, 106.064018],
  'DKI Jakarta': [-6.208763, 106.845599],
  'Sumatera Utara': [3.595196, 98.672223],
  Lampung: [-5.42921, 105.26107],
  'Sulawesi Selatan': [-5.147665, 119.432732],
  Bali: [-8.409518, 115.188919],
};

function readMetaString(
  metadata: Record<string, unknown> | undefined,
  key: string,
): string | null {
  const value = metadata?.[key];
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function resolveCoordinates(
  address: string,
  province: string | null,
): Promise<{ latitude: string; longitude: string }> {
  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.search = new URLSearchParams({
      format: 'jsonv2',
      q: address,
      countrycodes: 'id',
      limit: '1',
      'accept-language': 'id',
    }).toString();

    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const places = (await response.json()) as Array<{
        lat?: string;
        lon?: string;
      }>;
      const first = places[0];
      const lat = Number(first?.lat);
      const lon = Number(first?.lon);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        lat >= -90 &&
        lat <= 90 &&
        lon >= -180 &&
        lon <= 180
      ) {
        return {
          latitude: lat.toFixed(6).replace(/0+$/, '').replace(/\.$/, ''),
          longitude: lon.toFixed(6).replace(/0+$/, '').replace(/\.$/, ''),
        };
      }
    }
  } catch {
    // Fall back to province/default Indonesia coordinates if Nominatim is unreachable.
  }

  const [fallbackLat, fallbackLon] =
    (province && PROVINCE_FALLBACK_COORDS[province]) || [-6.597147, 106.806039];
  return {
    latitude: String(fallbackLat),
    longitude: String(fallbackLon),
  };
}

/**
 * Automatically creates `users` plus `companies`/`company_members` or `suppliers`
 * rows in PostgreSQL from verified Supabase Auth registration metadata.
 * Returns true if the account is provisioned (or already exists), false if
 * manual `/onboarding` is still required.
 */
export async function provisionAccountFromMetadata(
  identity: User,
): Promise<boolean> {
  if (!identity.email) return false;
  if (identity.app_metadata?.agrinara_managed_activation) return false;

  const meta = identity.user_metadata as Record<string, unknown> | undefined;
  const kind = readMetaString(meta, 'registration_kind');
  if (kind !== 'company' && kind !== 'supplier') return false;

  const fullName = readMetaString(meta, 'full_name');
  const organizationName = readMetaString(meta, 'organization_name');
  const phone = readMetaString(meta, 'phone');
  const address = readMetaString(meta, 'address');
  const province = readMetaString(meta, 'province');
  const industry =
    readMetaString(meta, 'industry') ?? 'Agribisnis & Kemitraan Pertanian';

  if (!fullName || !organizationName) return false;
  if (kind === 'supplier' && (!phone || !address)) return false;

  const email = identity.email.toLowerCase();

  // Check quickly before making any external geocoding call.
  const [existingUser] = await db()
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, identity.id))
    .limit(1);
  if (existingUser) return true;

  const coords =
    kind === 'supplier' && address
      ? await resolveCoordinates(address, province)
      : null;

  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${email}, 0))`,
    );

    const [alreadyExists] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, identity.id))
      .limit(1);
    if (alreadyExists) return;

    await tx
      .insert(users)
      .values({
        id: identity.id,
        email,
        fullName,
        phone,
      })
      .onConflictDoNothing({ target: users.id });

    const [account] = await tx
      .select()
      .from(users)
      .where(eq(users.id, identity.id))
      .for('update');
    if (!account || account.status !== 'active') return;

    if (kind === 'supplier') {
      await tx
        .insert(suppliers)
        .values({
          userId: account.id,
          name: organizationName,
          address: address!,
          phone: phone!,
          latitude: coords?.latitude ?? '-6.597147',
          longitude: coords?.longitude ?? '106.806039',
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
        name: organizationName,
        email,
        phone,
        address: address ?? 'Indonesia',
        industry,
      })
      .returning({ id: companies.id });

    await tx.insert(companyMembers).values({
      userId: account.id,
      companyId: company.id,
      role: 'COMPANY_ADMIN',
    });
  });

  invalidateReadCache();
  return true;
}
