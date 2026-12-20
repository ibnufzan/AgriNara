# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# AgriNara
### AI-Powered Contract Farming & Escrow Guard

| Document Information | Description |
|---|---|
| Product Name | AgriNara |
| Document Version | 1.0 |
| Product Type | B2B SaaS |
| Platform | Responsive Web Application |
| Industry | Agritech & Supply Chain |
| Competition | Tech League 2026 – Software Development |
| Primary Customer | Perusahaan Pangan |
| Development Status | Product Planning |
| AI Architecture | Single Agent with Multiple Tools |
| Software Architecture | Modular Monolith |
| Financial Mechanism | Simulated Escrow Ledger |

---

# 1. PRODUCT OVERVIEW

## 1.1 Deskripsi Produk

AgriNara merupakan platform digital pengelolaan kemitraan kontrak tani berbasis Agentic AI yang mengintegrasikan perusahaan pangan, petugas lapangan, petani, dan kios tani dalam satu ekosistem operasional.

AgriNara membantu perusahaan pangan mengelola kontrak kemitraan, mengalokasikan modal budidaya, memantau perkembangan tanaman, serta memastikan penggunaan modal sesuai kebutuhan pertanian melalui mekanisme Escrow Guard.

Agentic AI berperan dalam menganalisis perkembangan budidaya, mengakses informasi cuaca, memeriksa ketersediaan modal, membandingkan penawaran kios, dan menyusun rencana pengadaan. Tindakan yang berdampak pada penggunaan modal dan transaksi hanya dapat dilakukan setelah memperoleh persetujuan petugas lapangan melalui mekanisme Human-in-the-Loop.

AI tidak menggunakan panel chatbot sebagai antarmuka utama, melainkan bekerja secara terintegrasi dalam workflow aplikasi melalui pendekatan Embedded Agentic AI.

## 1.2 Product Vision

Mewujudkan ekosistem kemitraan pertanian yang transparan, adaptif, efisien, dan terkendali melalui kolaborasi manusia dan Agentic AI.

## 1.3 Product Mission

1. Mendigitalisasi pengelolaan kontrak kemitraan antara perusahaan pangan dan petani.
2. Meningkatkan transparansi penggunaan modal budidaya.
3. Membantu petugas lapangan mengambil keputusan berdasarkan data.
4. Mempermudah petani memperoleh kebutuhan budidaya secara tepat waktu.
5. Mengintegrasikan pengadaan kebutuhan pertanian dengan kios tani mitra.
6. Menerapkan otomatisasi AI yang tetap berada dalam kendali manusia.

## 1.4 Product Positioning

AgriNara diposisikan sebagai platform B2B SaaS yang berfokus pada pengawalan pelaksanaan kontrak tani, pengelolaan modal budidaya, serta otomatisasi pengadaan berbasis Agentic AI.

AgriNara bukan marketplace pertanian, aplikasi pinjaman modal, layanan investasi, maupun aplikasi monitoring tanaman konvensional. Fokus utama produk adalah membantu perusahaan pangan menjalankan kemitraan pertanian secara lebih terstruktur, transparan, dan terkendali.

## 1.5 Unique Selling Proposition

AgriNara mengintegrasikan empat komponen utama dalam satu platform:

1. Digital Contract Farming.
2. Agentic AI Procurement.
3. Escrow Guard.
4. Human-in-the-Loop.

Kombinasi tersebut memungkinkan AI tidak hanya memberikan rekomendasi, tetapi juga merencanakan tindakan, menggunakan tools, mengevaluasi alternatif, meminta persetujuan manusia, dan melanjutkan eksekusi melalui sistem.

---

# 2. PROBLEM STATEMENT

## 2.1 Latar Belakang

Perusahaan pangan membutuhkan pasokan hasil pertanian yang konsisten untuk mendukung kegiatan produksi. Salah satu pendekatan yang dapat digunakan adalah contract farming, yaitu kemitraan antara perusahaan dan petani berdasarkan kesepakatan mengenai proses produksi, pembiayaan, serta penyerahan hasil pertanian.

Dalam pelaksanaannya, perusahaan dapat memberikan dukungan modal kepada petani untuk memenuhi kebutuhan budidaya. Namun, penggunaan modal, perkembangan tanaman, pengadaan kebutuhan pertanian, dan koordinasi antar pihak berpotensi sulit dipantau apabila belum terintegrasi dalam satu sistem.

AgriNara dirancang untuk membantu mengatasi permasalahan tersebut melalui digitalisasi kontrak, monitoring budidaya, pengawasan modal, dan otomatisasi pengadaan berbasis Agentic AI.

## 2.2 Identifikasi Permasalahan

| ID | Stakeholder | Permasalahan |
|---|---|---|
| PS-01 | Perusahaan Pangan | Kesulitan memantau penggunaan modal budidaya secara terperinci. |
| PS-02 | Perusahaan Pangan | Risiko keterlambatan pengadaan yang dapat mengganggu keberlangsungan pasokan. |
| PS-03 | Perusahaan Pangan | Informasi kontrak, progres, pengadaan, dan penggunaan modal belum terintegrasi. |
| PS-04 | Petugas Lapangan | Monitoring beberapa petani membutuhkan waktu dan koordinasi. |
| PS-05 | Petugas Lapangan | Pemeriksaan kebutuhan budidaya, cuaca, harga, dan stok dilakukan melalui berbagai sumber. |
| PS-06 | Petani | Berpotensi mengalami keterlambatan memperoleh kebutuhan budidaya. |
| PS-07 | Petani | Kesulitan mengetahui penggunaan dan sisa alokasi modal secara terperinci. |
| PS-08 | Kios Tani | Pengelolaan pesanan kemitraan dan penyerahan barang membutuhkan pencatatan yang terstruktur. |

Permasalahan tersebut merupakan hipotesis produk yang perlu divalidasi melalui literatur, observasi, atau wawancara dengan calon pengguna.

## 2.3 Proposed Solution

| Permasalahan | Solusi AgriNara |
|---|---|
| Pengelolaan kontrak belum terintegrasi | Digital Contract Farming |
| Monitoring budidaya membutuhkan koordinasi | Farm Monitoring |
| Penggunaan modal sulit ditelusuri | Escrow Guard |
| Pengadaan kebutuhan dilakukan secara manual | Agentic AI Procurement |
| Risiko tindakan otomatis yang tidak tepat | Human-in-the-Loop |
| Distribusi kebutuhan pertanian kurang terstruktur | Digital Voucher |
| Dokumentasi aktivitas tersebar | Audit Trail & Reporting |

---

# 3. PRODUCT GOALS AND SUCCESS METRICS

## 3.1 Product Goals

| ID | Tujuan |
|---|---|
| PG-01 | Memusatkan pengelolaan kontrak kemitraan dalam satu platform. |
| PG-02 | Meningkatkan transparansi penggunaan modal budidaya. |
| PG-03 | Mengurangi pekerjaan administratif petugas lapangan. |
| PG-04 | Membantu pengadaan kebutuhan pertanian secara adaptif. |
| PG-05 | Memastikan tindakan kritis memperoleh persetujuan manusia. |
| PG-06 | Meningkatkan koordinasi antar stakeholder. |
| PG-07 | Menyediakan dokumentasi aktivitas yang dapat ditelusuri. |
| PG-08 | Mendukung pengembangan kemitraan dalam skala yang lebih besar. |

## 3.2 Success Metrics

| Indikator | Target MVP |
|---|---|
| Keberhasilan skenario bisnis utama | 100% skenario utama lulus pengujian |
| Pengadaan dengan persetujuan sah | 100% |
| Transaksi escrow tercatat | 100% |
| Eksekusi tanpa persetujuan | 0 kasus |
| Penggunaan voucher ganda | 0 kasus |
| Saldo escrow negatif | 0 kasus |
| Aktivitas AI tool calling tercatat | 100% |
| Akses data lintas perusahaan tanpa izin | 0 kasus |
| Keberhasilan skenario adaptive planning | Seluruh skenario utama berhasil |
| Kelengkapan audit trail tindakan kritis | 100% |

Target tersebut merupakan acceptance target pengujian MVP, bukan hasil pengukuran aplikasi yang telah tercapai.

## 3.3 Long-Term Impact Metrics

Indikator dampak jangka panjang yang dapat diukur setelah implementasi lapangan meliputi:

- Waktu yang dibutuhkan untuk memproses pengadaan.
- Waktu administratif petugas lapangan.
- Persentase pengadaan yang diterima tepat waktu.
- Persentase penggunaan modal sesuai rencana.
- Tingkat penyelesaian kontrak.
- Kepuasan perusahaan, petugas, petani, dan kios.
- Tingkat keberlanjutan kemitraan.

Target numerik dampak bisnis ditentukan setelah tersedia data baseline dan hasil pilot project.

---

# 4. PRODUCT SCOPE

## 4.1 In Scope

1. Public Website.
2. Authentication and Authorization.
3. Multi-Tenant Management.
4. Company Management.
5. Field Officer Management.
6. Farmer Management.
7. Supplier Management.
8. Farm Management.
9. Contract Farming.
10. Crop Planning.
11. Farm Monitoring.
12. Farm Report Verification.
13. Agentic AI Engine.
14. Weather API Integration.
15. AI Procurement Recommendation.
16. Human-in-the-Loop Approval.
17. Escrow Ledger.
18. Product Catalog.
19. Inventory Management.
20. Purchase Order Management.
21. Digital Voucher.
22. Virtual Settlement.
23. Notification System.
24. Dashboard Analytics.
25. Partnership Map.
26. Reporting.
27. Audit Trail.
28. Account Settings.

## 4.2 Out of Scope

Fitur berikut tidak menjadi bagian wajib versi kompetisi:

- Payment gateway sungguhan.
- Penitipan dan transfer dana riil.
- Pinjaman atau investasi modal pertanian.
- Marketplace pertanian terbuka.
- Blockchain dan cryptocurrency.
- Perangkat IoT pertanian.
- Prediksi harga komoditas.
- Sistem logistik pengiriman.
- Integrasi ERP perusahaan.
- Native mobile application.
- Multi-agent architecture.
- Panel AI chatbot.
- Platform Super Admin Dashboard terpisah.

## 4.3 MVP Focus

Versi kompetisi berfokus pada satu jenis komoditas utama, yaitu cabai, dengan perusahaan pengolahan pangan sebagai pelanggan utama.

Skenario utama mencakup satu perusahaan, satu petugas lapangan, tiga petani, dan beberapa kios mitra.

Arsitektur tetap dirancang agar mendukung banyak perusahaan, petugas, petani, kios, dan komoditas pada pengembangan selanjutnya.

---

# 5. TARGET USERS AND USER ROLES

## 5.1 Primary Customer

Primary customer AgriNara adalah perusahaan pangan yang menjalankan kemitraan kontrak tani dengan petani untuk mendukung kebutuhan pasokan bahan baku.

Perusahaan merupakan pihak yang memperoleh manfaat bisnis utama dan menjadi calon pelanggan berbayar AgriNara.

## 5.2 Business Entities

AgriNara memiliki tiga entitas bisnis:

1. Perusahaan Pangan.
2. Petani.
3. Kios Tani.

Petugas lapangan merupakan bagian dari perusahaan pangan dan bertindak sebagai verifikator serta pihak yang diberikan kewenangan untuk menyetujui pengadaan.

## 5.3 Company Admin

Company Admin merupakan pengguna yang mewakili perusahaan pangan dalam mengelola keseluruhan program kemitraan.

Tanggung jawab:

- Mengelola profil perusahaan.
- Membuat dan mengelola kontrak tani.
- Mengalokasikan modal budidaya.
- Mengelola petugas lapangan.
- Mengelola petani mitra.
- Menugaskan petugas kepada petani.
- Mengelola kios mitra.
- Memantau perkembangan budidaya.
- Memantau penggunaan modal.
- Memantau aktivitas AI Agent.
- Memantau pengadaan dan settlement.
- Mengakses laporan perusahaan.

## 5.4 Field Officer

Field Officer merupakan pegawai atau petugas yang ditunjuk perusahaan untuk mengawasi petani binaan.

Tanggung jawab:

- Memantau petani yang ditugaskan.
- Memeriksa laporan perkembangan budidaya.
- Memverifikasi foto dan informasi tanaman.
- Melakukan inspeksi lapangan apabila diperlukan.
- Memeriksa rekomendasi pengadaan AI.
- Menyetujui, menolak, atau meminta revisi pengadaan.
- Mendokumentasikan hasil pemeriksaan.
- Memantau pelaksanaan pengadaan petani binaan.

Petugas tidak wajib melakukan verifikasi setiap hari. Aktivitas dilakukan berdasarkan laporan petani, kebutuhan pengadaan, jadwal inspeksi, dan temuan risiko.

## 5.5 Farmer

Farmer merupakan petani yang menjalin kontrak kemitraan dengan perusahaan pangan.

Tanggung jawab:

- Meninjau dan menyetujui kontrak.
- Menjalankan kegiatan budidaya.
- Mengikuti rencana budidaya yang disepakati.
- Mengirimkan laporan perkembangan tanaman.
- Mengunggah foto kondisi kebun.
- Memantau penggunaan modal.
- Menerima voucher pengambilan barang.
- Mengambil kebutuhan pertanian di kios mitra.
- Mengonfirmasi penerimaan barang.
- Melaporkan hasil panen.

## 5.6 Supplier

Supplier merupakan kios tani independen yang menjadi penyedia kebutuhan budidaya bagi petani dalam jaringan kemitraan perusahaan.

Tanggung jawab:

- Mengelola profil kios.
- Mengelola katalog produk.
- Mengelola harga dan persediaan.
- Menerima pesanan pengadaan.
- Mengonfirmasi ketersediaan barang.
- Menyiapkan barang.
- Memvalidasi voucher.
- Mencatat penyerahan barang.
- Memantau settlement virtual.

Kios tidak harus dimiliki oleh perusahaan pangan. Kios merupakan mitra eksternal yang telah disetujui untuk mengikuti jaringan pengadaan perusahaan.

## 5.7 Role-Based Access Control

| Hak Akses | Company Admin | Field Officer | Farmer | Supplier |
|---|---|---|---|---|
| Membuat kontrak | Ya | Tidak | Tidak | Tidak |
| Menyetujui kontrak sebagai petani | Tidak | Tidak | Ya | Tidak |
| Mengalokasikan modal | Ya | Tidak | Tidak | Tidak |
| Mengelola petugas | Ya | Tidak | Tidak | Tidak |
| Menugaskan petani | Ya | Tidak | Tidak | Tidak |
| Mengelola kios mitra | Ya | Tidak | Tidak | Tidak |
| Melihat seluruh kontrak perusahaan | Ya | Tidak | Tidak | Tidak |
| Melihat kontrak terkait | Ya | Ya | Ya | Tidak |
| Mengirim laporan budidaya | Tidak | Tidak | Ya | Tidak |
| Memverifikasi laporan | Tidak | Ya | Tidak | Tidak |
| Melihat rekomendasi AI | Ya | Ya | Terbatas | Tidak |
| Menyetujui pengadaan | Tidak | Ya | Tidak | Tidak |
| Melihat saldo modal terkait | Ya | Ya | Ya | Tidak |
| Mengelola stok kios | Tidak | Tidak | Tidak | Ya |
| Mengonfirmasi pesanan | Tidak | Tidak | Tidak | Ya |
| Melihat voucher | Tidak | Terbatas | Ya | Terbatas |
| Memvalidasi voucher | Tidak | Tidak | Tidak | Ya |
| Mengonfirmasi penerimaan barang | Tidak | Tidak | Ya | Tidak |
| Melihat settlement terkait | Ya | Tidak | Tidak | Ya |
| Melihat audit trail | Ya | Terbatas | Tidak | Tidak |

Seluruh hak akses wajib divalidasi melalui backend. Penyembunyian menu pada frontend tidak dianggap sebagai mekanisme keamanan yang memadai.

---

# 6. BUSINESS MODEL

## 6.1 Business Model Overview

AgriNara menggunakan model B2B SaaS dengan perusahaan pangan sebagai pelanggan utama.

| Komponen | Deskripsi |
|---|---|
| Customer Segment | Perusahaan pangan dan pengolahan hasil pertanian |
| Primary Customer | Perusahaan yang menjalankan contract farming |
| End Users | Admin, petugas, petani, kios |
| Value Proposition | Pengawasan modal dan otomatisasi operasional kemitraan |
| Revenue Stream | Biaya berlangganan perusahaan |
| Pricing Basis | Jumlah kontrak atau petani aktif |
| Key Partners | Petani, kios, tenaga ahli pertanian |
| Key Resources | Platform, database, AI Agent, data budidaya |
| Cost Structure | Infrastruktur, AI API, pengembangan, operasional |
| Customer Retention | Pengelolaan kemitraan sepanjang siklus budidaya |

## 6.2 Revenue Model

AgriNara dapat menggunakan biaya berlangganan berdasarkan jumlah petani atau kontrak aktif yang dikelola perusahaan.

Paket berlangganan dapat dikembangkan berdasarkan kapasitas pengguna, fitur analytics, kebutuhan integrasi, dan volume penggunaan AI.

Harga berlangganan belum ditentukan dan memerlukan validasi pasar.

## 6.3 Business Relationship

Hubungan perusahaan dan petani didasarkan pada kontrak kemitraan yang mengatur budidaya, dukungan modal, target produksi, dan penyerahan hasil pertanian.

Hubungan perusahaan dan kios didasarkan pada kerja sama penyediaan kebutuhan budidaya.

Hubungan petani dan kios berlangsung melalui proses pengambilan barang berdasarkan voucher yang diterbitkan AgriNara.

AgriNara berperan sebagai penyedia platform yang mengintegrasikan ketiga hubungan tersebut.

---

# 7. END-TO-END BUSINESS FLOW

## 7.1 Company Onboarding

1. Perusahaan pangan (pabrik) melakukan registrasi mandiri.
2. Pengguna memverifikasi email.
3. Pengguna melengkapi profil perusahaan.
4. Sistem membuat workspace perusahaan.
5. Pengguna memperoleh role Company Admin.
6. Admin mengakses dashboard perusahaan.

## 7.2 Field Officer Onboarding

1. Admin membuat akun petugas lapangan dari dashboard perusahaan.
2. Sistem menyiapkan keanggotaan petugas di workspace perusahaan dan mengirim
   tautan aktivasi ke email petugas.
3. Petugas membuka tautan, menetapkan kata sandi sendiri, lalu masuk.
4. Admin menugaskan petani binaan kepada petugas. Penugasan dapat disiapkan
   sebelum akun aktif.
5. Petugas memperoleh akses ke data petani binaan setelah akun, keanggotaan,
   dan penugasan aktif.

## 7.3 Farmer Onboarding

1. Admin membuat akun petani dari dashboard dan menautkannya ke workspace
   perusahaan.
2. Sistem mengirim tautan aktivasi. Petani menetapkan kata sandi sendiri lalu
   masuk.
3. Admin dan petani melengkapi profil dan data lahan sesuai kewenangannya.
   Admin memeriksa kelengkapan data sebelum membuat kontrak.
4. Petani meninjau dan menyetujui kontrak yang dikirim perusahaan. Kegiatan
   budidaya dengan modal escrow virtual dimulai setelah admin mengaktifkan
   kontrak.

## 7.4 Supplier Onboarding

1. Kios melakukan registrasi mandiri dan memverifikasi email.
2. Kios melengkapi profil usaha dan lokasi.
3. Perusahaan memilih kios yang sudah terdaftar dan memeriksa informasi usahanya.
4. Perusahaan menyetujui kemitraan.
5. Kios memasukkan katalog, harga, dan stok.
6. Kios menjadi kandidat pengadaan dalam jaringan perusahaan.

## 7.5 Contract Creation

