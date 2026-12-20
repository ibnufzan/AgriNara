import 'server-only';

import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { farms } from '@/db/schema/contracts';

const currentWeather = z.object({
  current: z.object({
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    time: z.string(),
  }),
});

export async function fieldWeather(companyId: string, farmId: string) {
  const [farm] = await db()
    .select()
    .from(farms)
    .where(and(eq(farms.companyId, companyId), eq(farms.id, farmId)));
  if (!farm) return null;

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: farm.latitude,
    longitude: farm.longitude,
    current: 'temperature_2m,relative_humidity_2m,precipitation',
    timezone: 'Asia/Jakarta',
  }).toString();
  try {
    const response = await fetch(url, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    const payload = currentWeather.safeParse(await response.json());
    return payload.success
      ? { farm: farm.name, ...payload.data.current }
      : null;
  } catch {
    return null;
  }
}
