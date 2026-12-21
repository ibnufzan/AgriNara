'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { VoucherQrScanner } from './qr-scanner';

async function sendJson(
  url: string,
  payload: Record<string, unknown>,
  method: 'POST' | 'PATCH' = 'POST',
) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let body: {
    error?: { message?: string } | string;
    message?: string;
  } | null = null;
  try {
    body = (await response.json()) as {
      error?: { message?: string } | string;
      message?: string;
    };
  } catch {
    body = null;
  }

  if (!response.ok) {
    const serverMessage =
      typeof body?.error === 'string'
        ? body.error
        : body?.error?.message ?? body?.message;
    throw new Error(
      serverMessage || 'Permintaan gagal diproses. Coba kembali beberapa saat lagi.',
    );
  }
  return body;
}

function normalizeIntegerString(value: string): string {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return '0';
  return String(Math.trunc(n));
}

export function OrderStageActions({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function runAction(
    action: 'confirm' | 'reject' | 'prepare' | 'ready',
    successMessage: string,
  ) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendJson(
        `/api/v1/orders/${orderId}/${action}?role=supplier`,
        {},
        'POST',
      );
      setConfirmReject(false);
      setNotice(successMessage);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Status pesanan gagal diperbarui.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (status !== 'CREATED' && status !== 'CONFIRMED' && status !== 'PREPARING') {
    return null;
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        {status === 'CREATED' && !confirmReject && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction(
                  'confirm',
                  'Pesanan dikonfirmasi. Voucher pengambilan telah diterbitkan untuk petani.',
                )
              }
              className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
            >
              {busy ? 'Memproses...' : 'Konfirmasi pesanan'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setError(null);
                setNotice(null);
                setConfirmReject(true);
              }}
              className="min-h-[44px] cursor-pointer rounded-[10px] border border-[#e3b8ad] bg-white px-4 py-2 text-sm font-semibold text-[#9e351c] transition-colors hover:bg-[#fee2e2] disabled:cursor-not-allowed"
            >
              Tolak pesanan
            </button>
          </>
        )}

        {status === 'CREATED' && confirmReject && (
          <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[#e3b8ad] bg-[#fff5f2] px-3 py-2">
            <span className="text-sm font-medium text-[#9e351c]">
              Tolak pesanan ini? Saldo virtual dan stok akan dilepaskan.
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction(
                  'reject',
                  'Pesanan ditolak. Saldo dan reservasi stok sudah dilepaskan.',
                )
              }
              className="min-h-[44px] cursor-pointer rounded-[10px] bg-[#9e351c] px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:cursor-not-allowed"
            >
              {busy ? 'Memproses...' : 'Ya, tolak pesanan'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmReject(false)}
              className="secondary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
            >
              Batal
            </button>
          </div>
        )}

        {status === 'CONFIRMED' && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              runAction(
                'prepare',
                'Status pesanan diperbarui ke sedang disiapkan.',
              )
            }
            className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          >
            {busy ? 'Memproses...' : 'Mulai siapkan pesanan'}
          </button>
        )}

        {status === 'PREPARING' && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              runAction(
                'ready',
                'Pesanan ditandai siap diambil oleh petani.',
              )
            }
            className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          >
            {busy ? 'Memproses...' : 'Tandai siap diambil'}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-medium text-[#11633b]"
        >
          <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
          <span>{notice}</span>
        </p>
      )}
    </div>
  );
}

export function VoucherHandoverForm({
  orderId,
  contractNumber,
}: {
  orderId: string;
  contractNumber: string;
}) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const inputId = `voucher-${orderId}`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Masukkan kode voucher yang ditunjukkan petani.');
      setNotice(null);
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendJson(
        `/api/v1/vouchers/${orderId}/handover?role=supplier`,
        { voucher: trimmed },
        'POST',
      );
      setCode('');
      setNotice(
        `Voucher valid untuk ${contractNumber}. Barang tercatat diserahkan ke petani.`,
      );
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Voucher tidak valid atau sudah kedaluwarsa.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-3" noValidate>
      <VoucherQrScanner
        onDetected={(detected) => {
          setCode(detected);
          setError(null);
          setNotice(
            'QR voucher terbaca. Periksa kode lalu klik Validasi dan serahkan.',
          );
        }}
      />

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1 space-y-1.5">
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[#113e30]"
          >
            Kode voucher dari petani
          </label>
          <input
            id={inputId}
            name="voucher"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Tempel kode UUID voucher petani"
            autoComplete="off"
            spellCheck={false}
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 font-mono text-sm text-[#113e30] placeholder:font-sans placeholder:text-[#52685e]/75"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="primary min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap disabled:cursor-not-allowed"
        >
          {busy ? 'Memvalidasi...' : 'Validasi dan serahkan'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-medium text-[#11633b]"
        >
          <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
          <span>{notice}</span>
        </p>
      )}
    </form>
  );
}