1. Admin memilih petani mitra.
2. Admin memilih lahan pertanian.
3. Admin menentukan komoditas dan periode budidaya.
4. Admin memasukkan target produksi.
5. Admin menentukan ketentuan penyerahan hasil panen.
6. Admin menentukan total alokasi modal.
7. Admin memilih rencana budidaya tervalidasi.
8. Admin mengirimkan kontrak kepada petani.
9. Petani meninjau dan menyetujui kontrak.
10. Admin mengaktifkan kontrak setelah seluruh persyaratan terpenuhi.
11. Sistem membuat escrow account virtual.
12. Sistem mengaktifkan jadwal budidaya.

### Contoh alur awal

Dalam contoh simulasi, PT Pangan Nusantara mendaftar, membuat akun satu
petugas dan tiga petani, lalu menugaskan ketiga petani kepada petugas tersebut.
Perusahaan menjalin kemitraan dengan kios yang sudah terdaftar dan menyiapkan
satu kontrak untuk setiap petani. Ketiga petani mengaktifkan akun, masuk, dan
menyetujui kontraknya masing-masing. Admin mengaktifkan kontrak dan sistem
mencatat alokasi modal escrow virtual. AI Agent mulai membantu operasional
ketika pemicu yang sesuai terjadi, seperti verifikasi laporan budidaya.

## 7.6 Farm Monitoring

1. Petani melihat jadwal budidaya.
2. Petani melakukan aktivitas sesuai rencana.
3. Petani mengirimkan laporan perkembangan.
4. Petani mengunggah foto tanaman.
5. Sistem menyimpan laporan.
6. Petugas menerima pemberitahuan.
7. AI Agent dapat melakukan analisis awal.
8. Petugas memverifikasi laporan.
9. Hasil verifikasi menjadi bagian dari konteks AI.

## 7.7 AI Procurement Planning

1. AI Agent menerima trigger.
2. AI mengambil informasi kontrak.
3. AI memeriksa perkembangan budidaya.
4. AI mengambil rencana budidaya tervalidasi.
5. AI mengambil prakiraan cuaca.
6. AI mengidentifikasi kebutuhan yang relevan.
7. AI memeriksa saldo escrow.
8. AI mencari kios mitra yang memenuhi persyaratan.
9. AI memeriksa harga dan stok.
10. AI membandingkan alternatif.
11. AI menyusun draft pengadaan.
12. Sistem mengirimkan draft kepada petugas.

## 7.8 Human Approval

1. Petugas membuka rekomendasi pengadaan.
2. Petugas memeriksa laporan dan hasil analisis AI.
3. Petugas memeriksa barang, jumlah, harga, kios, dan saldo.
4. Petugas menyetujui, menolak, atau meminta revisi.
5. Sistem mencatat keputusan.
6. AI melanjutkan workflow berdasarkan keputusan tersebut.

## 7.9 Procurement Execution

1. Backend memvalidasi persetujuan.
2. Backend memeriksa ulang saldo, harga, dan stok.
3. Sistem mereservasi modal.
4. Sistem membuat purchase order.
5. Sistem mengirimkan pesanan kepada kios.
6. Kios mengonfirmasi pesanan.
7. Sistem menerbitkan voucher.
8. Petani menerima notifikasi.

## 7.10 Voucher Redemption

1. Petani membuka voucher.
2. Petani mendatangi kios yang ditentukan.
3. Kios memeriksa kode atau QR voucher.
4. Sistem memvalidasi status, pemilik, kios, dan masa berlaku.
5. Kios menyerahkan barang.
6. Kios mencatat penyerahan barang.
7. Petani mengonfirmasi penerimaan.
8. Sistem menyelesaikan transaksi virtual.
9. Sistem memperbarui saldo dan persediaan.
10. Sistem mencatat audit trail.

## 7.11 Contract Completion

1. Petani melaporkan hasil panen.
2. Petugas memverifikasi hasil panen.
3. Perusahaan mencatat penerimaan hasil pertanian.
4. Sistem memeriksa pengadaan yang belum selesai.
5. Sistem melepaskan reservasi yang dibatalkan.
6. Admin meninjau penggunaan modal dan hasil kontrak.
7. Sisa modal virtual yang tidak digunakan ditutup atau dikembalikan ke alokasi perusahaan.
8. Admin menyelesaikan kontrak.
9. Sistem menyimpan riwayat kontrak.

Pembayaran hasil panen sungguhan tidak diproses oleh MVP AgriNara.

---

# 8. INFORMATION ARCHITECTURE

## 8.1 Public Website

- Beranda.
- Cara Kerja.
- Solusi.
- Tentang Kami.
- FAQ.
- Login.
- Daftar perusahaan atau kios.
- Kebijakan Privasi.
- Syarat dan Ketentuan.

## 8.2 Company Dashboard

- Ringkasan.
- Kontrak Tani.
- Petani Mitra.
- Petugas Lapangan.
- Monitoring Kebun.
- Peta Kemitraan.
- Escrow.
- Pengadaan.
- AI Command Center.
- Persetujuan.
- Kios Mitra.
- Laporan.
- Pengaturan.

## 8.3 Field Officer Dashboard

- Ringkasan.
- Petani Binaan.
- Monitoring Kebun.
- Pusat Verifikasi.
- Persetujuan Pengadaan.
- Jadwal Inspeksi.
- AI Insights.
- Riwayat Aktivitas.
- Profil.

## 8.4 Farmer Dashboard

- Beranda.
- Kontrak Saya.
- Jadwal Budidaya.
- Laporan Progres.
- Modal Saya.
- Voucher.
- Riwayat.
- Profil.

## 8.5 Supplier Dashboard

- Ringkasan.
- Katalog Produk.
- Persediaan.
- Pesanan Masuk.
- Validasi Voucher.
- Settlement.
- Riwayat.
- Pengaturan.

---

# 9. PUBLIC WEBSITE REQUIREMENTS

## 9.1 Landing Page

Tujuan halaman adalah memperkenalkan AgriNara dan menjelaskan manfaat platform kepada calon perusahaan pengguna serta stakeholder lainnya.

Komponen:

- Navigation bar.
- Hero section.
- Product value proposition.
- Problem and solution section.
- Cara kerja AgriNara.
- Manfaat untuk setiap stakeholder.
- Agentic AI feature showcase.
- Escrow Guard feature showcase.
- Human-in-the-Loop explanation.
- Product dashboard preview.
- FAQ.
- CTA utama **Mulai kelola kontrak**, yang mengarah ke registrasi perusahaan.
- Footer.

Functional requirements:

| ID | Requirement | Priority |
|---|---|---|
| PUB-01 | Pengunjung dapat melihat informasi produk. | P0 |
| PUB-02 | Pengunjung dapat memahami alur kemitraan. | P0 |
| PUB-03 | Pengunjung dapat membuka halaman login dan registrasi perusahaan atau kios. | P0 |
| PUB-04 | Pengunjung dapat melihat manfaat setiap role. | P1 |
| PUB-05 | Pengunjung dapat membuka FAQ. | P1 |
| PUB-06 | Website mendukung tampilan mobile dan desktop. | P0 |

## 9.2 Cara Kerja

Halaman menjelaskan tahapan pembuatan kontrak, alokasi modal, monitoring, analisis AI, persetujuan, pengadaan, voucher, dan penyelesaian transaksi.

## 9.3 Solusi

Halaman menampilkan solusi berdasarkan kebutuhan perusahaan, petugas lapangan, petani, dan kios tani.

## 9.4 Tentang Kami

Halaman berisi visi, misi, latar belakang produk, dan informasi tim pengembang.

## 9.5 FAQ

FAQ mencakup pertanyaan mengenai contract farming, escrow virtual, AI Agent, persetujuan manusia, voucher, registrasi, keamanan data, dan penggunaan platform.

Testimoni hanya boleh ditampilkan apabila berasal dari pengguna nyata atau diberi label yang jelas sebagai contoh simulasi.

---

# 10. AUTHENTICATION AND ONBOARDING

## 10.1 Authentication Features

- Login menggunakan email dan password.
- Registrasi mandiri perusahaan dan kios.
- Pembuatan akun petugas dan petani oleh Company Admin melalui dashboard.
- Aktivasi akun petugas dan petani lewat tautan email untuk menetapkan kata sandi pertama.
- Email verification.
- Forgot password.
- Reset password.
- Logout.
- Session management.
- Role-based redirect.
- Workspace selection apabila pengguna memiliki lebih dari satu hubungan kemitraan.

## 10.2 Registration Policy

| Role | Mekanisme pendaftaran |
|---|---|
| Perusahaan (Company Admin) | Registrasi mandiri dan pembuatan workspace perusahaan. |
| Petugas Lapangan (Field Officer) | Akun dibuat oleh Company Admin dan ditautkan ke workspace perusahaan. |
| Petani (Farmer) | Akun dibuat oleh Company Admin dan ditautkan ke workspace perusahaan sebagai calon mitra. |
| Kios (Supplier) | Registrasi mandiri. Kios menerima pengadaan setelah kemitraan dengan perusahaan aktif. |

Registrasi publik hanya menerima Perusahaan dan Kios. Company Admin dengan
keanggotaan aktif hanya dapat menyiapkan akun dan hubungan di workspace yang ia
kelola. Jika alamat email sudah memiliki akun dengan role yang sesuai, pengguna
mengonfirmasi hubungan baru lewat tautan dan tetap memakai kata sandinya.

MVP memakai tautan aktivasi sekali pakai dengan masa berlaku terbatas untuk akun
baru. Akses operasional tersedia sesuai role dan hubungan workspace setelah
aktivasi selesai. Admin dapat mengirim ulang tautan untuk akun yang masih
menunggu aktivasi. Tautan sebelumnya menjadi tidak berlaku.

## 10.3 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| AUTH-01 | Pengguna dapat login dengan kredensial valid. | P0 |
| AUTH-02 | Sistem menolak kredensial tidak valid. | P0 |
| AUTH-03 | Sistem mengarahkan pengguna ke dashboard sesuai role. | P0 |
| AUTH-04 | Admin dapat membuat akun petugas dan petani di workspace perusahaan serta mengirim ulang tautan aktivasi. | P0 |
| AUTH-05 | Sistem memvalidasi tautan aktivasi dan mengizinkan pemilik email menetapkan kata sandi pertama. | P0 |
| AUTH-06 | Pengguna dapat melakukan reset password. | P1 |
| AUTH-07 | Sistem membatasi akses berdasarkan role dan workspace. | P0 |
| AUTH-08 | Akun nonaktif tidak dapat menjalankan tindakan operasional. | P0 |
| AUTH-09 | Pengguna dapat logout. | P0 |

---

# 11. COMPANY DASHBOARD REQUIREMENTS

## 11.1 Ringkasan

Dashboard utama perusahaan menampilkan kondisi keseluruhan kemitraan.

Komponen:

- Total kontrak aktif.
- Total petani mitra.
- Total petugas lapangan.
- Total kios mitra.
- Total alokasi modal.
- Saldo tersedia.
- Dana direservasi.
- Dana telah disalurkan.
- Pengadaan menunggu persetujuan.
- Perkembangan budidaya.
- Risiko dan temuan AI.
- Aktivitas terbaru.
- Grafik penggunaan modal.
- Ringkasan target produksi.

## 11.2 Kontrak Tani

Fitur:

- Daftar kontrak.
- Pencarian dan filter.
- Pembuatan kontrak.
- Detail kontrak.
- Pengiriman kontrak kepada petani.
- Aktivasi kontrak.
- Perubahan kontrak melalui amendment.
- Penangguhan kontrak.
- Penyelesaian kontrak.
- Pembatalan kontrak sesuai ketentuan.
- Riwayat perubahan kontrak.

Data kontrak:

- Nomor kontrak.
- Nama perusahaan.
- Nama petani.
- Lokasi lahan.
- Luas lahan.
- Komoditas.
- Varietas.
- Tanggal mulai.
- Estimasi tanggal panen.
- Target produksi.
- Satuan produksi.
- Alokasi modal.
- Ketentuan penyerahan hasil.
- Ketentuan harga atau mekanisme penetapan harga hasil panen.
- Rencana budidaya.
- Status kontrak.

Kontrak aktif tidak dapat diubah secara sepihak pada bagian material seperti alokasi modal, target produksi, dan ketentuan penyerahan. Perubahan tersebut memerlukan amendment dan persetujuan pihak terkait.

## 11.3 Petani Mitra

Fitur:

- Daftar petani.
- Buat akun petani, lihat status aktivasi, dan kirim ulang tautan aktivasi.
- Detail profil petani.
- Informasi lahan.
- Kontrak aktif.
- Petugas yang ditugaskan.
- Progres budidaya.
- Riwayat pengadaan.
- Status kemitraan.
- Penonaktifan kemitraan.

## 11.4 Petugas Lapangan

Fitur:

- Daftar petugas.
- Buat akun petugas, lihat status aktivasi, dan kirim ulang tautan aktivasi.
- Detail profil.
- Penugasan petani.
- Pemindahan penugasan.
- Informasi beban kerja.
- Jumlah laporan menunggu verifikasi.
- Jumlah persetujuan tertunda.
- Riwayat aktivitas.
- Penonaktifan petugas.

Satu perusahaan dapat memiliki banyak petugas. Satu petugas dapat menangani beberapa petani. Dalam MVP, satu petani memiliki satu petugas utama dalam satu perusahaan pada waktu yang sama.

## 11.5 Monitoring Kebun

Fitur:

- Daftar kebun petani.
- Tahapan budidaya.
- Timeline laporan.
- Foto perkembangan tanaman.
- Hasil verifikasi.
- Status risiko.
- Informasi cuaca.
- Riwayat kebutuhan budidaya.
- Detail progres per kontrak.

## 11.6 Peta Kemitraan

Fitur:

- Peta lokasi kebun.
- Peta lokasi kios mitra.
- Marker berdasarkan kategori.
- Filter petani dan kios.
- Informasi ringkas lokasi.
- Estimasi jarak geografis antara kebun dan kios.

Estimasi jarak MVP dapat menggunakan perhitungan geografis. Jarak tersebut tidak boleh ditampilkan sebagai jarak perjalanan jalan raya apabila belum menggunakan routing service.

## 11.7 Escrow

Fitur:

- Ringkasan total alokasi.
- Saldo tersedia.
- Dana direservasi.
- Dana disalurkan.
- Dana dikembalikan atau ditutup.
- Alokasi modal per kontrak.
- Penambahan modal yang sah.
- Riwayat transaksi.
- Detail transaksi.
- Filter berdasarkan petani, kontrak, status, dan periode.
- Export laporan.

Seluruh saldo pada MVP merupakan saldo virtual.

## 11.8 Pengadaan

Fitur:

- Daftar purchase order.
- Detail pesanan.
- Informasi petani dan kios.
- Daftar barang.
- Jumlah barang.
- Harga satuan.
- Total biaya.
- Status pesanan.
- Status voucher.
- Riwayat pengadaan.
- Pembatalan sesuai aturan bisnis.

## 11.9 AI Command Center

Fitur:

- Ringkasan aktivitas AI Agent.
- Daftar agent runs.
- Trigger yang digunakan.
- Status eksekusi.
- Tool calling logs.
- Hasil analisis.
- Ringkasan alasan rekomendasi.
- Temuan risiko.
- Rekomendasi pengadaan.
- Status persetujuan.
- Hasil eksekusi.
- Informasi kegagalan.
- Riwayat retry.
- Filter berdasarkan kontrak, petani, dan status.

AI Command Center bukan panel chatbot. Halaman berfungsi sebagai pusat monitoring dan observability aktivitas AI.

## 11.10 Persetujuan

Fitur:

- Daftar pengadaan menunggu persetujuan.
- Informasi petugas yang bertanggung jawab.
- Detail rekomendasi AI.
- Riwayat keputusan.
- Status persetujuan.
- Pemantauan waktu tunggu.
- Informasi revisi.

Dalam MVP, Company Admin memantau proses persetujuan. Persetujuan operasional dilakukan oleh Field Officer yang berwenang.

## 11.11 Kios Mitra

Fitur:

- Daftar kios.
- Detail profil kios.
- Pengiriman undangan kemitraan.
- Persetujuan kemitraan.
- Lokasi kios.
- Katalog barang.
- Informasi persediaan.
- Riwayat pengadaan.
- Status kemitraan.
- Penonaktifan kemitraan.

## 11.12 Laporan

Fitur:

- Laporan kontrak.
- Laporan petani.
- Laporan perkembangan budidaya.
- Laporan penggunaan modal.
- Laporan pengadaan.
- Laporan aktivitas AI.
- Laporan persetujuan.
- Laporan settlement.
- Export CSV.

## 11.13 Pengaturan

Fitur:

- Profil pengguna.
- Profil perusahaan.
- Pengaturan password.
- Kebijakan pengadaan.
- Batas kewenangan persetujuan.
- Preferensi notifikasi.
- Pengaturan workspace.

## 11.14 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| CMP-01 | Admin dapat mengelola profil perusahaan. | P0 |
| CMP-02 | Admin dapat membuat akun petugas dan petani serta mengelola aktivasinya. | P0 |
| CMP-03 | Admin dapat menugaskan petani kepada petugas. | P0 |
| CMP-04 | Admin dapat membuat dan mengaktifkan kontrak. | P0 |
| CMP-05 | Admin dapat mengalokasikan modal virtual. | P0 |
| CMP-06 | Admin dapat mengelola jaringan kios. | P0 |
| CMP-07 | Admin dapat memantau laporan budidaya. | P0 |
| CMP-08 | Admin dapat memantau saldo escrow. | P0 |
| CMP-09 | Admin dapat melihat pengadaan dan statusnya. | P0 |
| CMP-10 | Admin dapat melihat aktivitas AI Agent. | P0 |
| CMP-11 | Admin dapat melihat audit trail. | P0 |
| CMP-12 | Admin dapat melihat analytics perusahaan. | P1 |
| CMP-13 | Admin dapat melihat peta kemitraan. | P1 |
| CMP-14 | Admin dapat melakukan export laporan. | P1 |
| CMP-15 | Admin dapat menyelesaikan kontrak. | P1 |

---

# 12. FIELD OFFICER DASHBOARD REQUIREMENTS

## 12.1 Ringkasan

Komponen:

- Total petani binaan.
- Kontrak aktif.
- Laporan menunggu verifikasi.
- Pengadaan menunggu persetujuan.
- Temuan risiko.
- Jadwal inspeksi.
- Aktivitas terbaru.
- Rekomendasi AI terbaru.

## 12.2 Petani Binaan

Fitur:

- Daftar petani yang ditugaskan.
- Detail profil.
- Informasi lahan.
- Kontrak aktif.
- Rencana budidaya.
- Progres tanaman.
- Riwayat laporan.
- Riwayat pengadaan.

## 12.3 Monitoring Kebun

Fitur:

- Timeline perkembangan tanaman.
- Foto laporan.
- Tahapan budidaya.
- Kondisi tanaman.
- Informasi cuaca.
- Temuan risiko.
- Catatan monitoring.

## 12.4 Pusat Verifikasi

Fitur:

- Daftar laporan menunggu verifikasi.
- Detail laporan petani.
- Foto kondisi tanaman.
- Informasi tahapan budidaya.
- Hasil analisis awal AI.
- Catatan petugas.
- Verifikasi laporan.
- Penolakan laporan.
- Permintaan revisi.

Verifikasi laporan berbeda dengan persetujuan pengadaan. Laporan yang telah diverifikasi tidak otomatis mengizinkan penggunaan modal.

## 12.5 Persetujuan Pengadaan

Fitur:

- Daftar rekomendasi AI.
- Detail kebutuhan budidaya.
- Informasi laporan yang menjadi dasar rekomendasi.
- Perbandingan kios.
- Daftar barang.
- Jumlah barang.
- Harga satuan.
- Total biaya.
- Saldo tersedia.
- Ringkasan alasan rekomendasi.
- Risiko dan alternatif.
- Persetujuan.
- Penolakan.
- Permintaan revisi.
- Riwayat keputusan.

Petugas harus dapat mengetahui alasan rekomendasi sebelum mengambil keputusan.

## 12.6 Jadwal Inspeksi

Fitur:

- Daftar jadwal inspeksi.
- Pembuatan jadwal.
- Pemilihan petani.
- Tanggal kunjungan.
- Catatan inspeksi.
- Dokumentasi hasil inspeksi.
- Status inspeksi.

