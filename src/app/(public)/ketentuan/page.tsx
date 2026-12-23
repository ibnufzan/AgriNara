import { LegalDocument, type LegalSection } from '../legal-page';

export const metadata = { title: 'Syarat dan Ketentuan' };

const sections: readonly LegalSection[] = [
  {
    id: 'ruang-lingkup',
    title: 'Ruang Lingkup Platform',
    paragraphs: [
      'AgriNara menyediakan sistem pencatatan dan koordinasi contract farming bagi empat peran utama: Perusahaan (pabrik/pemilik kontrak), Petugas Lapangan, Petani Mitra, dan Kios Tani.',
      'Dengan mendaftar atau masuk ke AgriNara, Anda menyetujui ketentuan penggunaan berikut untuk menjaga kejelasan operasional di seluruh ekosistem kemitraan.',
    ],
  },
  {
    id: 'akun-dan-akses',
    title: 'Akun, Peran, dan Tanggung Jawab',
    paragraphs: [
      'Setiap pengguna wajib menggunakan akun pribadi, menjaga kerahasiaan kata sandi, serta memastikan informasi profil usaha, lahan, maupun kontak yang didaftarkan adalah benar dan mutakhir.',
    ],
    bullets: [
      'Perusahaan dan Kios Tani dapat mendaftar secara mandiri melalui halaman pendaftaran resmi AgriNara.',
      'Petugas Lapangan dan Petani Mitra mengaktifkan akses melalui tautan undangan resmi yang dikirim oleh admin perusahaan.',
      'Pengguna bertanggung jawab penuh atas laporan budidaya, konfirmasi pesanan, dan keputusan persetujuan yang dilakukan melalui akunnya.',
    ],
  },
  {
    id: 'kontrak-dan-pelaporan',
    title: 'Kontrak Tani dan Pelaporan Budidaya',
    paragraphs: [
      'Komoditas, luas lahan, target hasil panen, jadwal budidaya, dan alokasi modal virtual disepakati oleh perusahaan dan petani sebelum kontrak diaktifkan.',
      'Petani menyampaikan laporan kondisi tanaman secara berkala, dan petugas lapangan berwenang memverifikasi laporan atau meminta revisi apabila informasi lapangan belum lengkap.',
    ],
  },
  {
    id: 'pengadaan-dan-ai',
    title: 'Rekomendasi AI dan Persetujuan Petugas',
    paragraphs: [
      'Agen AI AgriNara membantu menganalisis kebutuhan budidaya dengan membandingkan cuaca, fase tanaman, sisa modal, stok, dan harga kios mitra.',
      'Rekomendasi AI bersifat pendukung keputusan. Petugas lapangan yang berwenang wajib memeriksa alasan rekomendasi, selisih harga, dan ketersediaan modal sebelum menyetujui, merevisi, atau menolak pengadaan.',
    ],
  },
  {
    id: 'voucher-dan-kios',
    title: 'Penggunaan Voucher dan Penyerahan Barang',
    paragraphs: [
      'Setelah pengadaan disetujui dan dikonfirmasi oleh kios mitra, sistem menerbitkan voucher pengambilan barang sekali pakai.',
    ],
    bullets: [
      'Voucher hanya dapat digunakan di kios mitra yang tertera sebelum batas masa berlaku berakhir.',
      'Kios wajib memvalidasi voucher dan mencatat penyerahan barang sesuai daftar pesanan.',
      'Petani wajib memeriksa kesesuaian jenis dan jumlah barang sebelum mencatat konfirmasi penerimaan di aplikasi.',
    ],
  },
  {
    id: 'pencatatan-virtual',
    title: 'Pencatatan Modal Virtual (Escrow Guard)',
    paragraphs: [
      'Saldo modal tersedia, dana dicadangkan, dan dana tersalurkan pada fitur Escrow Guard merupakan simulasi pencatatan alokasi modal kemitraan untuk kebutuhan transparansi pengadaan.',
      'AgriNara tidak menyimpan uang nasabah, tidak memproses transfer pembayaran antarbank, dan tidak melayani pencairan dana tunai. Penyelesaian finansial di luar pencatatan virtual dilakukan langsung oleh para pihak sesuai perjanjian kemitraan masing-masing.',
    ],
  },
];

export default function KetentuanPage() {
  return (
    <LegalDocument
      badge="Ketentuan Layanan"
      title="Syarat dan Ketentuan"
      lead="Aturan penggunaan platform AgriNara bagi perusahaan, petugas lapangan, petani mitra, dan kios tani dalam menjalankan kemitraan pertanian digital."
      updatedAt="Desember 2026"
      calloutTitle="Penting mengenai Escrow Guard"
      calloutBody="Saldo escrow dan penyelesaian transaksi di AgriNara adalah pencatatan modal virtual. Platform tidak memproses transfer pembayaran atau pencairan uang tunai."
      sections={sections}
      relatedHref="/privasi"
      relatedLabel="Baca Kebijakan Privasi"
      relatedDesc="Pelajari bagaimana data kemitraan, laporan kebun, dan lokasi lahan Anda dikelola dan dilindungi."
    />
  );
}