export function ProductCreateForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [available, setAvailable] = useState('0');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanUnit = unit.trim();
    const cleanPrice = unitPrice.trim();
    const cleanAvailable = available.trim() || '0';

    if (!cleanName || !cleanUnit) {
      setError('Nama produk dan satuan wajib diisi.');
      setNotice(null);
      return;
    }
    if (!/^[1-9]\d{0,12}$/.test(cleanPrice)) {
      setError('Harga satuan harus berupa bilangan bulat lebih dari 0.');
      setNotice(null);
      return;
    }
    if (!/^\d{1,9}$/.test(cleanAvailable)) {
      setError('Stok awal harus berupa bilangan bulat 0 atau lebih.');
      setNotice(null);
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendJson(
        '/api/v1/products?role=supplier',
        {
          name: cleanName,
          unit: cleanUnit,
          unitPrice: cleanPrice,
          available: cleanAvailable,
        },
        'POST',
      );
      setName('');
      setUnit('');
      setUnitPrice('');
      setAvailable('0');
      setNotice('Produk baru berhasil ditambahkan ke katalog kios.');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Produk gagal ditambahkan.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-3" noValidate>
      <div className="fields !my-0">
        <div className="space-y-1.5">
          <label
            htmlFor="create-product-name"
            className="block text-sm font-medium text-[#113e30]"
          >
            Nama produk
          </label>
          <input
            id="create-product-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Contoh: Pupuk NPK 16-16-16"
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30]"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="create-product-unit"
            className="block text-sm font-medium text-[#113e30]"
          >
            Satuan
          </label>
          <input
            id="create-product-unit"
            type="text"
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            placeholder="Contoh: sak 50 kg, liter, botol"
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30]"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="create-product-price"
            className="block text-sm font-medium text-[#113e30]"
          >
            Harga satuan (Rp)
          </label>
          <input
            id="create-product-price"
            type="text"
            inputMode="numeric"
            value={unitPrice}
            onChange={(event) => setUnitPrice(event.target.value)}
            placeholder="Contoh: 250000"
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30] tabular-nums"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="create-product-available"
            className="block text-sm font-medium text-[#113e30]"
          >
            Stok awal tersedia
          </label>
          <input
            id="create-product-available"
            type="text"
            inputMode="numeric"
            value={available}
            onChange={(event) => setAvailable(event.target.value)}
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30] tabular-nums"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
        >
          {busy ? 'Menyimpan...' : 'Simpan produk baru'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-medium text-[#11633b]"
        >
          <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
          <span>{notice}</span>
        </p>
      )}
    </form>
  );
}