## 12.7 AI Insights

Fitur:

- Temuan kondisi cuaca.
- Potensi keterlambatan budidaya.
- Potensi kekurangan persediaan.
- Rekomendasi kebutuhan.
- Peringatan saldo.
- Rekomendasi inspeksi.
- Riwayat temuan AI.

## 12.8 Riwayat Aktivitas

Fitur:

- Riwayat verifikasi.
- Riwayat persetujuan.
- Riwayat penolakan.
- Riwayat revisi.
- Riwayat inspeksi.
- Filter berdasarkan petani dan tanggal.

## 12.9 Profil

Fitur:

- Nama.
- Email.
- Nomor telepon.
- Foto profil.
- Informasi perusahaan.
- Pengaturan password.
- Preferensi notifikasi.

## 12.10 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| OFC-01 | Petugas dapat melihat petani yang ditugaskan. | P0 |
| OFC-02 | Petugas dapat melihat laporan budidaya terkait. | P0 |
| OFC-03 | Petugas dapat memverifikasi laporan. | P0 |
| OFC-04 | Petugas dapat menolak atau meminta revisi laporan. | P0 |
| OFC-05 | Petugas dapat melihat rekomendasi AI. | P0 |
| OFC-06 | Petugas dapat menyetujui pengadaan yang valid. | P0 |
| OFC-07 | Petugas dapat menolak pengadaan. | P0 |
| OFC-08 | Petugas dapat meminta revisi rekomendasi. | P0 |
| OFC-09 | Petugas dapat melihat riwayat keputusan. | P0 |
| OFC-10 | Petugas dapat mengelola jadwal inspeksi. | P1 |
| OFC-11 | Petugas dapat melihat AI Insights. | P1 |
| OFC-12 | Petugas tidak dapat mengakses petani di luar penugasannya. | P0 |

---

# 13. FARMER DASHBOARD REQUIREMENTS

## 13.1 Beranda

Komponen:

- Informasi kontrak aktif.
- Tahapan budidaya saat ini.
- Progres budidaya.
- Jadwal kegiatan berikutnya.
- Saldo modal.
- Voucher aktif.
- Status laporan.
- Notifikasi.
- Informasi petugas pendamping.

## 13.2 Kontrak Saya

Fitur:

- Daftar kontrak.
- Detail kontrak.
- Informasi perusahaan.
- Informasi petugas.
- Periode budidaya.
- Target produksi.
- Alokasi modal.
- Ketentuan kemitraan.
- Persetujuan kontrak.
- Riwayat kontrak.

## 13.3 Jadwal Budidaya

Fitur:

- Timeline tahapan budidaya.
- Aktivitas yang direncanakan.
- Jadwal kegiatan.
- Status kegiatan.
- Pengingat aktivitas.
- Rekomendasi yang telah disetujui.

## 13.4 Laporan Progres

Fitur:

- Pembuatan laporan.
- Pemilihan kontrak.
- Pemilihan tahapan budidaya.
- Pengisian kondisi tanaman.
- Pengisian catatan.
- Upload foto.
- Penyimpanan draft.
- Pengiriman laporan.
- Status verifikasi.
- Perbaikan laporan apabila diminta.

Data laporan:

- Kontrak.
- Tanggal laporan.
- Tahapan budidaya.
- Kondisi tanaman.
- Aktivitas yang telah dilakukan.
- Permasalahan yang ditemukan.
- Foto dokumentasi.
- Catatan tambahan.

## 13.5 Modal Saya

Fitur:

- Total alokasi modal.
- Saldo tersedia.
- Dana direservasi.
- Dana disalurkan.
- Riwayat penggunaan modal.
- Detail pengadaan.

Petani tidak dapat menarik saldo modal dalam bentuk uang tunai.

## 13.6 Voucher

Fitur:

- Daftar voucher aktif.
- Detail voucher.
- QR code atau kode voucher.
- Informasi kios.
- Alamat kios.
- Daftar barang.
- Jumlah barang.
- Masa berlaku.
- Status voucher.
- Konfirmasi penerimaan barang.
- Riwayat voucher.

## 13.7 Riwayat

Fitur:

- Riwayat laporan.
- Riwayat pengadaan.
- Riwayat voucher.
- Riwayat penggunaan modal.
- Riwayat aktivitas budidaya.

## 13.8 Profil

Fitur:

- Nama.
- Email.
- Nomor telepon.
- Foto profil.
- Informasi lahan.
- Informasi kemitraan.
- Pengaturan password.

## 13.9 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FRM-01 | Petani dapat melihat kontraknya. | P0 |
| FRM-02 | Petani dapat menyetujui kontrak. | P0 |
| FRM-03 | Petani dapat melihat jadwal budidaya. | P0 |
| FRM-04 | Petani dapat membuat laporan progres. | P0 |
| FRM-05 | Petani dapat mengunggah foto tanaman. | P0 |
| FRM-06 | Petani dapat melihat status verifikasi. | P0 |
| FRM-07 | Petani dapat memperbaiki laporan yang diminta. | P0 |
| FRM-08 | Petani dapat melihat penggunaan modal. | P0 |
| FRM-09 | Petani dapat melihat voucher aktif. | P0 |
| FRM-10 | Petani dapat mengonfirmasi penerimaan barang. | P0 |
| FRM-11 | Petani dapat melihat riwayat aktivitas. | P1 |
| FRM-12 | Petani dapat melaporkan hasil panen. | P1 |
| FRM-13 | Petani hanya dapat mengakses data miliknya. | P0 |

---

# 14. SUPPLIER DASHBOARD REQUIREMENTS

## 14.1 Ringkasan

Komponen:

- Total produk.
- Total stok.
- Produk dengan stok rendah.
- Pesanan masuk.
- Pesanan menunggu konfirmasi.
- Pesanan siap diambil.
- Voucher tervalidasi.
- Settlement virtual.
- Aktivitas terbaru.

## 14.2 Katalog Produk

Fitur:

- Daftar produk.
- Tambah produk.
- Edit produk.
- Nonaktifkan produk.
- Foto produk.
- Kategori.
- Spesifikasi.
- Satuan.
- Harga.
- Status ketersediaan.

Kategori awal:

- Benih.
- Pupuk.
- Media tanam.
- Sarana budidaya.
- Peralatan pertanian.
- Kebutuhan pertanian lainnya yang diizinkan.

## 14.3 Persediaan

Fitur:

- Daftar persediaan.
- Jumlah stok fisik.
- Jumlah stok direservasi.
- Jumlah stok tersedia.
- Penambahan stok.
- Penyesuaian stok.
- Riwayat perubahan stok.
- Peringatan stok rendah.

## 14.4 Pesanan Masuk

Fitur:

- Daftar pesanan.
- Detail pesanan.
- Informasi perusahaan.
- Informasi petani yang diperlukan untuk penyerahan.
- Daftar barang.
- Jumlah barang.
- Total harga.
- Konfirmasi pesanan.
- Penolakan pesanan.
- Penyiapan barang.
- Status siap diambil.

Kios tidak dapat mengubah harga atau jumlah pada purchase order yang telah disetujui secara sepihak.

## 14.5 Validasi Voucher

Fitur:

- Scan QR code.
- Input kode voucher manual.
- Pemeriksaan status voucher.
- Pemeriksaan identitas pengambilan.
- Pemeriksaan barang.
- Validasi penyerahan.
- Informasi voucher kedaluwarsa.
- Informasi voucher tidak valid.

## 14.6 Settlement

Fitur:

- Total settlement virtual.
- Settlement menunggu penyelesaian.
- Settlement selesai.
- Detail transaksi.
- Riwayat settlement.
- Filter berdasarkan periode.

Settlement pada MVP merupakan pencatatan virtual dan tidak melakukan transfer dana ke rekening kios.

## 14.7 Riwayat

Fitur:

- Riwayat pesanan.
- Riwayat penyerahan barang.
- Riwayat validasi voucher.
- Riwayat settlement.
- Riwayat perubahan stok.

## 14.8 Pengaturan

Fitur:

- Profil kios.
- Nama usaha.
- Alamat.
- Koordinat lokasi.
- Nomor telepon.
- Jam operasional.
- Pengaturan password.
- Preferensi notifikasi.

## 14.9 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| SUP-01 | Kios dapat mengelola profil. | P0 |
| SUP-02 | Kios dapat mengelola katalog produk. | P0 |
| SUP-03 | Kios dapat mengelola harga dan stok. | P0 |
| SUP-04 | Kios dapat menerima pesanan. | P0 |
| SUP-05 | Kios dapat mengonfirmasi atau menolak pesanan. | P0 |
| SUP-06 | Kios dapat menandai pesanan siap diambil. | P0 |
| SUP-07 | Kios dapat memvalidasi voucher. | P0 |
| SUP-08 | Kios dapat mencatat penyerahan barang. | P0 |
| SUP-09 | Kios dapat melihat settlement virtual. | P0 |
| SUP-10 | Kios dapat melihat riwayat transaksi. | P1 |
| SUP-11 | Kios dapat melihat peringatan stok rendah. | P1 |
| SUP-12 | Kios tidak dapat memvalidasi voucher milik kios lain. | P0 |

---

# 15. AGENTIC AI REQUIREMENTS

## 15.1 AI Overview

AgriNara menggunakan Single Agent with Multiple Tools.

AI Agent berfungsi sebagai komponen kecerdasan operasional yang terintegrasi dalam workflow aplikasi. AI menerima konteks, menyusun rencana, memilih tools, mengevaluasi hasil, dan menentukan tindakan berikutnya berdasarkan kondisi yang ditemukan.

AI Agent tidak menggunakan panel chat sebagai antarmuka utama.

## 15.2 AI Objectives

1. Menganalisis perkembangan budidaya.
2. Mengidentifikasi kebutuhan berdasarkan rencana budidaya.
3. Mempertimbangkan kondisi cuaca.
4. Memeriksa ketersediaan modal.
5. Memeriksa harga dan stok kios.
6. Membandingkan alternatif pengadaan.
7. Menyusun rekomendasi.
8. Meminta persetujuan manusia.
9. Melanjutkan eksekusi yang telah disetujui.
10. Mencatat aktivitas dan hasil eksekusi.

## 15.3 AI Architecture

Komponen AI:

- Google Gemini sebagai model AI.
- Vercel AI SDK sebagai AI integration layer.
- Custom Agent Orchestrator.
- Tool Registry.
- Context Builder.
- Business Rules Engine.
- Human Approval Gateway.
- Agent State Management.
- Execution Service.
- Agent Observability.
- Audit Logger.

## 15.4 Agent Trigger

| Trigger | Deskripsi | Priority |
|---|---|---|
| Farm Report Submitted | Petani mengirim laporan budidaya. | P0 |
| Farm Report Verified | Petugas memverifikasi laporan. | P0 |
| Manual Agent Run | Pengguna berwenang menjalankan analisis. | P0 |
| Approval Decision | Petugas memberikan keputusan. | P0 |
| Procurement Revision | Petugas meminta revisi. | P0 |
| Inventory Exception | Stok berubah atau pesanan ditolak. | P1 |
| Scheduled Monitoring | Sistem melakukan pemeriksaan berkala. | P1 |
| Weather Risk Detection | Sistem menemukan perubahan risiko cuaca. | P1 |

Trigger laporan baru dapat menghasilkan analisis awal. Pengadaan tidak dapat dieksekusi berdasarkan laporan yang belum diverifikasi.

## 15.5 Agent Workflow

Tahap 1 — Trigger Detection

Sistem menerima event yang memerlukan analisis AI.

Tahap 2 — Context Gathering

AI mengambil informasi kontrak, laporan, rencana budidaya, cuaca, saldo, dan kebijakan perusahaan.

Tahap 3 — Reasoning and Task Decomposition

AI mengidentifikasi tujuan, memecah kebutuhan menjadi beberapa tugas, dan menentukan tools yang relevan.

Tahap 4 — Tool Calling

AI menggunakan tools untuk memperoleh data aktual dari database dan external API.

Tahap 5 — Alternative Evaluation

AI mengevaluasi alternatif berdasarkan kebutuhan, harga, stok, jarak, kebijakan perusahaan, dan anggaran.

Tahap 6 — Procurement Draft

AI menyusun draft pengadaan dengan daftar barang, jumlah, estimasi biaya, supplier, alasan rekomendasi, dan risiko.

Tahap 7 — Human Approval

AI menghentikan eksekusi dan menunggu keputusan petugas.

Tahap 8 — Action Execution

Setelah persetujuan sah, orchestrator menjalankan tindakan yang diizinkan melalui backend services.

Tahap 9 — Result Validation

Sistem memeriksa hasil eksekusi dan memastikan perubahan data berhasil.

Tahap 10 — Notification and Audit

Sistem mengirimkan pemberitahuan dan menyimpan seluruh aktivitas yang relevan.

## 15.6 AI Tools

| Tool Name | Fungsi | Approval Required |
|---|---|---|
| get_contract_details | Mengambil informasi kontrak. | Tidak |
| get_farm_progress | Mengambil laporan perkembangan budidaya. | Tidak |
| get_crop_plan | Mengambil rencana budidaya tervalidasi. | Tidak |
| get_weather_forecast | Mengambil prakiraan cuaca. | Tidak |
| get_escrow_balance | Memeriksa saldo modal. | Tidak |
| get_procurement_policy | Mengambil kebijakan pengadaan. | Tidak |
| search_suppliers | Mencari kios mitra yang memenuhi syarat. | Tidak |
| check_inventory | Memeriksa stok dan harga. | Tidak |
| compare_supplier_offers | Membandingkan alternatif kios. | Tidak |
| adjust_crop_input_plan | Menyesuaikan rencana dalam batas aturan. | Tidak, sebatas draft |
| create_procurement_draft | Membuat draft pengadaan. | Tidak |
| request_human_approval | Membuat permintaan persetujuan. | Tidak |
| reserve_escrow_balance | Mereservasi modal virtual. | Ya |
| create_purchase_order | Membuat purchase order. | Ya |
| generate_voucher | Menerbitkan voucher. | Ya, serta konfirmasi kios |
| send_notification | Mengirim pemberitahuan yang diizinkan. | Sesuai jenis tindakan |

Tools harus memiliki input schema, output schema, authorization policy, error handling, dan logging.

AI tidak diberikan akses untuk menjalankan query SQL arbitrer atau mengubah saldo secara langsung.

## 15.7 Tool Input and Output Contract

Setiap tool menerima parameter terstruktur yang divalidasi menggunakan Zod.

Identitas perusahaan, kontrak, pengguna, dan kewenangan ditentukan oleh backend dari konteks agent run. AI tidak dapat menetapkan sendiri tenant atau identitas pengguna yang berwenang.

Output tool minimal memuat:

- Success status.
- Result data.
- Error code apabila gagal.
- Error message apabila gagal.
- Timestamp.
- Correlation ID.

Tool yang melakukan perubahan data wajib mendukung idempotency.

## 15.8 Procurement Recommendation Output

Rekomendasi AI minimal berisi:

- Agent run ID.
- Contract ID.
- Farmer ID.
- Report ID.
- Crop stage.
- Weather summary.
- Identified needs.
- Recommended items.
- Quantity.
- Unit price.
- Selected supplier.
- Alternative suppliers.
- Total estimated cost.
- Available budget.
- Recommendation rationale.
- Risk factors.
- Data freshness.
- Approval requirement.
- Recommendation version.

## 15.9 Supplier Selection Policy

AI hanya dapat memilih kios yang:

1. Memiliki kemitraan aktif dengan perusahaan.
2. Menyediakan barang sesuai spesifikasi.
3. Memiliki stok yang mencukupi.
4. Memiliki harga yang valid.
5. Memenuhi kebijakan jarak perusahaan.
6. Tidak menyebabkan total pengadaan melebihi saldo tersedia.

Contoh bobot evaluasi awal:

| Kriteria | Bobot |
|---|---|
| Harga | 40% |
| Jarak geografis | 25% |
| Ketersediaan dan kecukupan stok | 25% |
| Riwayat pemenuhan pesanan | 10% |

Kecocokan spesifikasi, kecukupan stok, kemitraan aktif, dan batas anggaran merupakan persyaratan wajib sebelum pemberian skor.

Bobot tersebut merupakan konfigurasi awal yang dapat disesuaikan. Apabila data riwayat pemenuhan belum tersedia, sistem menggunakan kebijakan penilaian netral atau menormalisasi bobot yang tersedia.

## 15.10 Adaptive Planning

AI harus mampu menyesuaikan rencana berdasarkan perubahan kondisi.

Contoh:

- Prakiraan hujan menyebabkan jadwal kegiatan perlu ditinjau.
- Kios pilihan awal tidak memiliki stok mencukupi.
- Harga barang berubah.
- Saldo modal tidak mencukupi.
- Petugas meminta revisi.
- Pesanan ditolak oleh kios.

AI mencari alternatif yang memenuhi aturan bisnis. Apabila tidak terdapat alternatif yang valid, AI menghentikan proses dan menginformasikan kondisi kepada petugas.

Perubahan material terhadap barang, jumlah, harga, atau kios setelah persetujuan wajib memperoleh persetujuan baru.

## 15.11 AI Guardrails

AI Agent tidak diperbolehkan:

- Mengubah saldo tanpa persetujuan sah.
- Membuat pesanan tanpa persetujuan sah.
- Menyetujui rekomendasinya sendiri.
- Mengakses data perusahaan lain.
- Mengakses petani di luar konteks yang diizinkan.
- Membuat voucher tanpa pesanan valid.
- Mengarang harga, stok, atau saldo.
- Menentukan dosis pertanian tanpa dasar aturan tervalidasi.
- Mengubah ketentuan kontrak.
- Menjalankan instruksi berbahaya dari laporan pengguna atau external data.
- Mengakses API key atau kredensial.
- Melakukan transfer dana sungguhan.

## 15.12 Agent State Management

| Status | Deskripsi |
|---|---|
| QUEUED | Agent run menunggu eksekusi. |
| ANALYZING | AI sedang mengumpulkan dan menganalisis data. |
| PLANNING | AI sedang menyusun rencana. |
| WAITING_VERIFICATION | Menunggu verifikasi laporan. |
| WAITING_APPROVAL | Menunggu keputusan petugas. |
| REVISION_REQUIRED | Rekomendasi membutuhkan revisi. |
| APPROVED | Persetujuan telah diperoleh. |
| EXECUTING | Sistem menjalankan tindakan. |
| WAITING_SUPPLIER | Menunggu konfirmasi kios. |
| COMPLETED | Workflow agent berhasil diselesaikan. |
| REJECTED | Rekomendasi ditolak. |
| FAILED | Terjadi kegagalan. |
| CANCELLED | Workflow dibatalkan. |

Agent state disimpan dalam PostgreSQL agar workflow dapat dilanjutkan setelah persetujuan manusia tanpa mempertahankan proses server yang terus berjalan.

## 15.13 Agent Observability

Informasi yang dicatat:

- Agent run ID.
- Trigger.
- Model yang digunakan.
- Waktu mulai.
- Waktu selesai.
- Status.
- Tool yang dipanggil.
- Input tool yang telah disanitasi.
- Output tool yang telah disanitasi.
- Ringkasan alasan rekomendasi.
- Error.
- Jumlah retry.
- Penggunaan token apabila tersedia.
- Approval ID.
- Execution result.

Sistem menampilkan ringkasan alasan keputusan dan bukti penggunaan tools, bukan private chain-of-thought model.

