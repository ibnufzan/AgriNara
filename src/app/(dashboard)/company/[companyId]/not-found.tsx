import Link from 'next/link';

export default function CompanyNotFound() {
  return (
    <section className="panel">
      <h2>Data tidak ditemukan atau akses tidak tersedia</h2>
      <Link className="text-link mt-4" href="/workspace">
        Kembali ke ruang kerja
      </Link>
    </section>
  );
}
