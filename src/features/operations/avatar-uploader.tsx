/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Loader2, Trash2, Upload } from 'lucide-react';

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

type AvatarUploaderProps = {
  initialAvatarUrl: string | null;
  initials: string;
  name: string;
  title?: string;
  subtitle?: string;
  layout?: 'stacked' | 'inline';
};

export function AvatarUploader({
  initialAvatarUrl,
  initials,
  name,
  title = 'Foto Profil Akun',
  subtitle,
  layout = 'stacked',
}: AvatarUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [override, setOverride] = useState<{
    base: string | null;
    value: string | null;
  } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imgErrorSrc, setImgErrorSrc] = useState<string | null>(null);
  const [busy, setBusy] = useState<'upload' | 'delete' | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const avatarUrl =
    override && override.base === initialAvatarUrl
      ? override.value
      : initialAvatarUrl;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const activeSrc = previewUrl ?? avatarUrl;
  const showPhoto = Boolean(activeSrc && imgErrorSrc !== activeSrc);

  function openPicker() {
    if (busy) return;
    inputRef.current?.click();
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    setNotice('');

    if (file.type && !ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setError('Gunakan foto berformat JPG, PNG, atau WebP.');
      return;
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      setError('Ukuran foto maksimal 2 MB.');
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return localUrl;
    });
    setImgErrorSrc(null);
    setBusy('upload');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/v1/profile/avatar', {
        method: 'POST',
        body: formData,
      });
      const payload = (await response.json()) as {
        data?: { avatarUrl?: string | null };
        error?: { message?: string };
      };

      if (!response.ok || !payload.data?.avatarUrl) {
        setError(
          payload.error?.message ?? 'Foto profil belum dapat diunggah.',
        );
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
        return;
      }

      setOverride({ base: initialAvatarUrl, value: payload.data.avatarUrl });
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setNotice('Foto profil berhasil diperbarui.');
      router.refresh();
    } catch {
      setError('Koneksi terputus saat mengunggah foto.');
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleRemove() {
    if (busy || !avatarUrl) return;
    setError('');
    setNotice('');
    setBusy('delete');
    try {
      const response = await fetch('/api/v1/profile/avatar', {
        method: 'DELETE',
      });
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(payload.error?.message ?? 'Foto profil gagal dihapus.');
        return;
      }
      setOverride({ base: initialAvatarUrl, value: null });
      setImgErrorSrc(null);
      setNotice('Foto profil dihapus.');
      router.refresh();
    } catch {
      setError('Koneksi terputus saat menghapus foto.');
    } finally {
      setBusy(null);
    }
  }

  const avatarFrame = (
    <div className="relative h-24 w-24 shrink-0">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#bfe8c7] bg-[#def8e2] text-2xl font-bold text-[#08752a]">
        {showPhoto ? (
          <img
            src={activeSrc!}
            alt={`Foto profil ${name}`}
            onError={() => setImgErrorSrc(activeSrc ?? null)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>
      <button
        type="button"
        onClick={openPicker}
        disabled={busy !== null}
        aria-label={`Ubah foto profil ${name}`}
        className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#118c27] text-white shadow-sm transition-colors hover:bg-[#08752a] hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118c27] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy === 'upload' ? (
          <Loader2 size={14} aria-hidden="true" className="animate-spin" />
        ) : (
          <Camera size={14} aria-hidden="true" />
        )}
      </button>
    </div>
  );

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      onChange={handleFileChange}
      className="sr-only"
      aria-label="Pilih file foto profil"
    />
  );

  if (layout === 'inline') {
    return (
      <div className="rounded-2xl border border-[#dce5f0] bg-[#f8fbf9] p-4">
        {fileInput}
        <div className="flex flex-wrap items-center gap-4">
          {avatarFrame}
          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <strong className="block truncate text-sm font-bold text-[#101719]">
                {title}
              </strong>
              <p className="mt-0.5 text-xs text-[#3b4a58]">
                {subtitle ??
                  'JPG, PNG, atau WebP · Maks. 2 MB. Tampil di profil dan sidebar Anda.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openPicker}
                disabled={busy !== null}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#cce9d4] bg-white px-3 py-1.5 text-xs font-semibold text-[#08752a] transition-colors hover:border-[#118c27] hover:bg-[#edf9f0] hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118c27] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy === 'upload' ? (
                  <>
                    <Loader2
                      size={14}
                      aria-hidden="true"
                      className="animate-spin"
                    />
                    <span>Mengunggah…</span>
                  </>
                ) : (
                  <>
                    <Upload size={14} aria-hidden="true" />
                    <span>{avatarUrl ? 'Ganti foto' : 'Unggah foto'}</span>
                  </>
                )}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={busy !== null}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#f5c7c2] bg-white px-3 py-1.5 text-xs font-semibold text-[#9e351c] transition-colors hover:bg-[#fef2f2] hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e351c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy === 'delete' ? (
                    <>
                      <Loader2
                        size={14}
                        aria-hidden="true"
                        className="animate-spin"
                      />
                      <span>Menghapus…</span>
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Hapus foto</span>
                    </>
                  )}
                </button>
              )}
            </div>
            {error && (
              <p
                role="alert"
                className="text-xs font-semibold text-[#9e351c]"
              >
                {error}
              </p>
            )}
            {notice && !error && (
              <p
                role="status"
                className="text-xs font-semibold text-[#08752a]"
              >
                {notice}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {fileInput}
      {avatarFrame}
      {subtitle && (
        <small className="text-xs font-medium text-[#3b4a58]">{subtitle}</small>
      )}
      <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={openPicker}
          disabled={busy !== null}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#cce9d4] bg-white px-2.5 py-1 text-xs font-semibold text-[#08752a] transition-colors hover:border-[#118c27] hover:bg-[#edf9f0] hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118c27] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy === 'upload' ? (
            <>
              <Loader2 size={12} aria-hidden="true" className="animate-spin" />
              <span>Mengunggah…</span>
            </>
          ) : (
            <span>{avatarUrl ? 'Ganti foto' : 'Unggah foto'}</span>
          )}
        </button>
        {avatarUrl && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={busy !== null}
            aria-label="Hapus foto profil"
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#f5c7c2] bg-white px-2 py-1 text-xs font-semibold text-[#9e351c] transition-colors hover:bg-[#fef2f2] hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e351c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === 'delete' ? (
              <Loader2 size={12} aria-hidden="true" className="animate-spin" />
            ) : (
              <Trash2 size={12} aria-hidden="true" />
            )}
            <span>Hapus</span>
          </button>
        )}
      </div>
      <span className="text-[11px] text-[#3b4a58]">
        JPG, PNG, WebP · Maks. 2 MB
      </span>
      {error && (
        <p role="alert" className="text-[11.5px] font-semibold text-[#9e351c]">
          {error}
        </p>
      )}
      {notice && !error && (
        <p role="status" className="text-[11.5px] font-semibold text-[#08752a]">
          {notice}
        </p>
      )}
    </div>
  );
}