## 15.14 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| AI-01 | AI dapat dipicu oleh laporan budidaya. | P0 |
| AI-02 | AI dapat mengambil konteks kontrak. | P0 |
| AI-03 | AI dapat mengakses data cuaca aktual. | P0 |
| AI-04 | AI dapat memeriksa saldo escrow. | P0 |
| AI-05 | AI dapat memeriksa stok dan harga. | P0 |
| AI-06 | AI dapat memilih tools berdasarkan kebutuhan. | P0 |
| AI-07 | AI dapat membandingkan alternatif kios. | P0 |
| AI-08 | AI dapat menghasilkan draft terstruktur. | P0 |
| AI-09 | AI dapat menyesuaikan rencana ketika kondisi berubah. | P0 |
| AI-10 | AI dapat meminta persetujuan manusia. | P0 |
| AI-11 | AI berhenti sebelum tindakan kritis. | P0 |
| AI-12 | Workflow dapat dilanjutkan setelah persetujuan. | P0 |
| AI-13 | Sistem mencatat tool calling. | P0 |
| AI-14 | Sistem menangani kegagalan tool. | P0 |
| AI-15 | AI dapat melakukan monitoring terjadwal. | P1 |
| AI-16 | Sistem menampilkan ringkasan alasan rekomendasi. | P0 |
| AI-17 | Sistem mencegah tindakan lintas tenant. | P0 |

---

# 16. HUMAN-IN-THE-LOOP REQUIREMENTS

## 16.1 Overview

Human-in-the-Loop merupakan mekanisme kontrol yang memastikan tindakan kritis memperoleh persetujuan manusia sebelum dieksekusi.

Field Officer menjadi pihak yang berwenang menyetujui pengadaan berdasarkan petani yang ditugaskan dan batas kewenangan perusahaan.

## 16.2 Approval Information

Petugas harus dapat melihat:

- Identitas petani.
- Informasi kontrak.
- Tahapan budidaya.
- Laporan yang telah diverifikasi.
- Kondisi cuaca.
- Daftar kebutuhan.
- Jumlah barang.
- Harga.
- Kios yang direkomendasikan.
- Alternatif kios.
- Total biaya.
- Saldo tersedia.
- Risiko.
- Alasan rekomendasi.

## 16.3 Approval Actions

Approve:

Petugas menyetujui rekomendasi dan memberikan izin kepada sistem untuk menjalankan tindakan sesuai draft yang disetujui.

Reject:

Petugas menolak rekomendasi. Sistem menghentikan workflow dan mencatat alasan penolakan.

Request Revision:

Petugas meminta AI memperbaiki rekomendasi berdasarkan catatan yang diberikan.

## 16.4 Approval Rules

1. Petugas harus memiliki akun aktif.
2. Petugas harus ditugaskan kepada petani terkait.
3. Laporan yang menjadi dasar pengadaan harus telah diverifikasi.
4. Total pengadaan tidak boleh melebihi batas kewenangan.
5. Draft harus memiliki versi yang valid.
6. Persetujuan terikat pada versi dan isi draft.
7. Persetujuan tidak dapat digunakan berulang untuk membuat pesanan ganda.
8. Perubahan material membatalkan persetujuan sebelumnya.
9. Backend memeriksa ulang saldo, harga, stok, dan status kontrak.
10. Persetujuan kedaluwarsa apabila melewati masa berlaku yang ditentukan.
11. Keputusan petugas wajib dicatat dalam audit trail.

## 16.5 Approval Status

- PENDING.
- APPROVED.
- REJECTED.
- REVISION_REQUESTED.
- EXPIRED.
- INVALIDATED.
- EXECUTED.

---

# 17. ESCROW GUARD REQUIREMENTS

## 17.1 Overview

Escrow Guard merupakan mekanisme pencatatan dan pengendalian modal budidaya berdasarkan kontrak.

Pada MVP, escrow diimplementasikan sebagai simulated escrow ledger. Sistem tidak menyimpan dana riil, tidak menerima setoran uang sungguhan, dan tidak melakukan transfer dana.

## 17.2 Escrow Account

Setiap kontrak aktif memiliki satu escrow account.

Komponen saldo:

- Total Allocated.
- Available Balance.
- Reserved Balance.
- Disbursed Balance.
- Returned Balance.

Persamaan saldo:

Total Allocated = Available Balance + Reserved Balance + Disbursed Balance + Returned Balance.

## 17.3 Escrow Transaction Types

| Type | Deskripsi |
|---|---|
| ALLOCATION | Alokasi modal awal atau tambahan. |
| RESERVATION | Pemindahan saldo tersedia menjadi saldo direservasi. |
| RELEASE | Pengembalian saldo reservasi menjadi saldo tersedia. |
| DISBURSEMENT | Penyelesaian penggunaan modal setelah penerimaan barang. |
| RETURN | Penutupan atau pengembalian sisa modal yang tidak digunakan. |

## 17.4 Escrow Flow

Contoh modal kontrak sebesar Rp10.000.000.

Kondisi awal:

- Total allocated: Rp10.000.000.
- Available: Rp10.000.000.
- Reserved: Rp0.
- Disbursed: Rp0.
- Returned: Rp0.

Setelah pengadaan Rp1.000.000 disetujui dan dieksekusi:

- Total allocated: Rp10.000.000.
- Available: Rp9.000.000.
- Reserved: Rp1.000.000.
- Disbursed: Rp0.
- Returned: Rp0.

Setelah barang diterima dan transaksi diselesaikan:

- Total allocated: Rp10.000.000.
- Available: Rp9.000.000.
- Reserved: Rp0.
- Disbursed: Rp1.000.000.
- Returned: Rp0.

Apabila pesanan dibatalkan sebelum penyerahan barang, dana yang direservasi dikembalikan ke available balance.

## 17.5 Escrow Business Rules

1. Saldo tidak boleh bernilai negatif.
2. Nominal transaksi menggunakan integer Rupiah.
3. Setiap transaksi memiliki unique reference.
4. Setiap transaksi kritis menggunakan database transaction.
5. Reservasi membutuhkan persetujuan sah.
6. Disbursement membutuhkan penyerahan dan penerimaan barang yang valid.
7. Pengadaan yang dibatalkan harus melepaskan reservasi.
8. Saldo tidak boleh dikurangi dua kali untuk pengadaan yang sama.
9. Ledger tidak dapat dihapus atau diubah secara langsung.
10. Koreksi dilakukan melalui transaksi kompensasi yang sah.
11. Setiap perubahan saldo dicatat dalam audit trail.
12. AI tidak dapat melakukan perubahan saldo tanpa backend validation.

## 17.6 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| ESC-01 | Sistem membuat escrow account untuk kontrak aktif. | P0 |
| ESC-02 | Admin dapat mengalokasikan modal virtual. | P0 |
| ESC-03 | Sistem dapat mereservasi saldo. | P0 |
| ESC-04 | Sistem dapat melepaskan reservasi. | P0 |
| ESC-05 | Sistem dapat mencatat disbursement. | P0 |
| ESC-06 | Sistem mencegah saldo negatif. | P0 |
| ESC-07 | Sistem mencegah transaksi ganda. | P0 |
| ESC-08 | Sistem menyimpan riwayat transaksi. | P0 |
| ESC-09 | Sistem menjaga keseimbangan ledger. | P0 |
| ESC-10 | Sistem dapat menutup sisa modal kontrak. | P1 |

---

# 18. PROCUREMENT AND INVENTORY REQUIREMENTS

## 18.1 Procurement Request

Procurement request merupakan draft kebutuhan pengadaan yang dihasilkan AI Agent atau disusun ulang berdasarkan revisi petugas.

Data procurement request:

- Contract ID.
- Farmer ID.
- Agent run ID.
- Report ID.
- Supplier ID.
- Request number.
- Item list.
- Quantity.
- Unit price.
- Total amount.
- Rationale.
- Version.
- Status.

## 18.2 Procurement Request Status

- DRAFT.
- WAITING_VERIFICATION.
- PENDING_APPROVAL.
- REVISION_REQUIRED.
- APPROVED.
- REJECTED.
- EXECUTED.
- EXPIRED.
- CANCELLED.

## 18.3 Purchase Order

Purchase order dibuat setelah persetujuan valid dan pemeriksaan ulang data berhasil.

Data purchase order:

- Order number.
- Procurement request ID.
- Company ID.
- Contract ID.
- Farmer ID.
- Supplier ID.
- Approval ID.
- Total amount.
- Order status.
- Created date.
- Expiration date.

## 18.4 Order Status

- PENDING_SUPPLIER_CONFIRMATION.
- CONFIRMED.
- PREPARING.
- READY_FOR_PICKUP.
- HANDED_OVER.
- COMPLETED.
- REJECTED.
- CANCELLED.
- EXPIRED.
- DISPUTED.

## 18.5 Inventory Management

Inventory memiliki tiga nilai utama:

- On-hand stock.
- Reserved stock.
- Available stock.

Available Stock = On-hand Stock − Reserved Stock.

Ketika pesanan dibuat, stok yang dibutuhkan direservasi.

Ketika barang diserahkan, stok fisik dan reservasi diperbarui secara atomik.

Ketika pesanan dibatalkan sebelum penyerahan, reservasi stok dilepaskan.

## 18.6 Procurement Rules

1. Satu purchase order berasal dari satu procurement request yang disetujui.
2. Satu purchase order ditujukan kepada satu kios.
3. Harga disimpan sebagai snapshot pada order item.
4. Harga tidak dapat diubah setelah persetujuan tanpa proses revisi.
5. Stok harus mencukupi sebelum reservasi.
6. Saldo escrow harus mencukupi.
7. Reservasi saldo dan stok dilakukan dalam transaksi database yang konsisten.
8. Kios dapat menolak pesanan dengan alasan yang jelas.
9. Penolakan kios memicu pelepasan reservasi.
10. AI dapat menyusun alternatif setelah penolakan.
11. Alternatif kios atau perubahan biaya membutuhkan persetujuan baru.
12. Pembatalan setelah penyerahan barang harus melalui proses penyelesaian sengketa, bukan pelepasan saldo otomatis.

---

# 19. DIGITAL VOUCHER REQUIREMENTS

## 19.1 Overview

Digital voucher merupakan bukti otorisasi pengambilan barang oleh petani pada kios yang telah ditentukan.

Voucher bukan alat pembayaran umum dan tidak dapat ditukarkan menjadi uang tunai.

## 19.2 Voucher Data

- Voucher ID.
- Voucher code.
- Purchase order ID.
- Farmer ID.
- Supplier ID.
- Issued date.
- Expiration date.
- Redemption status.
- Redemption timestamp.
- Handover confirmation.
- Receipt confirmation.

## 19.3 Voucher Status

- ACTIVE.
- HANDED_OVER.
- REDEEMED.
- EXPIRED.
- CANCELLED.
- DISPUTED.

## 19.4 Voucher Rules

1. Voucher hanya diterbitkan untuk pesanan yang telah dikonfirmasi kios.
2. Satu purchase order memiliki satu voucher aktif.
3. Voucher hanya berlaku pada kios yang ditentukan.
4. Voucher hanya dapat digunakan oleh petani yang berhak.
5. Voucher memiliki masa berlaku.
6. Kode voucher harus unik dan sulit ditebak.
7. Voucher tidak dapat digunakan lebih dari satu kali.
8. Voucher yang dibatalkan tidak dapat digunakan.
9. Penyerahan barang dicatat oleh kios.
10. Penerimaan barang dikonfirmasi oleh petani.
11. Settlement virtual diselesaikan setelah konfirmasi yang valid.
12. Voucher yang telah berstatus HANDED_OVER tidak boleh dibatalkan otomatis karena kedaluwarsa.

## 19.5 Voucher Validation

Backend memeriksa:

- Voucher code.
- Voucher status.
- Expiration date.
- Supplier identity.
- Farmer identity.
- Purchase order status.
- Item quantity.
- Previous redemption record.

Validasi dan perubahan status wajib dilakukan secara atomik untuk mencegah double redemption.

---

# 20. VIRTUAL SETTLEMENT REQUIREMENTS

## 20.1 Overview

Virtual settlement merupakan pencatatan kewajiban pembayaran yang disimulasikan setelah kios menyerahkan barang dan petani mengonfirmasi penerimaan.

## 20.2 Settlement Flow

1. Kios memvalidasi voucher.
2. Kios menyerahkan barang.
3. Sistem mencatat penyerahan.
4. Petani mengonfirmasi penerimaan.
5. Sistem memvalidasi status pesanan.
6. Sistem memindahkan saldo reserved menjadi disbursed.
7. Sistem membuat settlement record.
8. Sistem memperbarui status pesanan.
9. Sistem mencatat audit trail.

## 20.3 Settlement Status

- PENDING.
- COMPLETED.
- DISPUTED.
- CANCELLED.

## 20.4 Settlement Rules

- Satu purchase order hanya dapat menghasilkan satu settlement final.
- Nominal settlement harus sesuai dengan total purchase order yang sah.
- Settlement tidak boleh dibuat tanpa bukti penyerahan dan penerimaan.
- Settlement harus tercatat dalam escrow ledger.
- Settlement tidak melakukan transfer dana sungguhan.

---

# 21. NOTIFICATION SYSTEM

## 21.1 Notification Types

| Event | Recipient |
|---|---|
| Tautan aktivasi akun | Field Officer atau Farmer |
| Undangan kemitraan kios | Supplier yang sudah terdaftar |
| Kontrak baru | Farmer |
| Kontrak disetujui | Company Admin |
| Kontrak aktif | Farmer dan Field Officer |
| Laporan baru | Field Officer |
| Laporan diverifikasi | Farmer |
| Laporan perlu revisi | Farmer |
| Rekomendasi AI tersedia | Field Officer |
| Pengadaan disetujui | Company Admin dan Farmer |
| Pengadaan ditolak | Company Admin dan pihak terkait |
| Pesanan baru | Supplier |
| Pesanan dikonfirmasi | Farmer dan Field Officer |
| Voucher tersedia | Farmer |
| Voucher mendekati kedaluwarsa | Farmer |
| Barang diserahkan | Farmer |
| Settlement selesai | Supplier dan Company Admin |
| Agent execution failed | Company Admin atau Field Officer |
| Risiko budidaya | Field Officer |

## 21.2 Notification Features

- Notification center.
- Unread indicator.
- Mark as read.
- Mark all as read.
- Deep link menuju halaman terkait.
- Timestamp.
- Notification preference.
- Notification history.

## 21.3 Notification Delivery

MVP menggunakan in-app notification sebagai mekanisme utama.

Webhook dapat digunakan untuk integrasi event tertentu apabila diperlukan. Email digunakan terutama untuk autentikasi dan undangan.

Notifikasi tidak boleh memuat kredensial, token voucher mentah, atau informasi sensitif yang tidak diperlukan.

---

# 22. SYSTEM ARCHITECTURE

## 22.1 Architecture Overview

AgriNara menggunakan arsitektur Modular Monolith dengan Next.js Full Stack.

Frontend dan backend berada dalam satu repository dan satu aplikasi utama, tetapi dipisahkan berdasarkan tanggung jawab masing-masing.

## 22.2 Presentation Layer

Bertanggung jawab terhadap:

- Public website.
- Dashboard empat role.
- User interaction.
- Form management.
- Data visualization.
- Responsive interface.
- Client-side state.

Teknologi:

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.

## 22.3 API Layer

Bertanggung jawab terhadap:

- REST Route Handlers.
- Authentication.
- Authorization.
- Request validation.
- Response formatting.
- Rate limiting.
- Error handling.

## 22.4 Business Logic Layer

Domain services:

- Authentication Service.
- Company Service.
- Membership Service.
- Farmer Service.
- Field Officer Service.
- Supplier Service.
- Farm Service.
- Contract Service.
- Crop Planning Service.
- Farm Monitoring Service.
- Approval Service.
- Escrow Service.
- Procurement Service.
- Inventory Service.
- Voucher Service.
- Settlement Service.
- Notification Service.
- Audit Service.

## 22.5 AI Layer

Bertanggung jawab terhadap:

- Agent orchestration.
- Context gathering.
- Prompt management.
- Tool registry.
- Structured output.
- Adaptive planning.
- Human approval integration.
- Agent state.
- Execution monitoring.

AI Layer menggunakan Business Logic Layer untuk melakukan tindakan yang telah diizinkan.

## 22.6 Data Access Layer

Bertanggung jawab terhadap:

- Database queries.
- Repository operations.
- Database transactions.
- Data integrity.
- Migration.
- Connection pooling.

Teknologi:

- Drizzle ORM.
- Postgres.js.
- PostgreSQL.

## 22.7 External Integration Layer

Integrasi:

- Supabase Auth.
- Supabase Storage.
- Google Gemini API.
- Open-Meteo API.
- OpenStreetMap.
- Notification webhook apabila diperlukan.

## 22.8 Deployment Architecture

- Source code disimpan pada GitHub.
- Next.js dideploy melalui Vercel.
- PostgreSQL menggunakan Supabase.
- Authentication menggunakan Supabase Auth.
- File storage menggunakan Supabase Storage.
- AI model menggunakan Google Gemini API.
- Agent state disimpan pada PostgreSQL.
- Scheduled monitoring menggunakan Vercel Cron Jobs apabila memenuhi kebutuhan dan batas layanan.

GitHub Actions dan custom CI/CD pipeline tidak digunakan.

---

# 23. TECHNOLOGY STACK

## 23.1 Frontend

| Technology | Purpose |
|---|---|
| Next.js App Router | Full Stack Framework |
| React | UI Library |
| TypeScript | Programming Language |
| Tailwind CSS | Styling |
| shadcn/ui | UI Components |
| Lucide React | Icons |
| Recharts | Data Visualization |
| React Hook Form | Form Management |
| TanStack Query | Client Data Fetching and Cache |

## 23.2 Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Next.js Route Handlers | REST API |
| TypeScript | Backend Programming Language |
| Drizzle ORM | Object Relational Mapping |
| Drizzle Kit | Database Migration |
| Postgres.js | PostgreSQL Driver |
| Zod | Schema and Request Validation |

## 23.3 Database and Authentication

| Technology | Purpose |
|---|---|
| Supabase PostgreSQL | Relational Database |
| Supabase Auth | Authentication |
| Supabase Storage | File Storage |
| Custom RBAC | Authorization |
| Tenant Isolation | Data Access Control |

## 23.4 Agentic AI

| Technology | Purpose |
|---|---|
| Google Gemini | AI Model |
| Vercel AI SDK | AI Integration and Tool Calling |
| Custom Agent Orchestrator | Agent Workflow |
| Zod | Structured Tool Schema |
| PostgreSQL | Persistent Agent State |
| Custom Approval Workflow | Human-in-the-Loop |

## 23.5 External Services

| Technology | Purpose |
|---|---|
| Open-Meteo API | Weather Forecast |
| Leaflet.js | Interactive Map |
| OpenStreetMap | Map Data |
| In-App Notification | User Notification |
| Webhook | Event Integration |
| Vercel Cron Jobs | Scheduled Monitoring, tentative |

## 23.6 Development and Infrastructure

| Technology | Purpose |
|---|---|
| Git | Version Control |
| GitHub | Source Code Repository |
| Vitest | Unit and Integration Testing |
| Playwright | End-to-End Testing |
| ESLint | Code Quality |
| Prettier | Code Formatting |
| Vercel | Deployment |

## 23.7 Excluded Technologies

- Go.
- Gin.
- GORM.
- Goose.
- Prisma ORM.
- Prisma Migrate.
- GitHub Actions.
- Docker.
- Kubernetes.
- Redis.
- Vector Database.
- Microservices.
- Multi-Agent Framework.
- Real Payment Gateway.

---

# 24. DATABASE DESIGN

## 24.1 Database Overview

AgriNara menggunakan PostgreSQL dengan Drizzle ORM.

Database menggunakan relational model dengan UUID sebagai primary key, foreign key untuk relasi, timestamp untuk pencatatan aktivitas, serta database constraints untuk menjaga integritas data.

Rancangan awal terdiri dari 34 tabel aplikasi. Tabel internal Supabase Auth dan Supabase Storage tidak termasuk dalam jumlah tersebut.

## 24.2 Database Entity List

