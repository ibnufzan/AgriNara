'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export function OperationForm({
  url,
  label,
  children,
  fixed,
  method = 'POST',
  destination,
  confirm,
  procurement,
}: {
  url: string;
  label: string;
  children?: ReactNode;
  fixed?: Record<string, unknown>;
  method?: string;
  destination?: string;
  confirm?: string;
  procurement?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const [saved, setSaved] = useState(false);
  const [mail, setMail] = useState<boolean>();

  return (
    <form
      className="mt-4 grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy || (confirm && !window.confirm(confirm))) return;
        const data = Object.fromEntries(new FormData(event.currentTarget));
        const fields = procurement
          ? {
              ...data,
              supplierId: String(data.product).split('/')[0],
              items: [
                {
                  productId: String(data.product).split('/')[1],
                  quantity: Number(data.quantity),
                },
              ],
            }
          : data;
        setBusy(true);
        setError('');
        setLink('');
        setSaved(false);
        setMail(undefined);
        try {
          const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...fields, ...fixed }),
          });
          const result = await response.json();
          if (!response.ok)
            setError(result.error?.message ?? 'Permintaan gagal.');
          else {
            setLink(result.data?.url ?? '');
            setSaved(true);
            if (typeof result.data?.sent === 'boolean')
              setMail(result.data.sent);
            if (destination) {
              const next = result.data?.destination;
              const safeNext =
                typeof next === 'string' &&
                next.startsWith('/') &&
                !next.startsWith('//')
                  ? next
                  : destination;
              router.replace(safeNext);
            } else router.refresh();
          }
        } catch {
          setError('Koneksi gagal. Periksa data sebelum mencoba kembali.');
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      <button className="primary pill" disabled={busy}>
        {busy ? 'Menyimpan…' : label}
      </button>
      {error && <p role="alert">{error}</p>}
      {saved && !link && (
        <p role="status">
          {mail === true
            ? 'Email aktivasi dikirim.'
            : mail === false
              ? 'Akun disiapkan. Email gagal dikirim. Gunakan kirim ulang.'
              : 'Perubahan tersimpan.'}
        </p>
      )}
      {link && (
        <label>
          Tautan undangan (salin dan bagikan ke penerima)
          <input
            readOnly
            value={link}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </form>
  );
}
