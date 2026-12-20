# Integrasi AgriNara

## Akses API

Endpoint berada di bawah `/api/v1`. Kirim JSON pada permintaan yang mengubah
data. Gunakan sesi Supabase yang disimpan oleh aplikasi. Endpoint admin dan
petugas menerima `companyId` dari URL lalu memeriksa keanggotaan di server.
Gunakan `role=officer`, `role=farmer`, atau `role=supplier` jika sesuai.
Endpoint admin menggunakan `role=admin` secara default. Angka rupiah yang
berasal dari kolom BIGINT dikirim sebagai string desimal.

Kirim `email` dan `password` sebagai JSON ke `POST /api/v1/auth/login`.
Respons sukses menyimpan sesi di cookie dan mengembalikan
`data.destination` dengan nilai `/workspace`. Gunakan cookie sesi yang sama
untuk membuka ruang kerja atau memanggil `GET /api/v1/auth/me`.

| Alur | Endpoint yang tersedia |
| --- | --- |
| Sesi | `POST /auth/login`, `GET /auth/me`, `POST /auth/register/company`, `POST /auth/register/supplier`, `POST /auth/accept-invitation` |
| Perusahaan | `GET /companies/current/dashboard`, `POST /companies/current/invitations`, `GET /partners`, `POST /partners/:action` |
| Kontrak | `GET/POST /contracts`, `GET/PATCH /contracts/:id`, `POST /contracts/:id/:action` |
| Rencana dan amendment | `GET /contracts/:id/crop-plan`, `GET/POST /contracts/:id/amendments`, `POST /contract-amendments/:id/:action` |
| Monitoring | `GET/POST /farm-reports`, `GET/PATCH /farm-reports/:id`, `POST /farm-reports/:id/:action` |
| Kios dan persediaan | `POST /company-suppliers`, `POST /company-suppliers/:id/approve`, `POST /company-suppliers/:id/deactivate`, `GET/POST /products`, `PATCH /products/:id`, `GET /inventories`, `POST /inventories/:id/adjust` |
| Pengadaan | `GET/POST /procurement-requests`, `GET /approvals`, `POST /approvals/:id/:action` |
| Pesanan | `GET /orders`, `GET /orders/:id`, `POST /orders/:id/:action` |
| Voucher | `GET /vouchers`, `POST /vouchers/:orderId/handover`, `POST /vouchers/:orderId/confirm-receipt` |
| Settlement | `GET /settlements`, `GET /settlements/:orderId` |
| Escrow | `GET /escrow/summary`, `GET /escrow/accounts`, `GET /escrow/accounts/:id/transactions` |
| Audit | `GET /audit-logs` |
| Notifikasi | `GET /notifications`, `POST /notifications/:id/read`, `POST /notifications/read-all` |

## Pengadaan dan persetujuan

1. Petani membuat laporan, lalu mengirimnya dengan aksi `submit`.
2. Petugas yang ditugaskan memutuskan laporan dengan aksi `verify`, `reject`,
   atau `request-revision`. Keputusan menyertakan `notes`.
3. Petugas dapat mengajukan kebutuhan menggunakan `contractId`, `reportId`,
   `supplierId`, `rationale`, dan `items`. Setiap item API berisi
   `productId` dan `quantity`. Formulir pengajuan saat ini menerima satu
   produk per pengajuan.
4. Petugas menyetujui, menolak, atau meminta revisi. Keputusan memerlukan
   `version` dan `reason`. Versi berasal dari pengajuan yang dibaca kembali.
   Persetujuan memeriksa hak petugas, batas persetujuan, harga, stok, saldo,
   kontrak aktif, dan kemitraan kios dalam satu transaksi.
5. Kios mengonfirmasi, menyiapkan, lalu menandai pesanan siap diambil.
   Kode voucher terlihat oleh petani. Kios harus memasukkan kode tersebut
   saat penyerahan. Kode berlaku tujuh hari setelah pesanan dikonfirmasi.
6. Konfirmasi penerimaan dari petani menyelesaikan transaksi virtual.
   Penolakan kios atau pembatalan sebelum penyerahan mengembalikan reservasi.

Orkestrator AI dapat membaca konteks melalui layer layanan dan repositori
seperti `records`, `reportDetail`, `procurementOptions` dan `fieldWeather`.
Akun dan cakupan harus berasal dari konteks tepercaya. Hasil AI perlu
divalidasi sebelum dibuat sebagai pengajuan. Keputusan petugas memakai
alur persetujuan yang sama. Pengujian tahap ini mencakup alur pengajuan
manual. Orkestrasi Gemini dan peta kemitraan
masih tercantum sebagai pekerjaan lanjutan.

## Aktivasi petugas dan petani

Panggil `POST /companies/current/invitations?companyId=<id>` dengan `role`
(`FIELD_OFFICER` atau `FARMER`), `email`, dan `fullName`. Untuk petani,
sertakan `address`. Sistem menyiapkan hubungan workspace berstatus tertunda
dan mengirim tautan sekali pakai ke penerima. Respons memuat `id` dan
`sent`. Untuk mengirim ulang, kirim `resendId` ke endpoint yang sama.
Tautan baru berlaku 24 jam dan membatalkan tautan sebelumnya.

`POST /auth/accept-invitation` menerima `token` dan kata sandi pertama untuk
akun baru. Untuk akun aktif yang mengonfirmasi workspace tambahan, kirim
`token` setelah masuk dengan email tujuan.

Penonaktifan kemitraan petani menunggu kontrak berjalan diselesaikan agar
akses penerimaan barang dan penyelesaian saldo tetap tersedia.

## Foto laporan

- Unggah satu file dengan `POST /farm-reports/:id/attachments?role=farmer`.
  Gunakan `multipart/form-data` dan nama field `file`.
- Petani dapat mengunggah JPEG, PNG, atau WebP hingga 3 MB per file dan
  maksimal lima foto pada laporan yang masih bisa diedit.
- `GET /farm-reports/:id` memuat metadata lampiran untuk pengguna yang
  berhak melihatnya. Foto dari draf hanya dapat dibuka oleh pemilik laporan.
- `GET /farm-reports/:id/attachments/:attachmentId` mengembalikan tautan
  5 menit setelah memeriksa akses laporan. Tambahkan `view=1` untuk membuka
  tautan dari browser.
- Server mengunggah dan menandatangani URL dengan `SUPABASE_SECRET_KEY`.
  Jangan berikan key ini ke browser.
