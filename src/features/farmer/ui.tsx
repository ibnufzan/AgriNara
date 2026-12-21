'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Download, QrCode, Search, Sprout, X } from 'lucide-react';
import QRCode from 'qrcode';

export type FarmOption = {
  contractId: string;
  label: string;
};

export function FarmerFarmPicker({ farms }: { farms: FarmOption[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentId = searchParams.get('contract') ?? farms[0]?.contractId ?? '';

  function onChange(nextId: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextId) params.set('contract', nextId);
    else params.delete('contract');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="farmer-select-wrap">
      <Sprout size={19} aria-hidden="true" />
      {farms.length > 1 ? (
        <>
          <label htmlFor="farmer-farm-picker" className="sr-only">
            Pilih lahan aktif
          </label>
          <select
            id="farmer-farm-picker"
            value={currentId}
            onChange={(event) => onChange(event.target.value)}
            className="cursor-pointer"
          >
            {farms.map((farm) => (
              <option key={farm.contractId} value={farm.contractId}>
                {farm.label}
              </option>
            ))}
          </select>
        </>
      ) : (
        <span className="truncate text-sm font-semibold text-[#101719]">
          {farms[0]?.label ?? 'Belum ada lahan aktif'}
        </span>
      )}
    </div>
  );
}

export function FarmerSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = query.trim();
    router.push(
      cleaned
        ? `/farmer/dashboard/help?q=${encodeURIComponent(cleaned)}`
        : '/farmer/dashboard/help',
    );
  }

  return (
    <form className="farmer-search" onSubmit={onSubmit} role="search">
      <button type="submit" aria-label="Cari bantuan">
        <Search size={18} aria-hidden="true" />
      </button>
      <label htmlFor="farmer-global-search" className="sr-only">
        Cari informasi, panduan, atau bantuan
      </label>
      <input
        ref={inputRef}
        id="farmer-global-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Cari informasi, panduan, atau bantuan..."
      />
      <kbd aria-hidden="true">Ctrl K</kbd>
    </form>
  );
}

export function VoucherQrModal({
  code,
  title,
  supplier,
  expiresLabel,
}: {
  code: string;
  title: string;
  supplier: string;
  expiresLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrUrl, setQrUrl] = useState<string>('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    let cancelled = false;
    QRCode.toDataURL(code, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#033724', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrUrl('');
      });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, code]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="primary min-h-[44px] cursor-pointer text-sm whitespace-nowrap"
      >
        <QrCode size={16} aria-hidden="true" />
        <span>Lihat QR</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Voucher pengambilan ${title}`}
            className="w-full max-w-md rounded-[18px] border border-[#dce5f0] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#dce5f0] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#101719]">{title}</h2>
                <small className="mt-0.5">{supplier}</small>
              </div>
              <button
                ref={closeRef}
                type="button"
                aria-label="Tutup modal voucher"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[10px] border border-[#dce5f0] bg-white text-[#101719]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="my-5 flex flex-col items-center gap-4">
              <div className="rounded-2xl border border-[#dce5f0] bg-white p-3 shadow-xs">
                {qrUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrUrl}
                    alt={`QR code voucher ${code}`}
                    width={200}
                    height={200}
                    className="block h-[200px] w-[200px]"
                  />
                ) : (
                  <div className="flex h-[200px] w-[200px] items-center justify-center text-xs text-[#3b4a58]">
                    Menyiapkan QR…
                  </div>
                )}
              </div>

              <div className="w-full rounded-xl border border-[#c6e5cd] bg-[#edf9f0] p-3 text-center">
                <small className="mb-1 text-[#3b4a58]">
                  Kode UUID voucher (pindai QR atau tunjukkan ke kasir kios)
                </small>
                <code className="block break-all text-sm font-semibold text-[#101719] tabular-nums">
                  {code}
                </code>
              </div>

              {expiresLabel && (
                <small className="text-center text-[#3b4a58]">
                  Berlaku sampai {expiresLabel}
                </small>
              )}

              <div className="flex w-full flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyCode}
                  className="primary min-h-[44px] flex-1 cursor-pointer"
                >
                  {copied ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                  <span>
                    {copied ? 'Kode berhasil disalin' : 'Salin kode'}
                  </span>
                </button>
                {qrUrl && (
                  <a
                    href={qrUrl}
                    download={`voucher-${code.slice(0, 8)}.png`}
                    className="secondary min-h-[44px] cursor-pointer hover:no-underline"
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>Unduh QR</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
