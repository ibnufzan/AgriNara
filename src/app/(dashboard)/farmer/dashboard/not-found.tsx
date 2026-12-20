import Link from 'next/link';

export default function FarmerNotFound() {
  return (
    <section className="panel space-y-3">
      <h1>Akses petani tidak tersedia</h1>
      <p className="text-sm text-[#52685e]">
        Akun Anda tidak terdaftar sebagai petani mitra aktif pada AgriNara.
        Gunakan tautan undangan dari perusahaan mitra untuk mengaktifkan akses
        petani.
      </p>
      <Link
        className="secondary min-h-[48px] cursor-pointer hover:no-underline"
        href="/workspace"
      >
        Kembali ke ruang kerja
      </Link>
    </section>
  );
}
