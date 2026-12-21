'use client';

import { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';

type GeocodeMatch = {
  address: string;
  road: string | null;
  latitude: string;
  longitude: string;
  displayName: string;
};

export function LocationSyncFields({
  initialAddress = '',
  initialLatitude = '',
  initialLongitude = '',
  addressLabel = 'Alamat / Nama Jalan',
  coordsRequired = true,
}: {
  initialAddress?: string;
  initialLatitude?: string;
  initialLongitude?: string;
  addressLabel?: string;
  coordsRequired?: boolean;
}) {
  const [address, setAddress] = useState(initialAddress);
  const [latitude, setLatitude] = useState(initialLatitude);
  const [longitude, setLongitude] = useState(initialLongitude);
  const [matches, setMatches] = useState<GeocodeMatch[]>([]);
  const [busy, setBusy] = useState<'forward' | 'reverse' | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const skipNextAutocompleteRef = useRef(true);

  useEffect(() => {
    if (skipNextAutocompleteRef.current) {
      skipNextAutocompleteRef.current = false;
      return;
    }
    const query = address.trim();
    if (query.length < 4) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          '/api/v1/geocode?q=' + encodeURIComponent(query),
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const payload = (await res.json()) as {
          data?: { results?: GeocodeMatch[] };
        };
        setMatches((payload.data?.results ?? []).slice(0, 5));
      } catch {
        // Ignore aborted or transient autocomplete errors
      }
    }, 550);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [address]);

  function selectMatch(item: GeocodeMatch) {
    skipNextAutocompleteRef.current = true;
    setAddress(item.address);
    setLatitude(item.latitude);
    setLongitude(item.longitude);
    setMatches([]);
    setError('');
    setStatus('Alamat & koordinat disinkronkan dari OpenStreetMap.');
  }

  async function lookupFromAddress() {
    const query = address.trim();
    if (query.length < 3) {
      setError(
        'Ketik minimal 3 karakter nama jalan atau wilayah terlebih dahulu.',
      );
      setStatus('');
      return;
    }
    setBusy('forward');
    setError('');
    setStatus('');
    try {
      const res = await fetch(
        '/api/v1/geocode?q=' + encodeURIComponent(query),
      );
      const payload = (await res.json()) as {
        data?: { results?: GeocodeMatch[] };
        error?: { message?: string };
      };
      if (!res.ok) {
        setError(payload.error?.message ?? 'Pencarian alamat gagal.');
        return;
      }
      const list = payload.data?.results ?? [];
      if (!list.length) {
        setError(
          'Lokasi tidak ditemukan. Tambahkan nama kecamatan atau kabupaten (mis. Dramaga, Bogor).',
        );
        return;
      }
      selectMatch(list[0]);
      if (list.length > 1) setMatches(list.slice(0, 5));
    } catch {
      setError('Gagal mencari koordinat. Coba beberapa saat lagi.');
    } finally {
      setBusy(null);
    }
  }

  async function lookupFromCoords() {
    const lat = latitude.trim();
    const lon = longitude.trim();
    if (!lat || !lon) {
      setError(
        'Isi lintang dan bujur terlebih dahulu untuk mengambil nama jalan.',
      );
      setStatus('');
      return;
    }
    setBusy('reverse');
    setError('');
    setStatus('');
    setMatches([]);
    try {
      const res = await fetch(
        `/api/v1/geocode?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
      );
      const payload = (await res.json()) as {
        data?: GeocodeMatch;
        error?: { message?: string };
      };
      if (!res.ok || !payload.data) {
        setError(payload.error?.message ?? 'Nama jalan tidak ditemukan.');
        return;
      }
      skipNextAutocompleteRef.current = true;
      setAddress(payload.data.address);
      setStatus('Nama jalan & alamat disinkronkan dari koordinat.');
    } catch {
      setError('Gagal membaca alamat dari koordinat.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="wide space-y-2">
        <label>
          {addressLabel}
          <input
            name="address"
            required
            maxLength={250}
            value={address}
            onChange={(event) => {
              const next = event.target.value;
              setAddress(next);
              setStatus('');
              if (next.trim().length < 4) setMatches([]);
            }}
            placeholder="Ketik nama jalan, desa, atau kecamatan (mis. Jl. Raya Dramaga, Bogor)..."
            autoComplete="off"
          />
        </label>

        {matches.length > 0 && (
          <div
            role="listbox"
            aria-label="Rekomendasi alamat OpenStreetMap"
            className="rounded-xl border border-[#cce9d4] bg-white p-2 shadow-sm"
          >
            <p className="mb-1 px-2 text-[11px] font-semibold text-[#08752a]">
              Rekomendasi lokasi (klik untuk sinkronkan koordinat):
            </p>
            <ul className="space-y-0.5">
              {matches.map((item) => (
                <li key={item.latitude + item.longitude + item.address}>
                  <button
                    type="button"
                    onClick={() => selectMatch(item)}
                    className="flex w-full cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-[#101719] hover:bg-[#edf9f0]"
                  >
                    <MapPin
                      size={14}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-[#08752a]"
                    />
                    <span className="min-w-0">
                      <strong className="block font-semibold">
                        {item.address}
                      </strong>
                      <small className="text-[11px] text-[#3b4a58] tabular-nums">
                        {item.latitude}, {item.longitude}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy !== null}
            onClick={lookupFromAddress}
            className="secondary !min-h-[38px] !px-3 text-xs"
          >
            <Search size={14} aria-hidden="true" />
            {busy === 'forward' ? 'Mencari koordinat…' : 'Cari Koordinat'}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={lookupFromCoords}
            className="secondary !min-h-[38px] !px-3 text-xs"
          >
            <LocateFixed size={14} aria-hidden="true" />
            {busy === 'reverse'
              ? 'Membaca nama jalan…'
              : 'Ambil Nama Jalan dari Koordinat'}
          </button>
        </div>

        {error && (
          <p role="alert" className="!my-0 text-xs font-medium text-[#9e351c]">
            {error}
          </p>
        )}
        {status && (
          <p role="status" className="text-xs font-semibold text-[#08752a]">
            {status}
          </p>
        )}
      </div>

      <label>
        Lintang (Latitude)
        <input
          name="latitude"
          required={coordsRequired}
          maxLength={32}
          value={latitude}
          onChange={(event) => setLatitude(event.target.value)}
          placeholder="-6.55576"
        />
      </label>

      <label>
        Bujur (Longitude)
        <input
          name="longitude"
          required={coordsRequired}
          maxLength={32}
          value={longitude}
          onChange={(event) => setLongitude(event.target.value)}
          placeholder="106.72087"
        />
      </label>
    </>
  );
}
