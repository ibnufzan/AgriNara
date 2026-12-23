import { LegalDocument, type LegalSection } from '../legal-page';

export const metadata = { title: 'Kebijakan Privasi' };

const sections: readonly LegalSection[] = [
  {
    id: 'data-dikumpulkan',
    title: 'Data Kemitraan yang Dikumpulkan',
    paragraphs: [
      'AgriNara mengumpulkan informasi yang diperlukan untuk menjalankan alur contract farming secara terstruktur dan dapat ditelusuri oleh para pihak yang berwenang.',
    ],
    bullets: [
      'Identitas akun dan profil usaha: nama lengkap, email, nomor telepon, nama perusahaan atau kios, serta alamat operasional.',
      'Data lahan dan budidaya: lokasi kebun, koordinat peta, luas lahan, komoditas, jadwal tanam, serta foto dan catatan laporan perkembangan tanaman.',
      'Data operasional kemitraan: kontrak tani, usulan pengadaan, catatan persetujuan petugas, voucher pengambilan barang, serta riwayat transaksi virtual Escrow Guard.',
    ],
  },
  {
    id: 'penggunaan-data',
    title: 'Tujuan Penggunaan Data',
    paragraphs: [
      'Seluruh data digunakan semata-mata untuk operasional kemitraan di dalam platform AgriNara dan tidak dijual kepada pihak ketiga.',
    ],
    bullets: [
      'Menghubungkan kontrak perusahaan dengan aktivitas budidaya petani dan penyaluran sarana produksi melalui kios mitra.',
      'Memberikan konteks kepada agen AI AgriNara (fase tanaman, cuaca lokal, sisa modal virtual, stok, dan harga kios) untuk menyusun rekomendasi pengadaan yang ditinjau petugas.',
      'Menjaga catatan audit atas setiap persetujuan, penerbitan voucher, penyerahan barang, dan konfirmasi penerimaan.',
    ],
  },
  {
    id: 'akses-keamanan',
    title: 'Batasan Akses dan Keamanan',
    paragraphs: [
      'Akses terhadap data dibatasi ketat di sisi server berdasarkan sesi terverifikasi, peran akun, kepemilikan perusahaan (tenant isolation), serta penugasan aktif.',
    ],
    bullets: [
      'Admin perusahaan hanya dapat mengakses kontrak, lahan, modal, dan mitra yang terhubung dengan perusahaannya.',
      'Petugas lapangan hanya melihat data kebun dan laporan dari petani binaannya.',
      'Kios mitra hanya menerima informasi yang relevan untuk memproses pesanan dan memvalidasi voucher pengambilan barang.',
    ],
  },
  {
    id: 'lokasi-dan-foto',
    title: 'Data Lokasi, Foto Kebun, dan Layanan Peta',
    paragraphs: [
      'Koordinat lokasi lahan dan kios digunakan untuk menampilkan peta kemitraan (OpenStreetMap) serta mengambil prakiraan cuaca harian (Open-Meteo) sesuai lokasi budidaya.',
      'Saat mengunggah foto laporan kebun, petani dan petugas disarankan untuk hanya menampilkan kondisi tanaman atau lahan dan menghindari penyertaan dokumen identitas pribadi yang tidak diperlukan.',
    ],
  },
  {
    id: 'retensi-koreksi',
    title: 'Penyimpanan, Koreksi, dan Permintaan Data',
    paragraphs: [
      'Riwayat kontrak, laporan budidaya, dan pencatatan transaksi virtual disimpan selama akun dan kemitraan aktif guna menjaga transparansi serta keterlacakan audit.',
      'Anda dapat memperbarui informasi profil langsung dari halaman Profil pada dashboard masing-masing, atau menghubungi admin pengelola kemitraan perusahaan Anda untuk pemeriksaan, koreksi data kemitraan, maupun penonaktifan akun.',
    ],
  },
];

export default function PrivasiPage() {
  return (
    <LegalDocument
      badge="Privasi & Keamanan Data"
      title="Kebijakan Privasi"
      lead="Penjelasan ringkas dan transparan mengenai bagaimana AgriNara mengumpulkan, menggunakan, membatasi akses, dan melindungi data kemitraan pertanian Anda."
      updatedAt="Desember 2026"
      calloutTitle="Prinsip perlindungan data AgriNara"
      calloutBody="Akses data dikontrol di sisi server mengikuti perusahaan dan penugasan aktif. AgriNara tidak mengumpulkan data rekening bank atau memproses transfer dana nyata."
      sections={sections}
      relatedHref="/ketentuan"
      relatedLabel="Baca Syarat & Ketentuan"
      relatedDesc="Pelajari aturan penggunaan akun, persetujuan pengadaan, dan pencatatan modal virtual."
    />
  );
}
