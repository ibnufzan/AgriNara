'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';

type ProfileEditFormProps = {
  initialFullName: string;
  initialPhone: string | null;
  initialAddress?: string | null;
  initialSupplierName?: string | null;
  showAddress?: boolean;
  showSupplierName?: boolean;
  submitLabel?: string;
};

export function ProfileEditForm({
  initialFullName,
  initialPhone,
  initialAddress = '',
  initialSupplierName = '',
  showAddress = false,
  showSupplierName = false,
  submitLabel = 'Simpan perubahan profil',
}: ProfileEditFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone ?? '');
  const [address, setAddress] = useState(initialAddress ?? '');
  const [supplierName, setSupplierName] = useState(initialSupplierName ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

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
          <label className="grid gap-1.5 text-xs font-semibold text-[#3b4a58] sm:col-span-2">
            Alamat
            <textarea
              rows={2}
              required
              minLength={5}
              maxLength={300}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className="rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#101719]"
            />
          </label>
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
