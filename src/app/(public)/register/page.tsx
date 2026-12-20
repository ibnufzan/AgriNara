import Link from 'next/link';
export const metadata = { title: 'Daftar' };
export default function Register() {
  return (
    <article className="wrap block-space reading">
      <h1 className="headline">Daftar AgriNara</h1>
      <p className="lead" role="status">
        Pendaftaran akun belum terhubung. Siapkan informasi berikut sesuai peran
        Anda.
      </p>
      <h2>Perusahaan</h2>
      <p>
        Siapkan email admin dan profil perusahaan. Setelah verifikasi email,
        admin dapat mengatur ruang kerja dan mengundang mitra.
      </p>
      <h2>Kios tani</h2>
      <p>
        Siapkan email, nama usaha, dan lokasi kios. Perusahaan perlu menyetujui
        kemitraan sebelum kios dapat menerima pesanan.
      </p>
      <h2>Petugas dan petani</h2>
      <p>
        Hubungi admin perusahaan untuk mendapatkan undangan. Petani juga dapat
        bergabung melalui proses persetujuan kemitraan.
      </p>
      <Link className="pill mt-8" href="/cara-kerja">
        Pelajari alur kemitraan
      </Link>
    </article>
  );
}
