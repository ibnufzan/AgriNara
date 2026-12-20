import Link from 'next/link';

export default function OfficerNotFound() {
  return (
    <section className="panel space-y-3">
      <h1>Akses petugas lapangan tidak tersedia</h1>
      <p className="text-sm text-[#52685e]">
        Akun Anda tidak terdaftar sebagai petugas lapangan aktif pada perusahaan
        ini, atau tautan tidak ditemukan.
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
