'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LocateFixed, MapPin, Save, Search } from 'lucide-react';

type GeoSuggestion = {
  address: string;
  latitude: string;
  longitude: string;
};

type ProfileEditFormProps = {
  initialFullName: string;
  initialPhone: string | null;
  initialAddress?: string | null;
  initialLatitude?: string | null;
  initialLongitude?: string | null;
  initialSupplierName?: string | null;
  showAddress?: boolean;
  showCoordinates?: boolean;
  showSupplierName?: boolean;
  submitLabel?: string;
};

export function ProfileEditForm({
  initialFullName,
  initialPhone,
  initialAddress = '',
  initialLatitude = '',
  initialLongitude = '',
  initialSupplierName = '',
  showAddress = false,
  showCoordinates = false,
  showSupplierName = false,
  submitLabel = 'Simpan perubahan profil',
}: ProfileEditFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone ?? '');
  const [address, setAddress] = useState(initialAddress ?? '');
  const [latitude, setLatitude] = useState(initialLatitude ?? '');
  const [longitude, setLongitude] = useState(initialLongitude ?? '');
  const [supplierName, setSupplierName] = useState(initialSupplierName ?? '');
  const [suggestions, setSuggestions] = useState<GeoSuggestion[]>([]);
  const skipAutoRef = useRef(true);
  const [geoBusy, setGeoBusy] = useState<'forward' | 'reverse' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    if (!showCoordinates) return;
    if (skipAutoRef.current) {
      skipAutoRef.current = false;
      return;
    }
    const q = address.trim();
    if (q.length < 4) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/v1/geocode?q=' + encodeURIComponent(q), {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const payload = (await res.json()) as {
          data?: { results?: GeoSuggestion[] };
        };
        setSuggestions((payload.data?.results ?? []).slice(0, 5));
      } catch {
        // Ignore aborted requests
      }
    }, 550);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [address, showCoordinates]);

  async function syncCoordsFromAddress() {
    const q = address.trim();
    if (q.length < 3) {
      setError('Ketik minimal 3 karakter nama jalan/alamat.');
      return;
    }
    setGeoBusy('forward');
    setError('');
    setSaved('');
    try {
      const res = await fetch('/api/v1/geocode?q=' + encodeURIComponent(q));
      const payload = (await res.json()) as {
        data?: {
          results?: Array<{
            address: string;
            latitude: string;
            longitude: string;
          }>;
        };
        error?: { message?: string };
      };
      const first = payload.data?.results?.[0];
      if (!res.ok || !first) {
        setError(payload.error?.message ?? 'Alamat tidak ditemukan.');
        return;
      }
      setAddress(first.address);
      setLatitude(first.latitude);
      setLongitude(first.longitude);
      setSaved('Koordinat disinkronkan dari OpenStreetMap.');
    } catch {
      setError('Gagal mencari koordinat.');
    } finally {
      setGeoBusy(null);
    }
  }

  async function syncAddressFromCoords() {
    const lat = latitude.trim();
    const lon = longitude.trim();
    if (!lat || !lon) {
      setError('Isi lintang dan bujur terlebih dahulu.');
      return;
    }
    setGeoBusy('reverse');
    setError('');
    setSaved('');
    try {
      const res = await fetch(
        `/api/v1/geocode?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
      );
      const payload = (await res.json()) as {
        data?: { address: string };
        error?: { message?: string };
      };
      if (!res.ok || !payload.data) {
        setError(payload.error?.message ?? 'Nama jalan tidak ditemukan.');
        return;
      }
      setAddress(payload.data.address);
      setSaved('Nama jalan disinkronkan dari koordinat.');
    } catch {
      setError('Gagal mengambil nama jalan.');
    } finally {
      setGeoBusy(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedSupplier = supplierName.trim();

    if (trimmedName.length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (showSupplierName && trimmedSupplier.length < 2) {
      setError('Nama kios minimal 2 karakter.');
      return;
    }
    if (showAddress && trimmedAddress.length < 5) {
      setError('Alamat minimal 5 karakter.');
      return;
    }

    setBusy(true);
    setError('');
    setSaved('');

    const payload: Record<string, string | null> = {
      fullName: trimmedName,
      phone: trimmedPhone ? trimmedPhone : null,
    };
    if (showAddress) payload.address = trimmedAddress;
    if (showSupplierName) payload.supplierName = trimmedSupplier;
    if (showCoordinates && latitude.trim() && longitude.trim()) {
      payload.latitude = latitude.trim();
      payload.longitude = longitude.trim();
    }

    try {
      const response = await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Profil belum dapat diperbarui.');
      } else {
        setSaved('Data profil berhasil disimpan ke database.');
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Periksa jaringan lalu coba kembali.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border-t border-[#dce5f0] pt-4"
    >
      <div>
        <h3 className="text-sm font-semibold text-[#101719]">
          Perbarui Data Profil
        </h3>
        <p className="mt-0.5 text-xs text-[#3b4a58]">
          Perubahan akan langsung tersimpan dan disinkronkan dengan database.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {showSupplierName && (
          <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58] sm:col-span-2">
            Nama Kios
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={supplierName}
              onChange={(event) => setSupplierName(event.target.value)}
              className="min-h-[44px] rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2 text-sm font-medium text-[#101719]"
            />
          </label>
        )}

        <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58]">
          {showSupplierName ? 'Nama Pemilik' : 'Nama Lengkap'}
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="min-h-[44px] rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2 text-sm font-medium text-[#101719]"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58]">
          No. Telepon
          <input
            type="tel"
            maxLength={30}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Contoh: 081234567890"
            className="min-h-[44px] rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2 text-sm font-medium text-[#101719] tabular-nums"
          />
        </label>

        {showAddress && (
          <div className="space-y-2 sm:col-span-2">
            <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58]">
              Alamat / Nama Jalan
              <textarea
                rows={2}
                required
                minLength={5}
                maxLength={300}
                value={address}
                onChange={(event) => {
                  const next = event.target.value;
                  setAddress(next);
                  if (next.trim().length < 4) setSuggestions([]);
                }}
                className="rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#101719]"
              />
            </label>
            {showCoordinates && suggestions.length > 0 && (
              <div
                role="listbox"
                aria-label="Rekomendasi alamat OpenStreetMap"
                className="rounded-xl border border-[#cce9d4] bg-white p-2 shadow-sm"
              >
                <p className="mb-1 px-2 text-[11px] font-semibold text-[#08752a]">
                  Rekomendasi lokasi (klik untuk sinkronkan koordinat):
                </p>
                <ul className="space-y-0.5">
                  {suggestions.map((item) => (
                    <li key={item.latitude + item.longitude + item.address}>
                      <button
                        type="button"
                        onClick={() => {
                          skipAutoRef.current = true;
                          setAddress(item.address);
                          setLatitude(item.latitude);
                          setLongitude(item.longitude);
                          setSuggestions([]);
                          setSaved(
                            'Alamat & koordinat disinkronkan dari OpenStreetMap.',
                          );
                        }}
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
            {showCoordinates && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={geoBusy !== null}
                  onClick={syncCoordsFromAddress}
                  className="secondary min-h-[38px] cursor-pointer px-3 py-1.5 text-xs"
                >
                  <Search size={14} aria-hidden="true" />
                  {geoBusy === 'forward' ? 'Mencari…' : 'Cari Koordinat'}
                </button>
                <button
                  type="button"
                  disabled={geoBusy !== null}
                  onClick={syncAddressFromCoords}
                  className="secondary min-h-[38px] cursor-pointer px-3 py-1.5 text-xs"
                >
                  <LocateFixed size={14} aria-hidden="true" />
                  {geoBusy === 'reverse'
                    ? 'Membaca…'
                    : 'Ambil Nama Jalan dari Koordinat'}
                </button>
              </div>
            )}
          </div>
        )}

        {showCoordinates && (
          <>
            <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58]">
              Lintang (Latitude)
              <input
                type="text"
                value={latitude}
                onChange={(event) => setLatitude(event.target.value)}
                placeholder="-6.57186"
                className="min-h-[44px] rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2 text-sm font-medium text-[#101719] tabular-nums"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58]">
              Bujur (Longitude)
              <input
                type="text"
                value={longitude}
                onChange={(event) => setLongitude(event.target.value)}
                placeholder="106.73334"
                className="min-h-[44px] rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2 text-sm font-medium text-[#101719] tabular-nums"
              />
            </label>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
        >
          <Save size={16} aria-hidden="true" />
          {busy ? 'Menyimpan...' : submitLabel}
        </button>
        {error && (
          <p role="alert" className="text-sm font-medium text-[#9e351c]">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm font-medium text-[#08752a]">
            {saved}
          </p>
        )}
      </div>
    </form>
  );
}