export function ProductEditForm({
  product,
}: {
  product: {
    id: string;
    name: string;
    unit: string;
    unitPrice: string;
    available: string;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(product.name);
  const [unit, setUnit] = useState(product.unit);
  const [unitPrice, setUnitPrice] = useState(product.unitPrice);
  const [available, setAvailable] = useState(
    normalizeIntegerString(product.available),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanUnit = unit.trim();
    const cleanPrice = unitPrice.trim();
    const cleanAvailable = available.trim();

    if (!cleanName || !cleanUnit) {
      setError('Nama produk dan satuan wajib diisi.');
      setNotice(null);
      return;
    }
    if (!/^[1-9]\d{0,12}$/.test(cleanPrice)) {
      setError('Harga satuan harus berupa bilangan bulat lebih dari 0.');
      setNotice(null);
      return;
    }
    if (!/^\d{1,9}$/.test(cleanAvailable)) {
      setError('Stok tersedia harus berupa bilangan bulat 0 atau lebih.');
      setNotice(null);
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendJson(
        `/api/v1/products/${product.id}?role=supplier`,
        {
          name: cleanName,
          unit: cleanUnit,
          unitPrice: cleanPrice,
          available: cleanAvailable,
        },
        'PATCH',
      );
      setNotice('Perubahan detail produk disimpan.');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Perubahan produk gagal disimpan.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-3" noValidate>
      <div className="fields !my-0">
        <div className="space-y-1.5">
          <label
            htmlFor={`edit-name-${product.id}`}
            className="block text-sm font-medium text-[#113e30]"
          >
            Nama produk
          </label>
          <input
            id={`edit-name-${product.id}`}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30]"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor={`edit-unit-${product.id}`}
            className="block text-sm font-medium text-[#113e30]"
          >
            Satuan
          </label>
          <input
            id={`edit-unit-${product.id}`}
            type="text"
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30]"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor={`edit-price-${product.id}`}
            className="block text-sm font-medium text-[#113e30]"
          >
            Harga satuan (Rp)
          </label>
          <input
            id={`edit-price-${product.id}`}
            type="text"
            inputMode="numeric"
            value={unitPrice}
            onChange={(event) => setUnitPrice(event.target.value)}
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30] tabular-nums"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor={`edit-available-${product.id}`}
            className="block text-sm font-medium text-[#113e30]"
          >
            Stok tersedia
          </label>
          <input
            id={`edit-available-${product.id}`}
            type="text"
            inputMode="numeric"
            value={available}
            onChange={(event) => setAvailable(event.target.value)}
            className="min-h-[44px] w-full rounded-[9px] border border-[#bccdc2] bg-white px-3 py-2 text-sm text-[#113e30] tabular-nums"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="secondary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
      >
        {busy ? 'Menyimpan...' : 'Simpan perubahan'}
      </button>

      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-medium text-[#11633b]"
        >
          <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
          <span>{notice}</span>
        </p>
      )}
    </form>
  );
}

export function StockAdjustForm({
  productId,
  productName,
  currentAvailable,
  unit,
}: {
  productId: string;
  productName: string;
  currentAvailable: string;
  unit: string;
}) {
  const router = useRouter();
  const [available, setAvailable] = useState(
    normalizeIntegerString(currentAvailable),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputId = `stock-adjust-${productId}`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = available.trim();
    if (cleaned.startsWith('-')) {
      setError('Stok tidak boleh bernilai negatif.');
      setNotice(null);
      return;
    }
    if (!/^\d{1,9}$/.test(cleaned)) {
      setError('Masukkan bilangan bulat 0 atau lebih.');
      setNotice(null);
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendJson(
        `/api/v1/inventories/${productId}/adjust?role=supplier`,
        { available: cleaned },
        'POST',
      );
      setNotice(`Stok ${productName} diperbarui.`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Stok gagal diperbarui.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-1.5" noValidate>
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} className="sr-only">
          Stok tersedia {productName} ({unit})
        </label>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          value={available}
          onChange={(event) => setAvailable(event.target.value)}
          className="min-h-[44px] w-24 rounded-[9px] border border-[#bccdc2] bg-white px-2.5 py-2 text-sm text-[#113e30] tabular-nums"
        />
        <button
          type="submit"
          disabled={busy}
          className="secondary min-h-[44px] cursor-pointer px-3 py-2 text-sm whitespace-nowrap disabled:cursor-not-allowed"
        >
          {busy ? 'Menyimpan...' : 'Simpan stok'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-[#11633b]"
        >
          {notice}
        </p>
      )}
    </form>
  );
}

export function SupplierNotificationReadButton({
  notificationId,
}: {
  notificationId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function markRead() {
    setBusy(true);
    setError(null);
    try {
      await sendJson(`/api/v1/notifications/${notificationId}/read`, {}, 'POST');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menandai notifikasi.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={busy}
        onClick={markRead}
        className="secondary min-h-[44px] cursor-pointer px-3 py-2 text-xs whitespace-nowrap disabled:cursor-not-allowed"
      >
        {busy ? 'Menyimpan...' : 'Tandai dibaca'}
      </button>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#9e351c]">
          {error}
        </p>
      )}
    </div>
  );
}

export function SupplierMarkAllReadButton({
  unreadCount,
}: {
  unreadCount: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (unreadCount <= 0) return null;

  async function markAll() {
    setBusy(true);
    setError(null);
    try {
      await sendJson('/api/v1/notifications/read-all', {}, 'POST');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menandai semua notifikasi.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={busy}
        onClick={markAll}
        className="secondary min-h-[44px] cursor-pointer whitespace-nowrap disabled:cursor-not-allowed"
      >
        {busy ? 'Memproses...' : 'Tandai semua dibaca'}
      </button>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#9e351c]">
          {error}
        </p>
      )}
    </div>
  );
}