| No. | Table | Description |
|---|---|---|
| 1 | users | Profil pengguna |
| 2 | companies | Data perusahaan |
| 3 | company_members | Keanggotaan admin dan petugas |
| 4 | invitations | Tautan aktivasi akun dan konfirmasi hubungan workspace |
| 5 | farmers | Profil petani |
| 6 | company_farmers | Kemitraan perusahaan dan petani |
| 7 | farms | Data lahan |
| 8 | field_assignments | Penugasan petugas |
| 9 | suppliers | Profil kios |
| 10 | company_suppliers | Kemitraan perusahaan dan kios |
| 11 | products | Katalog produk |
| 12 | inventories | Persediaan produk |
| 13 | inventory_movements | Riwayat perubahan stok |
| 14 | contracts | Kontrak tani |
| 15 | contract_amendments | Perubahan kontrak |
| 16 | crop_plans | Rencana budidaya |
| 17 | crop_milestones | Tahapan budidaya |
| 18 | farm_reports | Laporan budidaya |
| 19 | farm_report_attachments | Dokumentasi laporan |
| 20 | farm_report_reviews | Hasil verifikasi |
| 21 | inspections | Jadwal dan hasil inspeksi |
| 22 | escrow_accounts | Saldo virtual per kontrak |
| 23 | escrow_transactions | Ledger transaksi |
| 24 | procurement_requests | Draft pengadaan |
| 25 | procurement_request_items | Detail barang pengadaan |
| 26 | approvals | Persetujuan manusia |
| 27 | orders | Purchase order |
| 28 | order_items | Detail barang pesanan |
| 29 | vouchers | Voucher digital |
| 30 | settlements | Settlement virtual |
| 31 | agent_runs | Workflow AI Agent |
| 32 | agent_tool_calls | Aktivitas tool calling |
| 33 | notifications | Notifikasi pengguna |
| 34 | audit_logs | Audit trail |

## 24.3 Database Schema

### 24.3.1 users

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK, references auth.users.id |
| full_name | VARCHAR | NOT NULL |
| email | VARCHAR | UNIQUE, NOT NULL |
| phone | VARCHAR | NULLABLE |
| avatar_url | TEXT | NULLABLE |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

Password dan kredensial autentikasi dikelola oleh Supabase Auth, bukan disimpan dalam tabel aplikasi.

### 24.3.2 companies

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR | NOT NULL |
| slug | VARCHAR | UNIQUE |
| industry | VARCHAR | NOT NULL |
| email | VARCHAR | NOT NULL |
| phone | VARCHAR | NULLABLE |
| address | TEXT | NOT NULL |
| latitude | DECIMAL | NULLABLE |
| longitude | DECIMAL | NULLABLE |
| logo_url | TEXT | NULLABLE |
| procurement_policy | JSONB | NOT NULL |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.3 company_members

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| user_id | UUID | FK |
| role | ENUM | COMPANY_ADMIN, FIELD_OFFICER |
| approval_limit | BIGINT | NULLABLE |
| status | ENUM | NOT NULL |
| joined_at | TIMESTAMPTZ | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Unique constraint: company_id dan user_id.

### 24.3.4 invitations

Simpan status tautan secara terpisah dari status akun dan status kemitraan.
Tautan merujuk pada email, role, dan perusahaan yang ditentukan saat admin
menyiapkan akses. Saat tautan diterima, catat waktu penggunaan dan selesaikan
aktivasi akses workspace tanpa membuat pengguna ganda.

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| invited_by | UUID | FK users |
| email | VARCHAR | NOT NULL |
| target_role | ENUM | NOT NULL |
| token_hash | TEXT | UNIQUE |
| status | ENUM | NOT NULL |
| expires_at | TIMESTAMPTZ | NOT NULL |
| accepted_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.5 farmers

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK, UNIQUE |
| farmer_code | VARCHAR | UNIQUE |
| address | TEXT | NOT NULL |
| experience_years | INTEGER | NULLABLE |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.6 company_farmers

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| farmer_id | UUID | FK |
| partnership_status | ENUM | NOT NULL |
| joined_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

Unique constraint: company_id dan farmer_id.

### 24.3.7 farms

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| farmer_id | UUID | FK |
| name | VARCHAR | NOT NULL |
| address | TEXT | NOT NULL |
| latitude | DECIMAL | NOT NULL |
| longitude | DECIMAL | NOT NULL |
| area_hectare | DECIMAL | NOT NULL |
| land_type | VARCHAR | NULLABLE |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.8 field_assignments

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| farmer_id | UUID | FK |
| officer_member_id | UUID | FK company_members |
| assigned_by | UUID | FK users |
| assigned_at | TIMESTAMPTZ | NOT NULL |
| ended_at | TIMESTAMPTZ | NULLABLE |
| status | ENUM | NOT NULL |

Partial unique constraint untuk memastikan satu petugas utama aktif per pasangan perusahaan dan petani.

### 24.3.9 suppliers

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK, UNIQUE |
| name | VARCHAR | NOT NULL |
| supplier_code | VARCHAR | UNIQUE |
| address | TEXT | NOT NULL |
| latitude | DECIMAL | NOT NULL |
| longitude | DECIMAL | NOT NULL |
| phone | VARCHAR | NOT NULL |
| operating_hours | JSONB | NULLABLE |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.10 company_suppliers

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| supplier_id | UUID | FK |
| partnership_status | ENUM | NOT NULL |
| approved_by | UUID | FK users, NULLABLE |
| approved_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

Unique constraint: company_id dan supplier_id.

### 24.3.11 products

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| supplier_id | UUID | FK |
| sku | VARCHAR | NOT NULL |
| name | VARCHAR | NOT NULL |
| category | ENUM | NOT NULL |
| description | TEXT | NULLABLE |
| specification | JSONB | NOT NULL |
| unit | VARCHAR | NOT NULL |
| price | BIGINT | NOT NULL |
| image_url | TEXT | NULLABLE |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

Unique constraint: supplier_id dan sku.

### 24.3.12 inventories

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| product_id | UUID | FK, UNIQUE |
| on_hand_stock | DECIMAL | NOT NULL |
| reserved_stock | DECIMAL | NOT NULL |
| low_stock_threshold | DECIMAL | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

Check constraints:

- On-hand stock tidak negatif.
- Reserved stock tidak negatif.
- Reserved stock tidak melebihi on-hand stock.

### 24.3.13 inventory_movements

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| inventory_id | UUID | FK |
| order_id | UUID | FK, NULLABLE |
| movement_type | ENUM | NOT NULL |
| quantity | DECIMAL | NOT NULL |
| reference_key | VARCHAR | UNIQUE |
| created_by | UUID | FK users, NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.14 contracts

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| farmer_id | UUID | FK |
| farm_id | UUID | FK |
| contract_number | VARCHAR | UNIQUE |
| crop_type | VARCHAR | NOT NULL |
| variety | VARCHAR | NULLABLE |
| start_date | DATE | NOT NULL |
| expected_harvest_date | DATE | NOT NULL |
| target_yield | DECIMAL | NOT NULL |
| yield_unit | VARCHAR | NOT NULL |
| total_budget | BIGINT | NOT NULL |
| actual_yield | DECIMAL | NULLABLE |
| terms | JSONB | NOT NULL |
| status | ENUM | NOT NULL |
| farmer_accepted_at | TIMESTAMPTZ | NULLABLE |
| activated_at | TIMESTAMPTZ | NULLABLE |
| completed_at | TIMESTAMPTZ | NULLABLE |
| created_by | UUID | FK users |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.15 contract_amendments

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| contract_id | UUID | FK |
| version | INTEGER | NOT NULL |
| proposed_changes | JSONB | NOT NULL |
| reason | TEXT | NOT NULL |
| status | ENUM | NOT NULL |
| proposed_by | UUID | FK users |
| farmer_accepted_at | TIMESTAMPTZ | NULLABLE |
| applied_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

Unique constraint: contract_id dan version.

### 24.3.16 crop_plans

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| contract_id | UUID | FK |
| name | VARCHAR | NOT NULL |
| crop_type | VARCHAR | NOT NULL |
| version | INTEGER | NOT NULL |
| validation_source | TEXT | NOT NULL |
| validated_by | VARCHAR | NOT NULL |
| validated_at | TIMESTAMPTZ | NOT NULL |
| rules | JSONB | NOT NULL |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.17 crop_milestones

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| crop_plan_id | UUID | FK |
| name | VARCHAR | NOT NULL |
| sequence | INTEGER | NOT NULL |
| start_day | INTEGER | NOT NULL |
| end_day | INTEGER | NOT NULL |
| planned_activities | JSONB | NOT NULL |
| input_requirements | JSONB | NOT NULL |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.18 farm_reports

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| contract_id | UUID | FK |
| farmer_id | UUID | FK |
| milestone_id | UUID | FK |
| report_date | DATE | NOT NULL |
| plant_condition | VARCHAR | NOT NULL |
| completed_activities | JSONB | NOT NULL |
| issues | TEXT | NULLABLE |
| notes | TEXT | NULLABLE |
| version | INTEGER | NOT NULL |
| status | ENUM | NOT NULL |
| submitted_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.19 farm_report_attachments

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| report_id | UUID | FK |
| storage_path | TEXT | NOT NULL |
| file_type | VARCHAR | NOT NULL |
| file_size | BIGINT | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.20 farm_report_reviews

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| report_id | UUID | FK |
| report_version | INTEGER | NOT NULL |
| officer_member_id | UUID | FK |
| decision | ENUM | NOT NULL |
| notes | TEXT | NULLABLE |
| reviewed_at | TIMESTAMPTZ | NOT NULL |

### 24.3.21 inspections

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| contract_id | UUID | FK |
| officer_member_id | UUID | FK |
| scheduled_at | TIMESTAMPTZ | NOT NULL |
| completed_at | TIMESTAMPTZ | NULLABLE |
| findings | TEXT | NULLABLE |
| evidence | JSONB | NULLABLE |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.22 escrow_accounts

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| contract_id | UUID | FK, UNIQUE |
| total_allocated | BIGINT | NOT NULL |
| available_balance | BIGINT | NOT NULL |
| reserved_balance | BIGINT | NOT NULL |
| disbursed_balance | BIGINT | NOT NULL |
| returned_balance | BIGINT | NOT NULL |
| currency | VARCHAR | IDR |
| status | ENUM | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

Check constraint memastikan seluruh saldo tidak negatif dan persamaan ledger selalu seimbang.

### 24.3.23 escrow_transactions

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| escrow_account_id | UUID | FK |
| order_id | UUID | FK, NULLABLE |
| transaction_type | ENUM | NOT NULL |
| amount | BIGINT | NOT NULL |
| reference_key | VARCHAR | UNIQUE |
| balance_before | JSONB | NOT NULL |
| balance_after | JSONB | NOT NULL |
| description | TEXT | NULLABLE |
| created_by | UUID | FK users, NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.24 procurement_requests

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| contract_id | UUID | FK |
| report_id | UUID | FK |
| report_version | INTEGER | NOT NULL |
| agent_run_id | UUID | FK |
| supplier_id | UUID | FK |
| request_number | VARCHAR | NOT NULL |
| version | INTEGER | NOT NULL |
| total_amount | BIGINT | NOT NULL |
| rationale | TEXT | NOT NULL |
| alternatives | JSONB | NULLABLE |
| risk_factors | JSONB | NULLABLE |
| draft_hash | VARCHAR | NOT NULL |
| status | ENUM | NOT NULL |
| expires_at | TIMESTAMPTZ | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Unique constraint: request_number dan version.

### 24.3.25 procurement_request_items

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| procurement_request_id | UUID | FK |
| product_id | UUID | FK |
| product_name_snapshot | VARCHAR | NOT NULL |
| quantity | DECIMAL | NOT NULL |
| unit | VARCHAR | NOT NULL |
| unit_price | BIGINT | NOT NULL |
| subtotal | BIGINT | NOT NULL |

### 24.3.26 approvals

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| procurement_request_id | UUID | FK |
| request_version | INTEGER | NOT NULL |
| approved_draft_hash | VARCHAR | NULLABLE |
| officer_member_id | UUID | FK |
| decision | ENUM | NOT NULL |
| notes | TEXT | NULLABLE |
| decided_at | TIMESTAMPTZ | NULLABLE |
| expires_at | TIMESTAMPTZ | NOT NULL |
| executed_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.27 orders

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| contract_id | UUID | FK |
| farmer_id | UUID | FK |
| supplier_id | UUID | FK |
| procurement_request_id | UUID | FK, UNIQUE |
| approval_id | UUID | FK, UNIQUE |
| order_number | VARCHAR | UNIQUE |
| total_amount | BIGINT | NOT NULL |
| status | ENUM | NOT NULL |
| rejection_reason | TEXT | NULLABLE |
| confirmed_at | TIMESTAMPTZ | NULLABLE |
| ready_at | TIMESTAMPTZ | NULLABLE |
| completed_at | TIMESTAMPTZ | NULLABLE |
| expires_at | TIMESTAMPTZ | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.28 order_items

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| order_id | UUID | FK |
| product_id | UUID | FK |
| product_name_snapshot | VARCHAR | NOT NULL |
| specification_snapshot | JSONB | NOT NULL |
| quantity | DECIMAL | NOT NULL |
| unit | VARCHAR | NOT NULL |
| unit_price | BIGINT | NOT NULL |
| subtotal | BIGINT | NOT NULL |

### 24.3.29 vouchers

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| order_id | UUID | FK |
| farmer_id | UUID | FK |
| supplier_id | UUID | FK |
| code_hash | TEXT | UNIQUE |
| status | ENUM | NOT NULL |
| issued_at | TIMESTAMPTZ | NOT NULL |
| expires_at | TIMESTAMPTZ | NOT NULL |
| handed_over_at | TIMESTAMPTZ | NULLABLE |
| receipt_confirmed_at | TIMESTAMPTZ | NULLABLE |
| redeemed_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

Partial unique constraint untuk memastikan satu voucher aktif per purchase order.

Kode voucher asli dapat diterbitkan ulang secara aman melalui token bertanda tangan atau disimpan dalam bentuk terenkripsi apabila perlu ditampilkan kembali. Hash digunakan untuk validasi.

### 24.3.30 settlements

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| order_id | UUID | FK, UNIQUE |
| supplier_id | UUID | FK |
| escrow_transaction_id | UUID | FK, UNIQUE, NULLABLE |
| amount | BIGINT | NOT NULL |
| status | ENUM | NOT NULL |
| completed_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.31 agent_runs

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK |
| contract_id | UUID | FK |
| report_id | UUID | FK, NULLABLE |
| triggered_by | UUID | FK users, NULLABLE |
| trigger_type | ENUM | NOT NULL |
| trigger_key | VARCHAR | UNIQUE |
| model_name | VARCHAR | NOT NULL |
| status | ENUM | NOT NULL |
| context_snapshot | JSONB | NULLABLE |
| state_data | JSONB | NULLABLE |
| result_summary | TEXT | NULLABLE |
| error_message | TEXT | NULLABLE |
| retry_count | INTEGER | NOT NULL |
| started_at | TIMESTAMPTZ | NULLABLE |
| completed_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### 24.3.32 agent_tool_calls

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| agent_run_id | UUID | FK |
| tool_name | VARCHAR | NOT NULL |
| input_data | JSONB | NOT NULL |
| output_data | JSONB | NULLABLE |
| status | ENUM | NOT NULL |
| duration_ms | INTEGER | NULLABLE |
| error_message | TEXT | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.33 notifications

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK |
| company_id | UUID | FK, NULLABLE |
| type | ENUM | NOT NULL |
| title | VARCHAR | NOT NULL |
| message | TEXT | NOT NULL |
| reference_type | VARCHAR | NULLABLE |
| reference_id | UUID | NULLABLE |
| deduplication_key | VARCHAR | UNIQUE |
| read_at | TIMESTAMPTZ | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

### 24.3.34 audit_logs

| Field | Type | Constraint |
|---|---|---|
| id | UUID | PK |
| company_id | UUID | FK, NULLABLE |
| actor_user_id | UUID | FK, NULLABLE |
| actor_type | ENUM | USER, AI, SYSTEM |
| action | VARCHAR | NOT NULL |
| entity_type | VARCHAR | NOT NULL |
| entity_id | UUID | NULLABLE |
| previous_data | JSONB | NULLABLE |
| new_data | JSONB | NULLABLE |
| correlation_id | VARCHAR | NULLABLE |
| created_at | TIMESTAMPTZ | NOT NULL |

## 24.4 Database Relationships

| Entity A | Relationship | Entity B |
|---|---|---|
| users | One-to-Many | company_members |
| companies | One-to-Many | company_members |
| companies | Many-to-Many | farmers |
| companies | Many-to-Many | suppliers |
| users | One-to-One | farmers |
| users | One-to-One | suppliers |
| farmers | One-to-Many | farms |
| company_members | One-to-Many | field_assignments |
| farmers | One-to-Many | field_assignments |
| suppliers | One-to-Many | products |
| products | One-to-One | inventories |
| inventories | One-to-Many | inventory_movements |
| companies | One-to-Many | contracts |
| farmers | One-to-Many | contracts |
| farms | One-to-Many | contracts |
| contracts | One-to-Many | contract_amendments |
| contracts | One-to-Many | crop_plans |
| crop_plans | One-to-Many | crop_milestones |
| contracts | One-to-Many | farm_reports |
| farm_reports | One-to-Many | farm_report_attachments |
| farm_reports | One-to-Many | farm_report_reviews |
| contracts | One-to-Many | inspections |
| contracts | One-to-One | escrow_accounts |
| escrow_accounts | One-to-Many | escrow_transactions |
| contracts | One-to-Many | procurement_requests |
| procurement_requests | One-to-Many | procurement_request_items |
| procurement_requests | One-to-Many | approvals |
| procurement_requests | One-to-Zero-or-One | orders |
| orders | One-to-Many | order_items |
| orders | One-to-Many | vouchers |
| orders | One-to-Zero-or-One | settlements |
| contracts | One-to-Many | agent_runs |
| agent_runs | One-to-Many | agent_tool_calls |
| users | One-to-Many | notifications |
| companies | One-to-Many | audit_logs |

## 24.5 Database Indexing

Index utama:

- company_members.company_id.
- company_members.user_id.
- company_farmers.company_id.
- field_assignments.officer_member_id.
- contracts.company_id dan status.
- contracts.farmer_id dan status.
- farm_reports.contract_id dan status.
- products.supplier_id dan status.
- procurement_requests.contract_id dan status.
- approvals.officer_member_id dan decision.
- orders.company_id dan status.
- orders.supplier_id dan status.
- vouchers.farmer_id dan status.
- agent_runs.company_id dan status.
- notifications.user_id dan read_at.
- audit_logs.company_id dan created_at.

## 24.6 Database Integrity Rules

- Foreign key wajib digunakan untuk relasi utama.
- Data tenant harus divalidasi pada setiap operasi.
- Nominal uang menggunakan BIGINT.
- Kuantitas barang menggunakan DECIMAL apabila membutuhkan pecahan.
- Nilai monetary dan decimal dikirim melalui API sebagai string apabila diperlukan untuk menjaga presisi.
- Timestamp disimpan dalam UTC.
- Ledger dan audit trail bersifat append-only.
- Data historis transaksi tidak boleh dihapus melalui CRUD biasa.
- Status transition harus divalidasi melalui service layer.
- Transaksi saldo, stok, voucher, dan settlement menggunakan atomic database transaction.
- Unique constraint dan idempotency key digunakan untuk mencegah duplikasi.

---

# 25. API DESIGN

## 25.1 API Standard

AgriNara menggunakan REST API melalui Next.js Route Handlers.

Base URL:

/api/v1

Format request menggunakan JSON, kecuali upload file yang menggunakan multipart form data atau mekanisme signed upload.

## 25.2 Standard Response

Success response:

- success: true.
- data: hasil operasi.
- meta: informasi pagination apabila diperlukan.

Error response:

- success: false.
- error.code: kode kesalahan.
- error.message: pesan kesalahan.
- error.details: detail validasi apabila diperlukan.
- requestId: identitas request untuk troubleshooting.

## 25.3 HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Request berhasil |
| 201 | Resource berhasil dibuat |
| 202 | Proses diterima dan sedang dijalankan |
| 204 | Operasi berhasil tanpa response body |
| 400 | Request tidak valid |
| 401 | Belum terautentikasi |
| 403 | Tidak memiliki izin |
| 404 | Resource tidak ditemukan |
| 409 | Konflik data atau status |
| 422 | Validasi bisnis gagal |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 503 | External service unavailable |

