export const metadata = { title: 'Tentang AgriNara' };
export default function Page() {
  return (
    <article className="wrap block-space reading">
      <h1 className="headline">Tentang AgriNara</h1>
      <h2>Kenapa AgriNara dibuat?</h2>
      <p>
        Laporan kebun, anggaran kemitraan, dan pesanan kios sering disimpan
        terpisah. Kami ingin perusahaan dan petani dapat menelusuri keputusan
        pengadaan sampai ke kondisi lahan yang mendasarinya.
      </p>
      <h2>Tujuan kami</h2>
      <p>
        Kami ingin kemitraan pangan lebih transparan. AgriNara menghubungkan
        catatan kontrak dengan laporan petani dan membantu petugas membandingkan
        pilihan pengadaan.
      </p>
      <h2>Tim pengembang</h2>
      <p>
        Firman mengembangkan platform perusahaan, backend, dan database. Sarip
        mengembangkan dashboard petugas, petani, dan kios. Ibnu mengembangkan
        agen AI dan alur persetujuan manusia.
      </p>
    </article>
  );
}
