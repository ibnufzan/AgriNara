'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, QrCode, Search, Sprout, X } from 'lucide-react';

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

function qrMatrixFromCode(code: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );

  const drawFinder = (top: number, left: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[top + r][left + c] = edge || inner;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let seed = 2166136261;
  for (let i = 0; i < code.length; i++) {
    seed ^= code.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      grid[r][c] = (seed & 1) === 1;
    }
  }
  return grid;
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const matrix = qrMatrixFromCode(code);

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
              <div className="rounded-2xl border border-[#dce5f0] bg-[#f4f8fb] p-4">
                <svg
                  width="168"
                  height="168"
                  viewBox="0 0 21 21"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label="Kode visual voucher pengambilan"
                >
                  <rect width="21" height="21" fill="#ffffff" />
                  {matrix.map((row, r) =>
                    row.map((on, c) =>
                      on ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c}
                          y={r}
                          width="1"
                          height="1"
                          fill="#033724"
                        />
                      ) : null,
                    ),
                  )}
                </svg>
              </div>

              <div className="w-full rounded-xl border border-[#c6e5cd] bg-[#edf9f0] p-3 text-center">
                <small className="mb-1 text-[#3b4a58]">
                  Kode UUID voucher (tunjukkan ke kasir kios)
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

              <button
                type="button"
                onClick={copyCode}
                className="primary min-h-[44px] w-full cursor-pointer"
              >
                {copied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                <span>
                  {copied ? 'Kode berhasil disalin' : 'Salin kode voucher'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
