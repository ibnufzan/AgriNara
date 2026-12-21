'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, ImageUp, X } from 'lucide-react';
import jsQR from 'jsqr';

export function VoucherQrScanner({
  onDetected,
}: {
  onDetected: (code: string) => void;
}) {
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  async function startCamera() {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError(
        'Kamera tidak tersedia di browser ini. Gunakan Unggah Gambar QR atau masukkan kode secara manual.',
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
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const decoded = jsQR(imgData.data, imgData.width, imgData.height);
              if (decoded?.data) {
                onDetected(decoded.data.trim());
                stopCamera();
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      });
    } catch {
      setScanError(
        'Izin kamera ditolak atau kamera sedang dipakai aplikasi lain.',
      );
      stopCamera();
    }
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    setScanError(null);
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
          onDetected(decoded.data.trim());
        } else {
          setScanError(
            'QR code tidak terbaca dari gambar. Pastikan gambar jelas atau masukkan kode UUID manual.',
          );
        }
      };
      img.onerror = () => setScanError('File gambar tidak dapat dibaca.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={scanning ? stopCamera : startCamera}
          className="secondary min-h-[40px] cursor-pointer px-3 py-1.5 text-xs"
        >
          {scanning ? (
            <>
              <X size={15} aria-hidden="true" />
              <span>Tutup kamera</span>
            </>
          ) : (
            <>
              <Camera size={15} aria-hidden="true" />
              <span>Scan QR Kamera</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="secondary min-h-[40px] cursor-pointer px-3 py-1.5 text-xs"
        >
          <ImageUp size={15} aria-hidden="true" />
          <span>Unggah Gambar QR</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleImageUpload}
          className="sr-only"
          aria-label="Unggah gambar QR voucher petani"
        />
      </div>

      {scanning && (
        <div className="overflow-hidden rounded-xl border border-[#118c27] bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            className="max-h-[260px] w-full object-cover"
          />
          <p className="bg-[#033724] px-3 py-2 text-center text-xs font-medium text-white">
            Arahkan kamera ke QR code voucher petani…
          </p>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {scanError && (
        <p role="alert" className="text-xs font-medium text-[#9e351c]">
          {scanError}
        </p>
      )}
    </div>
  );
}