## 25.4 Authentication API

| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register/company | Public |
| POST | /auth/register/supplier | Public |
| POST | /auth/login | Public |
| POST | /auth/logout | Authenticated |
| POST | /auth/forgot-password | Public |
| POST | /auth/reset-password | Authorized token |
| POST | /auth/accept-invitation | Tautan aktivasi yang valid untuk email tujuan |
| GET | /auth/me | Authenticated |

Autentikasi utama menggunakan Supabase Auth. Endpoint aplikasi berfungsi sebagai integration layer sesuai kebutuhan.

Kedua endpoint registrasi publik menetapkan role di server. Endpoint penerimaan
tautan menyelesaikan aktivasi atau konfirmasi hubungan yang disiapkan admin.

## 25.5 Company API

| Method | Endpoint |
|---|---|
| GET | /companies/current |
| PATCH | /companies/current |
| GET | /companies/current/dashboard |
| GET | /companies/current/members |
| POST | /companies/current/invitations |
| PATCH | /companies/current/members/:id |
| GET | /companies/current/policies |
| PATCH | /companies/current/policies |

`POST /companies/current/invitations` digunakan oleh Company Admin aktif untuk
menyiapkan akun atau hubungan workspace bagi petugas dan petani serta mengirim
tautan aktivasi. Pengiriman ulang untuk akses yang masih tertunda membatalkan
tautan lama.

## 25.6 Farmer and Assignment API

| Method | Endpoint |
|---|---|
| GET | /farmers |
| GET | /farmers/:id |
| PATCH | /farmers/:id |
| GET | /farmers/:id/contracts |
| GET | /farmers/:id/reports |
| POST | /field-assignments |
| GET | /field-assignments |
| POST | /field-assignments/:id/end |
| GET | /farms |
| POST | /farms |
| GET | /farms/:id |
| PATCH | /farms/:id |

## 25.7 Contract API

| Method | Endpoint |
|---|---|
| GET | /contracts |
| POST | /contracts |
| GET | /contracts/:id |
| PATCH | /contracts/:id |
| POST | /contracts/:id/send |
| POST | /contracts/:id/accept |
| POST | /contracts/:id/activate |
| POST | /contracts/:id/suspend |
| POST | /contracts/:id/resume |
| POST | /contracts/:id/cancel |
| POST | /contracts/:id/complete |
| GET | /contracts/:id/amendments |
| POST | /contracts/:id/amendments |
| POST | /contract-amendments/:id/accept |
| POST | /contract-amendments/:id/apply |
| GET | /contracts/:id/crop-plan |

## 25.8 Farm Monitoring API

| Method | Endpoint |
|---|---|
| GET | /farm-reports |
| POST | /farm-reports |
| GET | /farm-reports/:id |
| PATCH | /farm-reports/:id |
| POST | /farm-reports/:id/attachments |
| POST | /farm-reports/:id/submit |
| POST | /farm-reports/:id/verify |
| POST | /farm-reports/:id/reject |
| POST | /farm-reports/:id/request-revision |
| GET | /inspections |
| POST | /inspections |
| PATCH | /inspections/:id |
| POST | /inspections/:id/complete |

## 25.9 Supplier and Inventory API

| Method | Endpoint |
|---|---|
| GET | /suppliers |
| GET | /suppliers/:id |
| PATCH | /suppliers/:id |
| POST | /company-suppliers |
| POST | /company-suppliers/:id/approve |
| POST | /company-suppliers/:id/deactivate |
| GET | /products |
| POST | /products |
| GET | /products/:id |
| PATCH | /products/:id |
| GET | /inventories |
| POST | /inventories/:id/adjust |
| GET | /inventories/:id/movements |

## 25.10 AI Agent API

| Method | Endpoint |
|---|---|
| POST | /agent/runs |
| GET | /agent/runs |
| GET | /agent/runs/:id |
| GET | /agent/runs/:id/tool-calls |
| POST | /agent/runs/:id/retry |
| POST | /agent/runs/:id/cancel |
| GET | /agent/insights |

Tool execution dilakukan melalui internal server services, bukan melalui endpoint publik yang memberikan akses bebas kepada client.

## 25.11 Procurement and Approval API

| Method | Endpoint |
|---|---|
| GET | /procurement-requests |
| GET | /procurement-requests/:id |
| GET | /approvals |
| GET | /approvals/:id |
| POST | /approvals/:id/approve |
| POST | /approvals/:id/reject |
| POST | /approvals/:id/request-revision |

Approval endpoint memvalidasi keputusan dan memicu kelanjutan workflow melalui orchestrator.

## 25.12 Escrow API

| Method | Endpoint |
|---|---|
| GET | /escrow/accounts |
| GET | /escrow/accounts/:id |
| GET | /escrow/accounts/:id/transactions |
| POST | /escrow/accounts/:id/allocate |
| GET | /escrow/summary |

Reservasi, release, dan disbursement dijalankan melalui internal service yang memvalidasi business rules. Client tidak dapat mengubah saldo secara langsung.

## 25.13 Order API

| Method | Endpoint |
|---|---|
| GET | /orders |
| GET | /orders/:id |
| POST | /orders/:id/confirm |
| POST | /orders/:id/reject |
| POST | /orders/:id/prepare |
| POST | /orders/:id/ready |
| POST | /orders/:id/cancel |

## 25.14 Voucher and Settlement API

| Method | Endpoint |
|---|---|
| GET | /vouchers |
| GET | /vouchers/:id |
| POST | /vouchers/validate |
| POST | /vouchers/:id/handover |
| POST | /vouchers/:id/confirm-receipt |
| POST | /vouchers/:id/report-dispute |
| GET | /settlements |
| GET | /settlements/:id |

## 25.15 Notification and Reporting API

| Method | Endpoint |
|---|---|
| GET | /notifications |
| POST | /notifications/:id/read |
| POST | /notifications/read-all |
| GET | /reports/contracts |
| GET | /reports/escrow |
| GET | /reports/procurement |
| GET | /reports/farm-monitoring |
| GET | /reports/agent-activity |
| GET | /reports/settlements |
| GET | /audit-logs |

## 25.16 Internal Scheduler API

| Method | Endpoint |
|---|---|
| GET | /internal/cron/monitoring |
| GET | /internal/cron/expire-resources |
| GET | /internal/cron/reconcile-workflows |

Internal scheduler endpoint harus dilindungi secret atau mekanisme autentikasi server-to-server yang sesuai.

## 25.17 API Security Rules

- Seluruh endpoint non-public membutuhkan autentikasi.
- Role dan tenant diperiksa pada setiap request.
- Resource ownership wajib diperiksa.
- Input divalidasi menggunakan Zod.
- Pagination digunakan pada list endpoint.
- Endpoint kritis mendukung idempotency.
- Error tidak boleh membocorkan database schema atau stack trace.
- Sensitive data tidak boleh dimasukkan ke response tanpa kebutuhan.
- Status transition menggunakan action endpoint, bukan perubahan status bebas.

---

# 26. PROJECT FOLDER STRUCTURE

Rancangan struktur repository:

    agrinara/
    ├── public/
    │   ├── images/
    │   ├── icons/
    │   └── logos/
    ├── drizzle/
    │   └── migrations/
    ├── src/
    │   ├── app/
    │   │   ├── (public)/
    │   │   │   ├── page.tsx
    │   │   │   ├── cara-kerja/
    │   │   │   ├── solusi/
    │   │   │   ├── tentang/
    │   │   │   └── faq/
    │   │   ├── (auth)/
    │   │   │   ├── login/
    │   │   │   ├── register/
    │   │   │   ├── forgot-password/
    │   │   │   ├── reset-password/
    │   │   │   └── invitation/
    │   │   ├── (dashboard)/
    │   │   │   ├── company/
    │   │   │   │   ├── dashboard/
    │   │   │   │   ├── contracts/
    │   │   │   │   ├── farmers/
    │   │   │   │   ├── officers/
    │   │   │   │   ├── monitoring/
    │   │   │   │   ├── map/
    │   │   │   │   ├── escrow/
    │   │   │   │   ├── procurement/
    │   │   │   │   ├── agent/
    │   │   │   │   ├── approvals/
    │   │   │   │   ├── suppliers/
    │   │   │   │   ├── reports/
    │   │   │   │   └── settings/
    │   │   │   ├── officer/
    │   │   │   │   ├── dashboard/
    │   │   │   │   ├── farmers/
    │   │   │   │   ├── monitoring/
    │   │   │   │   ├── verification/
    │   │   │   │   ├── approvals/
    │   │   │   │   ├── inspections/
    │   │   │   │   ├── insights/
    │   │   │   │   ├── history/
    │   │   │   │   └── profile/
    │   │   │   ├── farmer/
    │   │   │   │   ├── dashboard/
    │   │   │   │   ├── contracts/
    │   │   │   │   ├── schedule/
    │   │   │   │   ├── reports/
    │   │   │   │   ├── capital/
    │   │   │   │   ├── vouchers/
    │   │   │   │   ├── history/
    │   │   │   │   └── profile/
    │   │   │   └── supplier/
    │   │   │       ├── dashboard/
    │   │   │       ├── products/
    │   │   │       ├── inventory/
    │   │   │       ├── orders/
    │   │   │       ├── vouchers/
    │   │   │       ├── settlements/
    │   │   │       ├── history/
    │   │   │       └── settings/
    │   │   ├── api/
    │   │   │   └── v1/
    │   │   │       ├── auth/
    │   │   │       ├── companies/
    │   │   │       ├── farmers/
    │   │   │       ├── farms/
    │   │   │       ├── field-assignments/
    │   │   │       ├── contracts/
    │   │   │       ├── farm-reports/
    │   │   │       ├── inspections/
    │   │   │       ├── suppliers/
    │   │   │       ├── products/
    │   │   │       ├── inventories/
    │   │   │       ├── agent/
    │   │   │       ├── procurement-requests/
    │   │   │       ├── approvals/
    │   │   │       ├── escrow/
    │   │   │       ├── orders/
    │   │   │       ├── vouchers/
    │   │   │       ├── settlements/
    │   │   │       ├── notifications/
    │   │   │       ├── reports/
    │   │   │       ├── audit-logs/
    │   │   │       └── internal/
    │   │   ├── layout.tsx
    │   │   ├── globals.css
    │   │   ├── loading.tsx
    │   │   ├── error.tsx
    │   │   └── not-found.tsx
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── layouts/
    │   │   ├── charts/
    │   │   ├── maps/
    │   │   ├── forms/
    │   │   └── shared/
    │   ├── features/
    │   │   ├── auth/
    │   │   ├── company/
    │   │   ├── officer/
    │   │   ├── farmer/
    │   │   ├── supplier/
    │   │   ├── contracts/
    │   │   ├── monitoring/
    │   │   ├── procurement/
    │   │   ├── escrow/
    │   │   ├── vouchers/
    │   │   └── agent/
    │   ├── db/
    │   │   ├── index.ts
    │   │   ├── schema/
    │   │   │   ├── users.ts
    │   │   │   ├── companies.ts
    │   │   │   ├── memberships.ts
    │   │   │   ├── invitations.ts
    │   │   │   ├── farmers.ts
    │   │   │   ├── farms.ts
    │   │   │   ├── suppliers.ts
    │   │   │   ├── products.ts
    │   │   │   ├── inventories.ts
    │   │   │   ├── contracts.ts
    │   │   │   ├── crop-plans.ts
    │   │   │   ├── farm-reports.ts
    │   │   │   ├── inspections.ts
    │   │   │   ├── escrow.ts
    │   │   │   ├── procurement.ts
    │   │   │   ├── approvals.ts
    │   │   │   ├── orders.ts
    │   │   │   ├── vouchers.ts
    │   │   │   ├── settlements.ts
    │   │   │   ├── agents.ts
    │   │   │   ├── notifications.ts
    │   │   │   ├── audit.ts
    │   │   │   ├── relations.ts
    │   │   │   └── index.ts
    │   │   └── seed.ts
    │   ├── server/
    │   │   ├── services/
    │   │   ├── repositories/
    │   │   ├── auth/
    │   │   ├── policies/
    │   │   ├── agent/
    │   │   │   ├── orchestrator.ts
    │   │   │   ├── context-builder.ts
    │   │   │   ├── tool-registry.ts
    │   │   │   ├── state-manager.ts
    │   │   │   ├── approval-gateway.ts
    │   │   │   ├── executor.ts
    │   │   │   ├── guardrails.ts
    │   │   │   ├── tools/
    │   │   │   ├── prompts/
    │   │   │   └── workflows/
    │   │   ├── integrations/
    │   │   │   ├── weather/
    │   │   │   ├── storage/
    │   │   │   └── notifications/
    │   │   └── jobs/
    │   ├── lib/
    │   │   ├── supabase/
    │   │   ├── api-response.ts
    │   │   ├── errors.ts
    │   │   ├── constants.ts
    │   │   └── utils.ts
    │   ├── schemas/
    │   ├── hooks/
    │   ├── types/
    │   ├── config/
    │   └── utils/
    ├── tests/
    │   ├── unit/
    │   ├── integration/
    │   └── e2e/
    ├── docs/
    │   ├── PRD.md
    │   ├── architecture.md
    │   ├── database.md
    │   ├── api-contract.md
    │   └── ai-workflow.md
    ├── .env.example
    ├── .gitignore
    ├── drizzle.config.ts
    ├── next.config.ts
    ├── tsconfig.json
    ├── package.json
    ├── vercel.json
    └── README.md

File middleware.ts atau proxy.ts ditambahkan sesuai versi Next.js yang digunakan.

Struktur tersebut merupakan rancangan modular dan dapat disesuaikan tanpa menghilangkan pemisahan tanggung jawab antar layer.

---

# 27. ENVIRONMENT CONFIGURATION

Environment variables utama:

| Variable | Purpose |
|---|---|
| NEXT_PUBLIC_APP_URL | URL aplikasi |
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Public Supabase client key |
| SUPABASE_SERVICE_ROLE_KEY | Privileged server operation apabila diperlukan |
| DATABASE_URL | Runtime database connection |
| DIRECT_DATABASE_URL | Direct database connection untuk migration |
| GOOGLE_GENERATIVE_AI_API_KEY | Gemini API access |
| AI_MODEL | Konfigurasi model AI |
| CRON_SECRET | Internal scheduler authorization |
| VOUCHER_SIGNING_SECRET | Voucher token signing |
| WEBHOOK_SECRET | Webhook validation apabila digunakan |

Environment variables yang bersifat rahasia hanya boleh digunakan pada server.

File .env tidak boleh dimasukkan ke GitHub. Repository hanya menyediakan .env.example tanpa kredensial asli.

Nama environment variable Supabase dapat disesuaikan dengan jenis API key dan versi SDK yang digunakan.

---

# 28. SECURITY REQUIREMENTS

## 28.1 Authentication Security

- Menggunakan Supabase Auth.
- Session dikelola secara aman.
- Email verification diterapkan.
- Password reset menggunakan token yang valid.
- Tautan aktivasi terikat pada email, role, dan workspace, berlaku terbatas,
  dan hanya dapat digunakan sekali. Tolak penggunaan ulang dan akses
  operasional sebelum aktivasi selesai.
- Akun nonaktif dibatasi.
- Kredensial tidak disimpan dalam database aplikasi.

## 28.2 Authorization Security

- Role-Based Access Control.
- Resource ownership validation.
- Tenant isolation.
- Server-side authorization.
- Field officer assignment validation.
- Supplier partnership validation.
- Approval authority validation.

## 28.3 Multi-Tenant Security

Setiap perusahaan memiliki workspace dan data operasional yang terisolasi.

Seluruh query yang mengakses resource perusahaan harus menggunakan tenant context yang berasal dari sesi dan membership yang valid.

Pengguna tidak dapat memilih company ID secara bebas untuk mengakses data perusahaan lain.

Farmer dan Supplier dapat memiliki hubungan dengan lebih dari satu perusahaan, tetapi hanya memperoleh akses terhadap data kemitraan yang relevan.

Supabase Row Level Security digunakan untuk akses melalui Supabase client apabila relevan. Akses melalui Drizzle menggunakan database role yang dapat memiliki perilaku berbeda terhadap RLS sehingga tenant filtering dan authorization pada backend tetap wajib diterapkan.

## 28.4 Database Security

- Parameterized queries.
- Foreign key constraints.
- Unique constraints.
- Check constraints.
- Atomic transactions.
- Row-level locking atau conditional atomic updates.
- Idempotency keys.
- Immutable transaction records.
- Database credential protection.

## 28.5 File Storage Security

- Foto laporan disimpan pada private bucket.
- Akses file menggunakan signed URL atau authorized endpoint.
- Validasi MIME type.
- Validasi ukuran file.
- Pembatasan jumlah file.
- Nama file tidak menggunakan input mentah pengguna.
- File hanya dapat diakses oleh pihak berwenang.

## 28.6 AI Security

- Tool allowlist.
- Structured input validation.
- Prompt injection protection.
- Tenant-aware tool execution.
- Human approval gateway.
- Execution step limits.
- Timeout.
- Retry limits.
- Sensitive data redaction.
- Model output validation.
- Prevention of unauthorized actions.

## 28.7 Voucher Security

- Unique token.
- Token hashing atau secure signing.
- Expiration validation.
- Supplier ownership validation.
- Farmer identity validation.
- Atomic redemption.
- Replay protection.
- Audit logging.

## 28.8 API Security

- Request validation.
- Rate limiting.
- CSRF protection untuk operasi berbasis cookie apabila diperlukan.
- Secure cookies.
- Security headers.
- Error sanitization.
- Restricted CORS apabila diperlukan.
- Server-side secret management.

## 28.9 Privacy Requirements

Data yang dikumpulkan harus terbatas pada kebutuhan operasional.

Data pribadi tidak boleh dikirim ke AI apabila tidak diperlukan untuk analisis. Foto tanaman tidak boleh digunakan untuk tujuan lain tanpa persetujuan yang sesuai.

Untuk kompetisi, data demonstrasi menggunakan data sintetis atau data yang memiliki izin penggunaan.

---

# 29. NON-FUNCTIONAL REQUIREMENTS

## 29.1 Performance

| ID | Requirement |
|---|---|
| NFR-01 | Halaman utama ditargetkan memiliki LCP maksimal 2,5 detik pada kondisi pengujian yang ditentukan. |
| NFR-02 | API CRUD umum ditargetkan memiliki p95 response time maksimal 1 detik pada beban demo. |
| NFR-03 | Proses AI menampilkan status pemrosesan. |
| NFR-04 | Proses AI yang membutuhkan waktu panjang tidak memblokir seluruh antarmuka. |
| NFR-05 | List data menggunakan pagination apabila diperlukan. |
| NFR-06 | Gambar menggunakan optimasi ukuran dan lazy loading. |

Target performa perlu diverifikasi melalui pengujian pada deployment aktual.

## 29.2 Reliability

- Sistem menjaga konsistensi saldo dan stok.
- Kegagalan AI tidak menyebabkan transaksi parsial.
- Agent state dapat dipulihkan.
- Workflow dapat dilanjutkan setelah persetujuan.
- Retry tidak menghasilkan transaksi ganda.
- External API failure ditangani secara terkontrol.

## 29.3 Scalability

- Mendukung banyak perusahaan.
- Mendukung banyak petugas.
- Mendukung banyak petani.
- Mendukung banyak kios.
- Mendukung banyak kontrak aktif.
- Menggunakan database indexing.
- Menggunakan connection pooling.
- Memisahkan domain services secara modular.

## 29.4 Usability

- Navigasi konsisten.
- Informasi status mudah dipahami.
- Bahasa antarmuka utama menggunakan Bahasa Indonesia.
- Form memiliki validasi dan pesan kesalahan yang jelas.
- Tindakan kritis memiliki konfirmasi.
- Dashboard disesuaikan dengan kebutuhan setiap role.

## 29.5 Accessibility

