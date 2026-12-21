import { z } from 'zod';
import { profile } from '@/server/auth/access';

const NO_STORE = { 'Cache-Control': 'private, no-store' };
const USER_AGENT = 'AgriNara/1.0 (https://agrinara.local)';

type NominatimAddress = {
  road?: string;
  hamlet?: string;
  village?: string;
  suburb?: string;
  city_district?: string;
  county?: string;
  city?: string;
  state?: string;
};

type NominatimPlace = {
  lat: string;
  lon: string;
  display_name: string;
  address?: NominatimAddress;
};

function formatIndonesianAddress(place: NominatimPlace): string {
  const a = place.address;
  if (!a) return place.display_name.slice(0, 240);

  const parts = [
    a.road,
    a.village ?? a.suburb ?? a.hamlet,
    a.city_district,
    a.county ?? a.city,
    a.state,
  ].filter((part): part is string => Boolean(part && part.trim()));

  const unique = Array.from(new Set(parts));
  return (unique.length ? unique.join(', ') : place.display_name).slice(0, 240);
}

function roundCoord(value: string): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return value;
  return num.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
}

const latSchema = z.coerce.number().min(-90).max(90);
const lonSchema = z.coerce.number().min(-180).max(180);

export async function GET(request: Request) {
  const account = await profile();
  if (account?.status !== 'active') {
    return Response.json(
      { success: false, error: { message: 'Silakan masuk terlebih dahulu.' } },
      { status: 401, headers: NO_STORE },
    );
  }

  const params = new URL(request.url).searchParams;
  const q = params.get('q')?.trim();
  const latRaw = params.get('lat');
  const lonRaw = params.get('lon');

  try {
    if (latRaw !== null && lonRaw !== null) {
      const lat = latSchema.safeParse(latRaw);
      const lon = lonSchema.safeParse(lonRaw);
      if (!lat.success || !lon.success) {
        return Response.json(
          {
            success: false,
            error: { message: 'Koordinat lintang atau bujur tidak valid.' },
          },
          { status: 400, headers: NO_STORE },
        );
      }

      const url = new URL('https://nominatim.openstreetmap.org/reverse');
      url.search = new URLSearchParams({
        format: 'jsonv2',
        lat: String(lat.data),
        lon: String(lon.data),
        addressdetails: '1',
        'accept-language': 'id',
      }).toString();

      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        return Response.json(
          {
            success: false,
            error: { message: 'Layanan alamat OpenStreetMap sedang sibuk.' },
          },
          { status: 503, headers: NO_STORE },
        );
      }

      const place = (await res.json()) as NominatimPlace & { error?: string };
      if (!place || place.error || !place.display_name) {
        return Response.json(
          {
            success: false,
            error: {
              message: 'Nama jalan untuk koordinat tersebut tidak ditemukan.',
            },
          },
          { status: 404, headers: NO_STORE },
        );
      }

      return Response.json(
        {
          success: true,
          data: {
            address: formatIndonesianAddress(place),
            road: place.address?.road ?? null,
            latitude: roundCoord(place.lat ?? String(lat.data)),
            longitude: roundCoord(place.lon ?? String(lon.data)),
            displayName: place.display_name,
          },
        },
        { headers: NO_STORE },
      );
    }

    if (!q || q.length < 3 || q.length > 200) {
      return Response.json(
        {
          success: false,
          error: { message: 'Masukkan minimal 3 karakter nama jalan/alamat.' },
        },
        { status: 400, headers: NO_STORE },
      );
    }

    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.search = new URLSearchParams({
      format: 'jsonv2',
      q,
      countrycodes: 'id',
      addressdetails: '1',
      limit: '5',
      'accept-language': 'id',
    }).toString();

    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      return Response.json(
        {
          success: false,
          error: { message: 'Layanan pencarian lokasi sedang sibuk.' },
        },
        { status: 503, headers: NO_STORE },
      );
    }

    const places = (await res.json()) as NominatimPlace[];
    const results = places.map((place) => ({
      address: formatIndonesianAddress(place),
      road: place.address?.road ?? null,
      latitude: roundCoord(place.lat),
      longitude: roundCoord(place.lon),
      displayName: place.display_name,
    }));

    return Response.json(
      { success: true, data: { results } },
      { headers: NO_STORE },
    );
  } catch {
    return Response.json(
      {
        success: false,
        error: {
          message: 'Gagal menghubungi OpenStreetMap. Periksa koneksi internet.',
        },
      },
      { status: 503, headers: NO_STORE },
    );
  }
}
