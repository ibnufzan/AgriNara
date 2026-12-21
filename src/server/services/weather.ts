import 'server-only';

import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { farms } from '@/db/schema/contracts';

const forecastResponse = z.object({
  current: z.object({
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    time: z.string(),
  }),
  daily: z
    .object({
      time: z.array(z.string()),
      temperature_2m_max: z.array(z.number()),
      temperature_2m_min: z.array(z.number()),
      precipitation_sum: z.array(z.number()),
      precipitation_probability_max: z.array(z.number().nullable()).optional(),
      weather_code: z.array(z.number()).optional(),
    })
    .optional(),
});

export type DailyForecast = {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  rainProbability: number | null;
  weatherCode: number | null;
  condition: string;
};

export type FieldWeatherReport = {
  farm: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  precipitation: number;
  time: string;
  daily: DailyForecast[];
  highRainAlert: boolean;
  alertSummary: string | null;
};

function describeWmoCode(code: number | null): string {
  if (code === null) return 'Berawan';
  if (code === 0) return 'Cerah';
  if (code <= 3) return 'Cerah Berawan';
  if (code === 45 || code === 48) return 'Berkabut';
  if (code >= 51 && code <= 57) return 'Gerimis';
  if (code >= 61 && code <= 67) return 'Hujan';
  if (code >= 80 && code <= 82) return 'Hujan Lebat';
  if (code >= 95) return 'Badai Petir';
  return 'Berawan';
}

export async function weatherByCoordinates(
  farmName: string,
  latitude: string,
  longitude: string,
): Promise<FieldWeatherReport | null> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude,
    longitude,
    current: 'temperature_2m,relative_humidity_2m,precipitation',
    daily:
      'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code',
    forecast_days: '5',
    timezone: 'Asia/Jakarta',
  }).toString();

  try {
    const response = await fetch(url, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return null;
    const payload = forecastResponse.safeParse(await response.json());
    if (!payload.success) return null;

    const rawDaily = payload.data.daily;
    const daily: DailyForecast[] = rawDaily
      ? rawDaily.time.map((date, idx) => {
          const code = rawDaily.weather_code?.[idx] ?? null;
          return {
            date,
            tempMax: rawDaily.temperature_2m_max[idx] ?? 0,
            tempMin: rawDaily.temperature_2m_min[idx] ?? 0,
            precipitationSum: rawDaily.precipitation_sum[idx] ?? 0,
            rainProbability:
              rawDaily.precipitation_probability_max?.[idx] ?? null,
            weatherCode: code,
            condition: describeWmoCode(code),
          };
        })
      : [];

    const heavyDays = daily.filter(
      (day) => day.precipitationSum >= 25 || (day.rainProbability ?? 0) >= 80,
    );
    const highRainAlert = heavyDays.length > 0;
    const alertSummary = highRainAlert
      ? `Potensi hujan tinggi terdeteksi pada ${heavyDays.length} hari ke depan (curah tertinggi ${Math.max(...heavyDays.map((d) => d.precipitationSum)).toFixed(1)} mm).`
      : null;

    return {
      farm: farmName,
      ...payload.data.current,
      daily,
      highRainAlert,
      alertSummary,
    };
  } catch {
    return null;
  }
}

export async function fieldWeather(
  companyId: string,
  farmId: string,
): Promise<FieldWeatherReport | null> {
  const [farm] = await db()
    .select()
    .from(farms)
    .where(and(eq(farms.companyId, companyId), eq(farms.id, farmId)));
  if (!farm) return null;

  return weatherByCoordinates(farm.name, farm.latitude, farm.longitude);
}