- Kontras teks memadai.
- Form memiliki label.
- Navigasi mendukung keyboard.
- Fokus elemen terlihat.
- Status tidak hanya dibedakan menggunakan warna.
- Gambar informatif memiliki alternative text.
- Ukuran tombol mendukung penggunaan perangkat mobile.

## 29.6 Compatibility

Aplikasi mendukung browser modern, termasuk Chrome, Edge, Firefox, dan Safari.

Tampilan mendukung desktop, tablet, dan smartphone.

## 29.7 Maintainability

- TypeScript strict mode.
- Modular folder structure.
- Reusable components.
- Centralized validation.
- Separation of concerns.
- Consistent naming.
- Database migration versioning.
- Dokumentasi API.
- Unit dan integration testing.

## 29.8 Observability

- Structured application logs.
- Request ID.
- Error tracking.
- Agent run logs.
- Tool calling logs.
- Audit trail.
- Monitoring penggunaan external API.

---

# 30. UI/UX DESIGN REQUIREMENTS

## 30.1 Design Direction

AgriNara menggunakan pendekatan desain modern, profesional, clean, dan berorientasi pada dashboard bisnis.

Identitas visual menggabungkan karakter agritech dengan tampilan enterprise SaaS.

## 30.2 Proposed Color Palette

| Color | Hex | Usage |
|---|---|---|
| Primary Green | #15803D | Primary action dan brand |
| Dark Green | #14532D | Heading dan brand accent |
| Light Green | #DCFCE7 | Highlight dan subtle background |
| Amber | #D97706 | Warning dan pending status |
| Red | #DC2626 | Error dan rejected status |
| Slate | #64748B | Secondary text |
| Dark Slate | #0F172A | Primary text |
| Background | #F8FAFC | Application background |
| White | #FFFFFF | Card dan surface |

Palet tersebut merupakan usulan awal dan dapat disesuaikan setelah eksplorasi identitas visual.

## 30.3 Typography

Rekomendasi font menggunakan Geist atau Inter.

Typography harus memiliki hierarki yang jelas antara heading, body text, label, caption, dan data numerik.

## 30.4 Layout

Company dan Field Officer Dashboard:

- Sidebar navigation.
- Top navigation.
- Breadcrumb.
- Main content.
- Notification center.
- Profile menu.
- Responsive cards.
- Data table.
- Detail drawer atau detail page.

Farmer Dashboard:

- Mobile-first.
- Navigasi sederhana.
- Tombol berukuran nyaman.
- Informasi utama mudah ditemukan.
- Proses upload laporan singkat.
- Voucher mudah diakses.

Supplier Dashboard:

- Fokus pada pesanan dan persediaan.
- Informasi status yang jelas.
- Validasi voucher yang mudah digunakan.
- Ringkasan settlement.

## 30.5 Shared Components

- Button.
- Input.
- Select.
- Date picker.
- Modal.
- Alert dialog.
- Card.
- Data table.
- Badge.
- Tabs.
- Dropdown menu.
- Pagination.
- Breadcrumb.
- Skeleton.
- Empty state.
- Error state.
- Toast.
- Timeline.
- Chart.
- File uploader.
- QR code.
- Map.
- Status indicator.

## 30.6 AI Interface

AI ditampilkan melalui:

- AI recommendation card.
- AI Command Center.
- AI Insights.
- Agent activity timeline.
- Tool calling history.
- Risk alert.
- Supplier comparison.
- Approval detail.
- Execution status.

AI interface harus membedakan:

- Data aktual.
- Hasil analisis.
- Rekomendasi AI.
- Keputusan manusia.
- Hasil eksekusi.

Tidak diperlukan panel chat untuk menjalankan workflow utama.

## 30.7 UX States

Setiap halaman yang menggunakan data dinamis harus memiliki:

- Loading state.
- Empty state.
- Success state.
- Error state.
- Permission denied state.

Setiap tindakan kritis harus memberikan feedback yang jelas kepada pengguna.

---

# 31. BUSINESS RULES

| ID | Business Rule |
|---|---|
| BR-01 | Setiap kontrak terhubung dengan satu perusahaan, satu petani, dan satu lahan. |
| BR-02 | Kontrak harus disetujui petani sebelum diaktifkan. |
| BR-03 | Satu kontrak aktif memiliki satu escrow account. |
| BR-04 | Modal pada MVP bersifat virtual. |
| BR-05 | Petani tidak dapat menarik modal dalam bentuk uang tunai. |
| BR-06 | Satu petani memiliki satu petugas utama aktif per perusahaan. |
| BR-07 | Petugas hanya dapat mengakses petani yang ditugaskan. |
| BR-08 | Laporan harus diverifikasi sebelum pengadaan dieksekusi. |
| BR-09 | AI tidak dapat menyetujui rekomendasinya sendiri. |
| BR-10 | Pengadaan wajib memperoleh persetujuan petugas berwenang. |
| BR-11 | Persetujuan terikat pada versi draft tertentu. |
| BR-12 | Perubahan material membutuhkan persetujuan baru. |
| BR-13 | Pengadaan tidak boleh melebihi saldo tersedia. |
| BR-14 | Pengadaan hanya menggunakan kios mitra aktif. |
| BR-15 | Stok harus mencukupi sebelum pesanan dibuat. |
| BR-16 | Harga purchase order tidak dapat diubah sepihak. |
| BR-17 | Satu procurement request hanya dapat menghasilkan satu purchase order. |
| BR-18 | Voucher diterbitkan setelah konfirmasi kios. |
| BR-19 | Voucher hanya berlaku pada kios yang ditentukan. |
| BR-20 | Voucher tidak dapat digunakan dua kali. |
| BR-21 | Settlement membutuhkan penyerahan dan penerimaan barang yang valid. |
| BR-22 | Pembatalan sebelum penyerahan melepaskan reservasi saldo dan stok. |
| BR-23 | Saldo dan stok tidak boleh negatif. |
| BR-24 | Seluruh tindakan kritis dicatat dalam audit trail. |
| BR-25 | AI menggunakan rencana budidaya yang telah divalidasi. |
| BR-26 | Data antarperusahaan harus terisolasi. |
| BR-27 | Kontrak tidak dapat diselesaikan apabila masih memiliki transaksi yang belum terselesaikan. |
| BR-28 | Data historis transaksi tidak dapat dihapus secara langsung. |
| BR-29 | Akun nonaktif tidak dapat menjalankan tindakan operasional. |
| BR-30 | AI harus berhenti apabila tidak menemukan alternatif yang memenuhi aturan bisnis. |

---

# 32. STATUS TRANSITION

## 32.1 Contract Status

DRAFT → PENDING_ACCEPTANCE → ACCEPTED → ACTIVE → COMPLETED.

Status alternatif:

- REJECTED.
- SUSPENDED.
- CANCELLED.

Kontrak yang ditangguhkan tidak dapat menghasilkan pengadaan baru hingga diaktifkan kembali.

## 32.2 Farm Report Status

DRAFT → SUBMITTED → VERIFIED.

Alternatif:

- REVISION_REQUIRED → SUBMITTED.
- REJECTED.

Perubahan laporan setelah verifikasi menghasilkan versi baru dan memerlukan verifikasi ulang.

## 32.3 Procurement Request Status

DRAFT → WAITING_VERIFICATION → PENDING_APPROVAL → APPROVED → EXECUTED.

Alternatif:

- REVISION_REQUIRED.
- REJECTED.
- EXPIRED.
- CANCELLED.

## 32.4 Purchase Order Status

PENDING_SUPPLIER_CONFIRMATION → CONFIRMED → PREPARING → READY_FOR_PICKUP → HANDED_OVER → COMPLETED.

Alternatif:

- REJECTED.
- CANCELLED.
- EXPIRED.
- DISPUTED.

## 32.5 Voucher Status

ACTIVE → HANDED_OVER → REDEEMED.

Alternatif:

- EXPIRED.
- CANCELLED.
- DISPUTED.

## 32.6 Settlement Status

PENDING → COMPLETED.

Alternatif:

- DISPUTED.
- CANCELLED.

---

# 33. ERROR HANDLING AND EDGE CASES

| Scenario | System Behavior |
|---|---|
| Saldo tidak mencukupi | Pengadaan dihentikan dan petugas menerima informasi. |
| Stok tidak mencukupi | AI mencari alternatif kios. |
| Harga berubah sebelum eksekusi | Persetujuan lama tidak digunakan dan draft diperbarui. |
| Kios menolak pesanan | Reservasi dilepaskan dan AI dapat menyusun alternatif. |
| Petugas menolak rekomendasi | Workflow dihentikan. |
| Petugas meminta revisi | AI membuat versi draft baru. |
| Laporan belum diverifikasi | Pengadaan tidak dapat dieksekusi. |
| Laporan diubah setelah persetujuan | Persetujuan yang bergantung pada laporan lama divalidasi ulang atau dibatalkan. |
| Kontrak tidak aktif | Pengadaan baru ditolak. |
| Petugas dipindahkan | Kewenangan persetujuan diperiksa kembali. |
| Voucher kedaluwarsa sebelum penyerahan | Voucher dibatalkan dan reservasi dilepaskan sesuai status pesanan. |
| Voucher telah digunakan | Validasi berikutnya ditolak. |
| Voucher digunakan di kios lain | Validasi ditolak. |
| Petani belum mengonfirmasi penerimaan | Settlement tetap pending. |
| Petani melaporkan barang tidak sesuai | Pesanan masuk status disputed. |
| Gemini API gagal | Agent run ditandai gagal atau dijadwalkan retry terbatas. |
| Weather API gagal | Sistem menandai data tidak tersedia dan tidak mengarang informasi cuaca. |
| Database transaction gagal | Seluruh perubahan dalam transaksi di-rollback. |
| Request dikirim dua kali | Idempotency mencegah transaksi ganda. |
| Koneksi terputus setelah approval | Workflow dilanjutkan berdasarkan state yang tersimpan. |
| Pengguna mengakses tenant lain | Request ditolak. |
| Foto melebihi batas ukuran | Upload ditolak dengan pesan validasi. |
| Agent mencapai batas langkah | Agent berhenti dan mencatat alasan. |

---

# 34. TESTING STRATEGY

## 34.1 Unit Testing

Menggunakan Vitest untuk menguji:

- Perhitungan saldo escrow.
- Perhitungan subtotal pengadaan.
- Perhitungan stok tersedia.
- Supplier eligibility.
- Supplier scoring.
- Status transition.
- Approval validation.
- Voucher expiration.
- Role permission.
- Input validation.
- AI tool schema.

## 34.2 Integration Testing

Menguji:

- Database connection.
- Drizzle ORM queries.
- Database transactions.
- Authentication integration.
- Tenant isolation.
- Contract activation.
- Farm report verification.
- Agent tool execution.
- Approval workflow.
- Escrow reservation.
- Inventory reservation.
- Purchase order creation.
- Voucher redemption.
- Settlement.
- Notification creation.

## 34.3 End-to-End Testing

Gunakan Playwright untuk menguji registrasi mandiri Perusahaan dan Kios,
pembuatan akun Petugas Lapangan dan Petani oleh Company Admin, aktivasi melalui
email, penugasan petani, dan penautan kios yang sudah terdaftar. Lanjutkan
dengan alur kontrak berikut.

1. Login Company Admin.
2. Pembuatan kontrak.
3. Persetujuan kontrak oleh petani.
4. Aktivasi kontrak dan alokasi modal.
5. Pengiriman laporan petani.
6. Analisis AI.
7. Verifikasi laporan.
8. Persetujuan pengadaan.
9. Pembuatan purchase order.
10. Konfirmasi kios.
11. Penerbitan voucher.
12. Penyerahan barang.
13. Konfirmasi penerimaan.
14. Settlement virtual.
15. Pemeriksaan saldo dan audit trail.

## 34.4 AI Testing

Skenario pengujian AI:

- Kondisi budidaya normal.
- Potensi hujan tinggi.
- Kios kehabisan stok.
- Harga berubah.
- Saldo tidak mencukupi.
- Petugas menolak rekomendasi.
- Petugas meminta revisi.
- External API gagal.
- Prompt injection dari laporan.
- Tool input tidak valid.
- Upaya eksekusi tanpa persetujuan.
- Upaya mengakses tenant lain.

Pengujian otomatis dapat menggunakan mock model dan mock external API untuk hasil yang dapat diulang. Demo kompetisi tetap harus menggunakan integrasi AI dan tool calling yang benar-benar berfungsi.

## 34.5 Security Testing

- Unauthorized access.
- Cross-tenant access.
- Broken object-level authorization.
- Privilege escalation.
- Invalid session.
- Input injection.
- Double voucher redemption.
- Duplicate order creation.
- Concurrent escrow reservation.
- Concurrent inventory reservation.
- Invalid approval.
- File upload validation.

## 34.6 Responsive Testing

Resolusi pengujian awal:

- 360 px.
- 390 px.
- 768 px.
- 1024 px.
- 1440 px.

Pengujian mencakup navigasi, tabel, form, dashboard, upload foto, approval, dan voucher.

---

# 35. ACCEPTANCE CRITERIA

| ID | Scenario | Expected Result |
|---|---|---|
| AC-01 | Pengguna aktif login dengan kredensial valid. | Dashboard sesuai role ditampilkan. |
| AC-02 | Pengguna mengakses halaman role lain. | Akses ditolak. |
| AC-03 | Admin membuat kontrak valid. | Kontrak tersimpan sebagai draft. |
| AC-04 | Petani menyetujui kontrak. | Status kontrak berubah menjadi accepted. |
| AC-05 | Admin mengaktifkan kontrak. | Escrow account dan jadwal budidaya tersedia. |
| AC-06 | Petani mengirim laporan. | Laporan tersimpan dan petugas menerima notifikasi. |
| AC-07 | AI menerima trigger. | Agent run dibuat dan tool calling tercatat. |
| AC-08 | AI menemukan perubahan kondisi. | AI menyesuaikan rekomendasi atau berhenti dengan alasan valid. |
| AC-09 | Laporan belum diverifikasi. | Pengadaan tidak dapat dieksekusi. |
| AC-10 | Petugas memverifikasi laporan. | Status laporan menjadi verified. |
| AC-11 | Petugas menyetujui pengadaan. | Persetujuan tercatat dan workflow dilanjutkan. |
| AC-12 | AI mencoba tindakan tanpa persetujuan. | Backend menolak tindakan. |
| AC-13 | Pengadaan berhasil dieksekusi. | Saldo dan stok direservasi serta order dibuat. |
| AC-14 | Kios mengonfirmasi pesanan. | Voucher diterbitkan. |
| AC-15 | Kios memvalidasi voucher sah. | Sistem mengizinkan penyerahan barang. |
| AC-16 | Petani mengonfirmasi penerimaan. | Settlement selesai dan saldo disbursed bertambah. |
| AC-17 | Voucher digunakan kembali. | Sistem menolak penggunaan ganda. |
| AC-18 | Pesanan dibatalkan sebelum penyerahan. | Reservasi saldo dan stok dilepaskan. |
| AC-19 | Pengadaan melebihi saldo. | Sistem menolak pengadaan. |
| AC-20 | Stok berubah setelah approval. | Sistem melakukan validasi ulang dan tidak membuat pesanan tidak valid. |
| AC-21 | Pengguna mengakses tenant lain. | Sistem menolak request. |
| AC-22 | Petugas meminta revisi. | AI menghasilkan versi draft baru. |
| AC-23 | External API gagal. | Sistem menampilkan kegagalan tanpa membuat data palsu. |
| AC-24 | Request transaksi dikirim dua kali. | Hanya satu transaksi sah yang dibuat. |
| AC-25 | Dua pengadaan menggunakan saldo yang sama secara bersamaan. | Sistem mencegah saldo negatif. |
| AC-26 | Admin membuka AI Command Center. | Status agent dan tool logs tersedia. |
| AC-27 | Pengguna membuka aplikasi melalui mobile. | Fitur utama tetap dapat digunakan. |
| AC-28 | Pengunjung membuka registrasi publik atau mengirim request registrasi untuk role petugas atau petani. | Registrasi publik tersedia untuk Perusahaan dan Kios. Permintaan untuk role petugas atau petani ditolak. |
| AC-29 | Admin membuat akun petugas atau petani, lalu pengguna membuka tautan aktivasi. | Pengguna menetapkan kata sandi dan masuk ke workspace sesuai role. Tautan kedaluwarsa, tergantikan, atau sudah dipakai ditolak. |
| AC-30 | Admin menautkan kios terdaftar ke perusahaan. | Kios dapat menerima pengadaan setelah kemitraan aktif. |

---

# 36. DEMO DATA AND COMPETITION SCENARIO

## 36.1 Demo Dataset

Data demonstrasi menggunakan data sintetis.

| Entity | Quantity |
|---|---|
| Perusahaan pangan | 1 |
| Company Admin | 1 |
| Field Officer | 1 |
| Petani | 3 |
| Kios tani | 3 |
| Kontrak aktif | 3 |
| Komoditas utama | Cabai |
| Alokasi modal per kontrak | Rp10.000.000 |
| Total modal virtual | Rp30.000.000 |

Jumlah katalog, laporan, dan transaksi historis dapat ditambahkan untuk menghasilkan dashboard yang representatif.

## 36.2 Farmer Scenario

Petani A berada pada fase vegetatif.

Petani B berada pada fase awal budidaya.

Petani C berada pada fase menjelang pembungaan.

Perbedaan fase digunakan untuk menunjukkan bahwa AI dapat menghasilkan rekomendasi berdasarkan konteks masing-masing petani.

## 36.3 Supplier Scenario

| Supplier | Distance | Estimated Cost | Stock |
|---|---|---|---|
| Kios A | 2 km | Rp500.000 | Mencukupi |
| Kios B | 4 km | Rp470.000 | Mencukupi |
| Kios C | 1 km | Rp480.000 | Tidak mencukupi |

AI mengevaluasi supplier berdasarkan persyaratan wajib dan kebijakan pengadaan.

Dalam skenario contoh, Kios B dapat dipilih karena memiliki stok mencukupi dan harga lebih ekonomis, selama jaraknya masih memenuhi kebijakan perusahaan.

## 36.4 Main Demo Flow

1. Company Admin menampilkan kontrak dan modal petani.
2. Petani A mengunggah laporan budidaya.
3. AI Agent menerima trigger.
4. AI mengambil data kontrak dan perkembangan tanaman.
5. AI mengakses prakiraan cuaca.
6. AI memeriksa rencana budidaya.
7. AI memeriksa saldo escrow.
8. AI membandingkan harga dan stok tiga kios.
9. AI menemukan kendala pada salah satu kios.
10. AI menyusun alternatif pengadaan.
11. Petugas memverifikasi laporan.
12. Petugas memeriksa rekomendasi.
13. Petugas menyetujui pengadaan.
14. AI workflow melanjutkan eksekusi.
15. Sistem mereservasi saldo dan stok.
16. Purchase order dibuat.
17. Kios mengonfirmasi pesanan.
18. Voucher diterbitkan.
19. Kios memvalidasi voucher.
20. Petani mengonfirmasi penerimaan.
21. Settlement virtual selesai.
22. Company Admin melihat perubahan saldo dan audit trail.

## 36.5 Demo Evidence

Bukti yang perlu ditampilkan:

- Agent trigger.
- Tool calling aktual.
- Data yang diperoleh dari tools.
- Adaptive planning.
- Rekomendasi terstruktur.
- Human approval.
- Action execution.
- Perubahan saldo.
- Purchase order.
- Voucher.
- Settlement.
- Audit trail.

Skenario demonstrasi harus menunjukkan kemampuan AI yang nyata dan tidak hanya berupa animasi, mockup, atau teks yang telah ditentukan sebelumnya.

---

# 37. FEATURE PRIORITIZATION

## 37.1 P0 — Must Have

Fitur wajib versi kompetisi:

