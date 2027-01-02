'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  ImageUp,
  Keyboard,
  QrCode,
  X,
} from 'lucide-react';
import jsQR from 'jsqr';
import { money } from '@/features/contracts/model';
import { OrderStatusBadge } from '@/features/supplier/badges';

export type ReadyVoucherOrder = {
  orderId: string;
  contractNumber: string;
  farmerName: string;
  summary: string;
  total: string;
  status: string;
};

type Mode = 'scan' | 'manual';

export function SupplierVouchersClient({
  readyOrders,
  handedOverCount,
  failedOrCancelledCount,
}: {
  readyOrders: ReadyVoucherOrder[];
  handedOverCount: number;
  failedOrCancelledCount: number;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('scan');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    readyOrders[0]?.orderId ?? '',
  );
  const [code, setCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeOrderId =
    readyOrders.some((o) => o.orderId === selectedOrderId)
      ? selectedOrderId
      : (readyOrders[0]?.orderId ?? '');
  const activeOrder =
    readyOrders.find((o) => o.orderId === activeOrderId) ?? null;

  function stopCamera() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setScanning(false);
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) track.stop();
      }
    };
  }, []);

  function handleDetectedCode(raw: string) {
    const cleaned = raw.trim();
    if (!cleaned) return;
    setCode(cleaned);
    setError(null);
    if (readyOrders.length > 0) {
      setMode('manual');
      setNotice(
        'QR voucher terbaca. Periksa pesanan tujuan lalu klik Validasi & Serahkan.',
      );
    } else {
      setNotice(
        `Kode QR terbaca (${cleaned.slice(0, 12)}…), namun belum ada pesanan berstatus Siap Diambil.`,
      );
    }
  }

  async function startCamera() {
    setError(null);
    setNotice(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        'Kamera tidak tersedia di browser ini. Gunakan Unggah Gambar QR atau tab Masukkan Kode.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setScanning(true);

      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.play().catch(() => {});

        const tick = () => {
          const v = videoRef.current;
          const canvas = canvasRef.current;
          if (!v || !canvas || !streamRef.current) return;
          if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
            canvas.width = v.videoWidth;
            canvas.height = v.videoHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height,
              );
              const decoded = jsQR(imgData.data, imgData.width, imgData.height);
              if (decoded?.data) {
                stopCamera();
                handleDetectedCode(decoded.data);
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      });
    } catch {
      setError(
        'Izin kamera ditolak atau kamera sedang dipakai aplikasi lain.',
      );
      stopCamera();
    }
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setNotice(null);
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imgData.data, imgData.width, imgData.height);
        if (decoded?.data) {
          handleDetectedCode(decoded.data);
        } else {
          setError(
            'QR code tidak terbaca dari gambar. Pastikan gambar jelas atau masukkan kode secara manual.',
          );
        }
      };
      img.onerror = () => setError('File gambar tidak dapat dibaca.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleValidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = code.trim();
    if (!activeOrder) {
      setError(
        'Belum ada pesanan berstatus Siap Diambil. Ubah status pesanan di menu Pesanan terlebih dahulu.',
      );
      setNotice(null);
      return;
    }
    if (!trimmed) {
      setError('Masukkan atau pindai kode voucher petani terlebih dahulu.');
      setNotice(null);
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(
        `/api/v1/vouchers/${activeOrder.orderId}/handover?role=supplier`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ voucher: trimmed }),
        },
      );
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
        const msg =
          typeof body?.error === 'string'
            ? body.error
            : body?.error?.message ?? body?.message;
        throw new Error(msg || 'Voucher tidak valid atau sudah kedaluwarsa.');
      }

      setCode('');
      setNotice(
        `Voucher valid untuk ${activeOrder.contractNumber}. Barang tercatat diserahkan ke ${activeOrder.farmerName}.`,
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
    <section className="panel">
      <div className="grid gap-6 py-2 lg:grid-cols-[minmax(240px,0.88fr)_minmax(0,1.25fr)] lg:items-center">
        {/* Left Illustration */}
        <div className="flex justify-center p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/kios-voucher-scan.jpg"
            alt="Ilustrasi validasi QR voucher petani"
            className="h-auto w-full max-w-[290px] mix-blend-multiply"
          />
        </div>

        {/* Right Interactive Scan / Manual Validation Box */}
        <div className="space-y-4">
          {/* Mode Switch Tabs (Pindai QR / Masukkan Kode) */}
          <div
            className="supplier-voucher-tabs"
            role="tablist"
            aria-label="Metode validasi voucher"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'scan'}
              onClick={() => {
                setMode('scan');
                setError(null);
              }}
              className={
                mode === 'scan'
                  ? 'supplier-voucher-tab is-active'
                  : 'supplier-voucher-tab'
              }
            >
              <QrCode size={16} aria-hidden="true" />
              <span>Pindai QR</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'manual'}
              onClick={() => {
                stopCamera();
                setMode('manual');
                setError(null);
              }}
              className={
                mode === 'manual'
                  ? 'supplier-voucher-tab is-active'
                  : 'supplier-voucher-tab'
              }
            >
              <Keyboard size={16} aria-hidden="true" />
              <span>Masukkan Kode</span>
            </button>
          </div>

          {/* TAB 1: PINDAI QR */}
          {mode === 'scan' && (
            <div className="rounded-2xl border border-[#dce5f0] bg-[#fafdff] p-5 text-center">
              {scanning ? (
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-xl border-2 border-[#118c27] bg-black">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="max-h-[280px] w-full object-cover"
                    />
                    <p className="bg-[#033724] px-3 py-2 text-center text-xs font-medium text-white">
                      Arahkan kamera ke QR voucher petani…
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="secondary min-h-[40px] cursor-pointer px-4 text-xs font-semibold"
                  >
                    <X size={15} aria-hidden="true" />
                    <span>Tutup Kamera</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center py-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf7ee] text-[#118c27]">
                    <QrCode size={32} aria-hidden="true" />
                  </div>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#2c3c49]">
                    Arahkan kamera ke QR voucher petani untuk melakukan validasi
                    pengambilan barang.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="primary supplier-voucher-pill cursor-pointer text-sm font-semibold"
                    >
                      <Camera size={17} aria-hidden="true" />
                      <span>Buka Kamera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="secondary supplier-voucher-pill cursor-pointer text-xs font-semibold"
                    >
                      <ImageUp size={15} aria-hidden="true" />
                      <span>Unggah Gambar QR</span>
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
                aria-label="Unggah gambar QR voucher petani"
              />
            </div>
          )}

          {/* TAB 2: MASUKKAN KODE */}
          {mode === 'manual' && (
            <form
              onSubmit={handleValidate}
              noValidate
              className="space-y-3.5 rounded-2xl border border-[#dce5f0] bg-[#fafdff] p-5"
            >
              {readyOrders.length > 0 ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="supplier-voucher-order"
                    className="block text-xs font-semibold text-[#2c3c49]"
                  >
                    Pesanan Siap Diambil
                  </label>
                  <select
                    id="supplier-voucher-order"
                    value={activeOrderId}
                    onChange={(event) => setSelectedOrderId(event.target.value)}
                    className="min-h-[42px] w-full rounded-xl border border-[#cddae5] bg-white px-3 text-sm font-medium text-[#101719]"
                  >
                    {readyOrders.map((item) => (
                      <option key={item.orderId} value={item.orderId}>
                        {item.farmerName} · {item.contractNumber} (
                        {money(BigInt(item.total))})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3ebf2] bg-[#f4f8fb] px-3.5 py-2.5 text-xs text-[#3b4a58]">
                  <span>
                    Belum ada pesanan berstatus <strong>Siap Diambil</strong>.
                  </span>
                  <Link
                    href="/supplier/dashboard/orders"
                    className="font-semibold text-[#08752a] hover:underline"
                  >
                    Buka Pesanan →
                  </Link>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="supplier-voucher-code"
                  className="block text-xs font-semibold text-[#2c3c49]"
                >
                  Kode Voucher Petani (UUID)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="supplier-voucher-code"
                    name="voucher"
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="Tempel atau pindai kode voucher petani"
                    autoComplete="off"
                    spellCheck={false}
                    className="min-h-[44px] flex-1 rounded-xl border border-[#cddae5] bg-white px-3.5 py-2 font-mono text-sm text-[#101719] placeholder:font-sans placeholder:text-[#5b6f7f]"
                  />
                  <button
                    type="submit"
                    disabled={busy || !activeOrder}
                    className="primary min-h-[44px] shrink-0 cursor-pointer rounded-xl! px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {busy ? 'Memvalidasi...' : 'Validasi & Serahkan'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Feedback alerts */}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#f5c7c7] bg-[#fff3f3] px-3.5 py-2.5 text-xs font-medium text-[#9f1d1d]"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-xl border border-[#c6ebd0] bg-[#effaf2] px-3.5 py-2.5 text-xs font-medium text-[#0b6b28]"
            >
              <CheckCircle2 size={15} aria-hidden="true" className="shrink-0" />
              <span>{notice}</span>
            </p>
          )}

          {/* Queue of READY orders when available */}
          {readyOrders.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-[#3b4a58]">
                Antrean Siap Diambil ({readyOrders.length})
              </p>
              <div className="grid gap-2">
                {readyOrders.map((row) => {
                  const selected = row.orderId === activeOrderId;
                  return (
                    <button
                      key={row.orderId}
                      type="button"
                      onClick={() => {
                        setSelectedOrderId(row.orderId);
                        setMode('manual');
                      }}
                      className={
                        'supplier-voucher-queue-btn flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ' +
                        (selected
                          ? 'border-[#118c27] bg-[#f1fbf4]'
                          : 'border-[#dce5f0] bg-white hover:border-[#b7dec2]')
                      }
                    >
                      <div className="min-w-0">
                        <strong className="block truncate text-sm text-[#101719]">
                          {row.farmerName} · {row.contractNumber}
                        </strong>
                        <span className="block truncate text-xs text-[#3b4a58]">
                          {row.summary} ·{' '}
                          <strong className="text-[#101719] tabular-nums">
                            {money(BigInt(row.total))}
                          </strong>
                        </span>
                      </div>
                      <OrderStatusBadge status={row.status} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#dce5f0] pt-5 sm:gap-4">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#def8e2] text-[#0a9b26] sm:h-10 sm:w-10">
            <Check size={17} aria-hidden="true" />
          </span>
          <div>
            <strong className="block text-lg text-[#101719] tabular-nums sm:text-xl">
              {handedOverCount}
            </strong>
            <small className="text-[11px] text-[#3b4a58] sm:text-xs">
              Berhasil
            </small>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fee2e2] text-[#d92d20] sm:h-10 sm:w-10">
            <X size={17} aria-hidden="true" />
          </span>
          <div>
            <strong className="block text-lg text-[#101719] tabular-nums sm:text-xl">
              {failedOrCancelledCount}
            </strong>
            <small className="text-[11px] text-[#3b4a58] sm:text-xs">
              Gagal
            </small>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fff1d4] text-[#cf8100] sm:h-10 sm:w-10">
            <Clock size={17} aria-hidden="true" />
          </span>
          <div>
            <strong className="block text-lg text-[#101719] tabular-nums sm:text-xl">
              {readyOrders.length}
            </strong>
            <small className="text-[11px] text-[#3b4a58] sm:text-xs">
              Menunggu
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
