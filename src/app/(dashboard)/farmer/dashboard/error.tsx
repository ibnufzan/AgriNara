'use client';

export default function FarmerError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="panel space-y-3">
      <h1>Data petani belum dapat dimuat</h1>
      <p role="alert" className="text-sm text-[#9e351c]">
        Periksa koneksi Anda dan coba muat ulang halaman ini.
      </p>
      <button
        className="secondary min-h-[48px] cursor-pointer"
        type="button"
        onClick={reset}
      >
        Coba lagi
      </button>
    </section>
  );
}