- Authentication.
- Registrasi mandiri perusahaan dan kios serta pembuatan dan aktivasi akun petugas dan petani oleh perusahaan.
- Empat role pengguna.
- Role-Based Access Control.
- Tenant isolation.
- Company management.
- Farmer management.
- Field officer assignment.
- Supplier partnership.
- Contract creation.
- Contract acceptance.
- Contract activation.
- Crop plan.
- Farm report.
- Photo upload.
- Report verification.
- Product catalog.
- Inventory management.
- Agentic AI.
- Actual tool calling.
- Weather API.
- Adaptive planning.
- Procurement recommendation.
- Human approval.
- Escrow ledger.
- Purchase order.
- Supplier confirmation.
- Digital voucher.
- Voucher validation.
- Receipt confirmation.
- Virtual settlement.
- Basic notification.
- AI activity logs.
- Audit trail.
- Responsive core workflow.

## 37.2 P1 — Should Have

Fitur pendukung setelah P0 stabil:

- Advanced dashboard analytics.
- Partnership map.
- Inspection scheduling.
- Scheduled AI monitoring.
- Advanced AI Insights.
- Notification preferences.
- CSV export.
- Contract amendment.
- Harvest reporting.
- Contract completion.
- Advanced reporting.
- Stock warning.
- Advanced error recovery.

## 37.3 P2 — Future Development

- Real payment integration melalui penyedia berizin.
- Multi-commodity expansion.
- Harvest prediction.
- IoT integration.
- Logistics integration.
- ERP integration.
- Native mobile application.
- Advanced agronomic models.
- Multi-agent architecture.
- AI Assistant berbasis chat.
- Subscription billing.

---

# 38. DEVELOPMENT ROADMAP

## 38.1 Phase 1 — Foundation

Deliverables:

- Repository setup.
- Next.js project initialization.
- Tailwind CSS dan shadcn/ui.
- Supabase project.
- Drizzle ORM configuration.
- Database schema.
- Database migration.
- Authentication.
- RBAC.
- Tenant isolation.
- Shared dashboard layout.
- Seed data.

Exit criteria:

- Empat role dapat login.
- Dashboard sesuai role dapat diakses.
- Database terhubung.
- Akses lintas role dan tenant ditolak.

## 38.2 Phase 2 — Core Business Modules

Deliverables:

- Company management.
- Farmer management.
- Field officer assignment.
- Supplier management.
- Contract farming.
- Crop plan.
- Farm monitoring.
- Product catalog.
- Inventory.
- Escrow account.

Exit criteria:

- Kontrak dapat dibuat, disetujui, dan diaktifkan.
- Petani dapat mengirim laporan.
- Petugas dapat memverifikasi laporan.
- Kios dapat mengelola stok.

## 38.3 Phase 3 — Agentic AI and Approval

Deliverables:

- Gemini integration.
- Vercel AI SDK.
- Tool registry.
- Agent orchestrator.
- Weather integration.
- Context builder.
- Procurement planning.
- Supplier comparison.
- Human approval.
- Persistent agent state.
- AI Command Center.

Exit criteria:

- AI dapat melakukan tool calling nyata.
- AI dapat menyusun dan menyesuaikan rekomendasi.
- AI berhenti sebelum tindakan kritis.
- Petugas dapat menyetujui atau meminta revisi.
- Workflow dapat dilanjutkan setelah approval.

## 38.4 Phase 4 — Transaction Execution

Deliverables:

- Escrow reservation.
- Inventory reservation.
- Purchase order.
- Supplier confirmation.
- Digital voucher.
- Voucher validation.
- Receipt confirmation.
- Virtual settlement.
- Notification.
- Audit trail.

Exit criteria:

- Seluruh alur pengadaan dapat berjalan end-to-end.
- Saldo dan stok konsisten.
- Voucher tidak dapat digunakan dua kali.
- Transaksi ganda dapat dicegah.

## 38.5 Phase 5 — Testing and Competition Preparation

Deliverables:

- Unit testing.
- Integration testing.
- End-to-end testing.
- Security testing.
- Responsive testing.
- UI/UX refinement.
- Deployment.
- Demo dataset.
- README.
- Technical documentation.
- Proposal.
- Poster.
- Demo video.
- Presentation material.

Exit criteria:

- Seluruh acceptance criteria P0 terpenuhi.
- Deployment dapat diakses.
- Akun demo dapat digunakan.
- Alur demonstrasi berjalan konsisten.
- Dokumen dan materi kompetisi siap dikumpulkan.

---

# 39. TEAM DEVELOPMENT WORKFLOW

## 39.1 Repository Strategy

Repository utama:

agrinara

Branch utama:

main

Pengembangan dilakukan menggunakan feature branch.

Contoh:

- feature/authentication.
- feature/company-dashboard.
- feature/officer-dashboard.
- feature/farmer-dashboard.
- feature/supplier-dashboard.
- feature/contract-management.
- feature/escrow-ledger.
- feature/agent-orchestrator.
- feature/procurement.
- feature/voucher-system.

## 39.2 Git Workflow

1. Anggota tim mengambil perubahan terbaru dari main.
2. Anggota membuat feature branch.
3. Anggota mengerjakan fitur.
4. Anggota menjalankan pengujian lokal.
5. Anggota melakukan commit.
6. Anggota melakukan push.
7. Anggota membuat pull request.
8. Anggota lain melakukan code review.
9. Konflik dan temuan review diselesaikan.
10. Pull request digabungkan ke main.
11. Deployment diperiksa.

## 39.3 Commit Convention

- feat: fitur baru.
- fix: perbaikan bug.
- refactor: perubahan struktur kode.
- style: perubahan styling atau formatting.
- docs: perubahan dokumentasi.
- test: penambahan pengujian.
- chore: perubahan konfigurasi.

## 39.4 Pull Request Requirements

Setiap pull request minimal menjelaskan:

- Summary.
- Changes.
- Reason.
- Testing.
- Related feature.
- Screenshot apabila terdapat perubahan UI.
- Database migration apabila diperlukan.

## 39.5 Suggested Team Allocation

Untuk tim empat anggota, pembagian awal dapat menggunakan dua frontend developer dan dua backend developer.

| Role | Responsibility |
|---|---|
| Frontend Developer 1 | Public website, authentication UI, Company Dashboard |
| Frontend Developer 2 | Field Officer, Farmer, Supplier Dashboard |
| Backend Developer 1 | Authentication, database, RBAC, contract, monitoring, escrow |
| Backend Developer 2 | Agentic AI, approval, procurement, inventory, voucher, settlement |

Pembagian tersebut merupakan pembagian tanggung jawab awal. Beban kerja perlu dievaluasi berdasarkan kompleksitas fitur dan kemampuan anggota. Integrasi, testing, dokumentasi, serta penyelesaian UI dan backend menjadi tanggung jawab bersama.

---

# 40. DEPLOYMENT REQUIREMENTS

## 40.1 Deployment Platform

AgriNara menggunakan Vercel sebagai deployment platform utama.

Supabase digunakan untuk PostgreSQL, authentication, dan storage.

## 40.2 Deployment Workflow

1. Repository dihubungkan ke Vercel.
2. Environment variables dikonfigurasi.
3. Database migration dijalankan secara terkontrol.
4. Aplikasi dibangun.
5. Deployment dilakukan.
6. Smoke test dijalankan.
7. Akun demo diperiksa.
8. Alur AI Agent diperiksa.
9. Alur transaksi diperiksa.

## 40.3 Serverless Considerations

- Menggunakan database connection pooling.
- Tidak menyimpan agent state hanya dalam memory.
- Tidak mempertahankan request selama menunggu persetujuan manusia.
- Membatasi jumlah langkah dan durasi AI.
- Menyimpan workflow state pada PostgreSQL.
- Melanjutkan workflow melalui event atau request berikutnya.
- Menggunakan scheduler eksternal atau Vercel Cron apabila diperlukan.
- Menangani retry secara idempotent.

## 40.4 Deployment Validation

Hal yang wajib diuji:

- Supabase database connectivity.
- Drizzle transaction behavior.
- Connection pooling.
- Gemini API availability.
- AI tool execution duration.
- File upload.
- Authentication session.
- Voucher generation.
- Serverless execution limits.
- Scheduler availability.
- Environment variable configuration.

Batas layanan dan biaya penggunaan Vercel, Supabase, serta Gemini perlu diverifikasi sebelum deployment final. Penggunaan free tier tidak dianggap sebagai jaminan biaya operasional nol.

---

# 41. RISKS AND MITIGATION

| Risk | Impact | Mitigation |
|---|---|---|
| Scope terlalu luas | Development tidak selesai | Prioritaskan P0 dan satu alur end-to-end |
| Masalah bisnis belum tervalidasi | Solusi kurang relevan | Riset literatur dan wawancara |
| AI memberikan rekomendasi tidak tepat | Risiko operasional | Validated crop rules dan human approval |
| AI terlihat seperti workflow statis | Nilai agentic kurang kuat | Dynamic tool selection dan adaptive planning |
| Gemini API gagal | Workflow terhenti | Retry terbatas dan persistent state |
| Weather API gagal | Analisis tidak lengkap | Tampilkan data unavailable dan minta pemeriksaan |
| Saldo tidak konsisten | Kesalahan pencatatan modal | Atomic transaction dan ledger constraints |
| Stok tidak konsisten | Pesanan tidak dapat dipenuhi | Stock reservation dan concurrency control |
| Voucher digunakan ganda | Transaksi tidak valid | Atomic redemption dan unique constraints |
| Kebocoran data tenant | Risiko keamanan | Tenant isolation dan authorization testing |
| Approval tidak valid | Tindakan tanpa kewenangan | Approval gateway dan version binding |
| Deployment timeout | AI gagal menyelesaikan tugas | Bounded execution dan persistent workflow |
| Biaya AI meningkat | Biaya operasional | Token limits dan usage monitoring |
| Data agronomi belum tervalidasi | Rekomendasi berisiko | Gunakan referensi dan validasi tenaga ahli |
| Escrow disalahartikan | Risiko legal dan komunikasi | Label simulated escrow secara jelas |
| Tim mengalami konflik integrasi | Keterlambatan development | API contract, feature branch, code review |
| Kios tidak memenuhi pesanan | Pengadaan tertunda | Alternative supplier dan release reservation |

---

# 42. FUTURE DEVELOPMENT

Pengembangan AgriNara setelah MVP dapat mencakup:

1. Dukungan berbagai komoditas.
2. Pengelolaan kemitraan dalam skala lebih besar.
3. Prediksi hasil panen.
4. Advanced agricultural risk analysis.
5. Integrasi perangkat IoT.
6. Integrasi sistem ERP perusahaan.
7. Integrasi logistik.
8. Integrasi pembayaran melalui penyedia berizin.
9. Subscription management.
10. Mobile application.
11. Advanced supplier performance analytics.
12. AI Assistant berbasis percakapan.
13. Multi-agent system apabila diperlukan.
14. Advanced sustainability reporting.

Pengembangan pembayaran dan escrow sungguhan membutuhkan evaluasi legal, keamanan, perizinan, dan kerja sama dengan penyedia layanan keuangan yang sesuai.

---

# 43. COMPETITION ALIGNMENT

## 43.1 AI and Human Collaboration

AgriNara menerapkan kolaborasi manusia dan AI melalui pembagian tanggung jawab yang jelas.

AI bertanggung jawab terhadap analisis data, perencanaan, pemilihan tools, evaluasi alternatif, dan eksekusi yang telah diotorisasi.

Manusia bertanggung jawab terhadap verifikasi kondisi, penilaian rekomendasi, persetujuan, serta pengawasan tindakan kritis.

## 43.2 Agentic AI Capability

Kemampuan agentic ditunjukkan melalui:

- Goal-oriented workflow.
- Context gathering.
- Task decomposition.
- Dynamic tool calling.
- Adaptive planning.
- Human approval.
- Action execution.
- Persistent state.
- Result validation.

## 43.3 Technical Functionality

AgriNara memiliki workflow yang menghubungkan frontend, backend, database, AI, external API, dan empat role pengguna.

Keberhasilan teknis ditunjukkan melalui perubahan data yang benar-benar terjadi, bukan hanya tampilan antarmuka.

## 43.4 Problem and Solution

AgriNara berfokus pada pengelolaan modal dan pelaksanaan kontrak tani dengan perusahaan pangan sebagai primary customer.

Solusi dirancang untuk mengurangi fragmentasi proses monitoring, pengadaan, dan pencatatan modal.

## 43.5 Impact and Sustainability

Potensi dampak AgriNara meliputi:

- Peningkatan transparansi modal.
- Efisiensi koordinasi kemitraan.
- Pengadaan yang lebih terstruktur.
- Dukungan pengambilan keputusan.
- Peningkatan keterlacakan aktivitas.
- Peluang pengembangan ekosistem pertanian digital.

Dampak tersebut merupakan manfaat yang diharapkan dan belum dianggap sebagai hasil empiris sebelum dilakukan pengujian lapangan.

---

# 44. DEFINITION OF DONE

AgriNara dinyatakan memenuhi kebutuhan MVP apabila:

1. Public website dapat diakses.
2. Empat role dapat login.
3. Setiap role memiliki dashboard yang berfungsi.
4. Role dan tenant isolation berjalan.
5. Kontrak dapat dibuat, disetujui, dan diaktifkan.
6. Modal virtual dapat dialokasikan.
7. Petugas dapat ditugaskan kepada petani.
8. Petani dapat mengirim laporan.
9. Petugas dapat memverifikasi laporan.
10. Kios dapat mengelola katalog dan stok.
11. AI Agent dapat menerima trigger.
12. AI Agent dapat melakukan tool calling aktual.
13. AI dapat mengakses data cuaca.
14. AI dapat membandingkan alternatif pengadaan.
15. AI dapat menyesuaikan rencana berdasarkan perubahan kondisi.
16. AI dapat menghasilkan rekomendasi terstruktur.
17. AI berhenti sebelum tindakan kritis.
18. Petugas dapat menyetujui, menolak, dan meminta revisi.
19. Workflow dapat dilanjutkan setelah persetujuan.
20. Sistem dapat mereservasi saldo dan stok.
21. Purchase order dapat dibuat.
22. Kios dapat mengonfirmasi pesanan.
23. Voucher dapat diterbitkan.
24. Voucher dapat divalidasi.
25. Petani dapat mengonfirmasi penerimaan.
26. Settlement virtual dapat diselesaikan.
27. Saldo dan stok tetap konsisten.
28. Penggunaan voucher ganda dapat dicegah.
29. Aktivitas AI dan tindakan kritis tercatat.
30. Alur utama dapat dijalankan pada deployment.
31. Tampilan responsif dan dapat digunakan.
32. Seluruh acceptance criteria P0 lulus pengujian.
33. README dan dokumentasi teknis tersedia.
34. Akun serta data demo tersedia.
35. Materi demonstrasi kompetisi siap digunakan.

---

# 45. ASSUMPTIONS AND OPEN DECISIONS

## 45.1 Assumptions

- Perusahaan pangan merupakan pelanggan utama.
- Petugas lapangan merupakan pihak yang ditunjuk perusahaan.
- Petani memperoleh dukungan modal melalui kontrak.
- Kios merupakan mitra eksternal perusahaan.
- Pengadaan dilakukan dalam bentuk barang.
- Modal pada MVP bersifat virtual.
- Rencana budidaya berasal dari sumber yang dapat divalidasi.
- Data demonstrasi menggunakan data sintetis.
- Satu AI Agent cukup untuk workflow utama.
- Next.js Full Stack digunakan sebagai fondasi aplikasi.
- Drizzle ORM digunakan sebagai database ORM.

## 45.2 Open Decisions

Keputusan yang masih membutuhkan validasi:

| Item | Status |
|---|---|
| Model Gemini yang digunakan | Perlu technical validation |
| Versi framework dan dependencies | Ditentukan saat project initialization |
| Rencana budidaya cabai | Perlu sumber agronomi tervalidasi |
| Bobot supplier scoring | Konfigurasi awal, perlu evaluasi |
| Masa berlaku voucher | Perlu penetapan business policy |
| Masa berlaku approval | Perlu penetapan business policy |
| Batas kewenangan petugas | Ditentukan perusahaan |
| Harga subscription | Perlu market validation |
| Final brand identity | Perlu eksplorasi UI/UX |
| Scheduler | Perlu deployment validation |
| Database schema final | Perlu ERD dan migration review |
| API request dan response schema final | Perlu technical specification |
| Pembagian tugas anggota | Perlu kesepakatan tim |
| Validasi legal untuk real escrow | Di luar scope MVP |

---

# 46. GLOSSARY

| Term | Definition |
|---|---|
| Contract Farming | Kemitraan pertanian berdasarkan kesepakatan antara perusahaan dan petani. |
| Agentic AI | AI yang mampu merencanakan, menggunakan tools, dan menjalankan tindakan untuk mencapai tujuan. |
| Embedded AI | AI yang terintegrasi langsung dalam workflow aplikasi. |
| Human-in-the-Loop | Mekanisme keterlibatan manusia dalam verifikasi dan persetujuan tindakan AI. |
| Escrow Guard | Mekanisme pengawasan dan pengendalian penggunaan modal. |
| Simulated Escrow | Pencatatan saldo virtual tanpa penyimpanan atau transfer dana riil. |
| Available Balance | Saldo yang masih tersedia untuk pengadaan. |
| Reserved Balance | Saldo yang telah dialokasikan untuk pesanan tetapi belum diselesaikan. |
| Disbursed Balance | Saldo yang telah digunakan pada transaksi yang selesai. |
| Returned Balance | Sisa modal yang telah ditutup atau dikembalikan secara virtual. |
| Procurement Request | Draft permintaan pengadaan kebutuhan budidaya. |
| Purchase Order | Pesanan resmi kepada kios berdasarkan persetujuan. |
| Digital Voucher | Bukti otorisasi pengambilan barang. |
| Settlement | Penyelesaian pencatatan transaksi virtual. |
| Tool Calling | Pemanggilan fungsi atau layanan oleh AI untuk memperoleh data atau menjalankan tindakan. |
| Agent Run | Satu rangkaian workflow AI Agent. |
| Audit Trail | Riwayat aktivitas yang dapat ditelusuri. |
| RBAC | Pengaturan hak akses berdasarkan role. |
| Multi-Tenancy | Arsitektur yang mendukung beberapa perusahaan dengan isolasi data. |
| Idempotency | Mekanisme untuk mencegah efek transaksi ganda ketika request diulang. |
| Atomic Transaction | Transaksi yang seluruh operasinya berhasil bersama atau dibatalkan seluruhnya. |
| MVP | Versi minimum produk yang memiliki fungsi utama dan dapat diuji. |

---

# 47. CONCLUSION

AgriNara merupakan platform B2B SaaS berbasis Agentic AI yang dirancang untuk membantu perusahaan pangan menjalankan kemitraan kontrak tani secara terintegrasi.

Melalui pengelolaan kontrak, monitoring budidaya, Escrow Guard, otomatisasi pengadaan, Human-in-the-Loop, dan digital voucher, AgriNara menghubungkan perusahaan pangan, petugas lapangan, petani, serta kios tani dalam satu workflow operasional.

AI Agent tidak hanya memberikan rekomendasi, tetapi juga melakukan pengumpulan konteks, penggunaan tools, evaluasi alternatif, perencanaan pengadaan, dan eksekusi tindakan yang telah memperoleh persetujuan manusia.

AgriNara menggunakan Next.js Full Stack, TypeScript, Drizzle ORM, Supabase, Google Gemini, dan Vercel sebagai fondasi teknologi. Arsitektur Modular Monolith dipilih untuk mendukung pengembangan yang terstruktur, efisien, dan dapat dikembangkan lebih lanjut.

Fokus utama MVP adalah membuktikan satu siklus lengkap kolaborasi manusia dan AI, mulai dari kontrak tani, pelaporan budidaya, analisis AI, persetujuan pengadaan, reservasi modal, pembuatan pesanan, penerbitan voucher, hingga penyelesaian transaksi virtual.

Dokumen PRD ini menjadi acuan pengembangan produk, perancangan UI/UX, penyusunan ERD, implementasi database, pengembangan API, pengujian sistem, dan persiapan demonstrasi AgriNara.
