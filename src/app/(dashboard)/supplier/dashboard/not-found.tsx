import Link from 'next/link';

export default function SupplierNotFound() {
  return (
    <section className="panel space-y-3">
      <h1>Akses kios tidak tersedia</h1>
      <p className="text-sm text-[#52685e]">
        Akun Anda tidak terdaftar sebagai kios mitra aktif pada AgriNara.
        Pastikan Anda masuk dengan akun kios yang sudah terdaftar dan aktif.
      </p>
      <Link
        className="secondary min-h-[44px] cursor-pointer hover:no-underline"
        href="/workspace"
      >
        Kembali ke ruang kerja
      </Link>
    </section>
  );
}
