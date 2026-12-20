import Link from 'next/link';
export const metadata = { title: 'Masuk' };
export default function Login() {
  return (
    <article className="wrap block-space reading">
      <h1 className="headline">Masuk ke AgriNara</h1>
      <p className="lead" role="status">
        Layanan masuk belum terhubung. Akses akun memerlukan konfigurasi
        autentikasi AgriNara.
      </p>
      <h2>Sudah menerima undangan?</h2>
      <p>
        Gunakan tautan dalam email undangan untuk bergabung dengan perusahaan
        yang mengundang Anda. Jika tautan kedaluwarsa, hubungi admin perusahaan.
      </p>
      <Link className="pill mt-8" href="/register">
        Lihat cara mendaftar
      </Link>
    </article>
  );
}
