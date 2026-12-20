'use client';

export default function OfficerError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="panel space-y-3">
      <h1>Data petugas lapangan belum dapat dimuat</h1>
      <p role="alert" className="text-sm text-[#9e351c]">
        Terjadi gangguan saat membaca data ruang kerja ini. Periksa koneksi Anda
        lalu coba muat ulang.
      </p>
      <button
        className="secondary min-h-[44px] cursor-pointer"
        type="button"
        onClick={reset}
      >
        Coba lagi
      </button>
    </section>
  );
}
