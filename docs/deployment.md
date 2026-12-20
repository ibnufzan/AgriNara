# Verifikasi dan deployment

## Jalankan pemeriksaan

Gunakan Node.js 24 dan isi `.env` sesuai README. Jalankan perintah berikut
secara berurutan agar hasil generasi tipe Next.js berasal dari build terkini.

```sh
npm ci
npm run lint
npm run build
npm run typecheck
npm run test:smoke
npm run test:supabase
npm run test:activation
```

Uji HTTP membuka port loopback sementara dan menutupnya setelah selesai.
Uji Supabase memakai `DATABASE_URL` dan membutuhkan schema yang sudah
dimigrasikan. Uji membuat perusahaan dan akun sintetis dalam transaksi yang
di-rollback, termasuk setelah pemeriksaan gagal. Uji tidak mengirim email.
Jalankan pada proyek pengembangan atau staging. Uji aktivasi memakai
pengganti pengiriman email dan Auth Admin. Uji pengiriman email ke alamat
yang Anda kendalikan setelah konfigurasi Resend siap.

## Konfigurasi Vercel dan Supabase

1. Hubungkan repo GitHub di Vercel. Gunakan preset Next.js dan branch `main`
   sebagai production branch. [Vercel Git](https://vercel.com/docs/git)
2. Isi `NEXT_PUBLIC_APP_URL` dengan URL deployment, lalu isi
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, dan
   `DATABASE_URL` pada lingkungan yang sesuai. Redeploy setelah konfigurasi
   berubah. [Vercel environment variables](https://vercel.com/docs/environment-variables)
3. Ambil koneksi runtime mode transaksi dari panel Connect Supabase.
   Backend memakai `prepare: false`. Untuk migrasi dari jaringan IPv4,
   gunakan pooler mode sesi pada `DIRECT_DATABASE_URL`. Jalankan migrasi
   sekali sebelum melepas build yang bergantung pada schema baru.
   [Supabase Postgres connections](https://supabase.com/docs/guides/database/connecting-to-postgres)
4. Setel Site URL dan redirect Supabase Auth untuk domain yang dipakai.
   Terapkan templat konfirmasi email dan reset kata sandi di README.
5. Tambahkan `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, dan
   `ACTIVATION_EMAIL_FROM` untuk email aktivasi.
6. Pada URL deployment, periksa halaman publik serta alur login dan pemulihan
   kata sandi dengan akun uji. Uji undangan sebagai petani dan petugas,
   persetujuan kontrak, verifikasi laporan, dan penyerahan pesanan.

## Skenario demo

Buat akun admin perusahaan dan kios pada proyek pengembangan. Buat satu akun
petani dan satu akun petugas lewat menu Mitra dan buka email aktivasi masing-masing.
Tambahkan lahan, tetapkan petugas
dan batas persetujuannya, lalu aktifkan kemitraan kios. Tambahkan satu
produk dengan stok cukup. Buat satu kontrak dan minta petani menerimanya.
Aktifkan kontrak, kirim laporan sebagai petani, lalu verifikasi sebagai
petugas. Ajukan dan setujui pengadaan. Proses pesanan di kios sampai voucher
diserahkan dan penerimaan dikonfirmasi petani. Periksa saldo dan jejak
audit sebagai admin perusahaan.

## Bucket media

Migrasi menyiapkan tiga bucket Supabase Storage privat. Folder mengikuti awalan
path objek dan muncul setelah file pertama disimpan.

| Bucket | Pola folder | Batas per file |
| --- | --- | --- |
| `user-profile-photos` | `users/<userId>/avatar/` | 2 MB |
| `farm-report-photos` | `<companyId>/<reportId>/` | 3 MB |
| `workspace-media` | `companies/<companyId>/logos/`, `suppliers/<supplierId>/profiles/`, `suppliers/<supplierId>/products/<productId>/` | 3 MB |

Bucket menerima JPEG, PNG, dan WebP. Uji integrasi laporan memakai pengganti
Storage sementara. Setelah memasang `SUPABASE_SECRET_KEY`, uji unggah foto
laporan dan buka tautannya dari dashboard pabrik. Bucket profil dan media usaha
disiapkan untuk modul profil dan katalog.
