# AgriNara

Platform contract farming untuk perusahaan pangan, petugas lapangan, petani
mitra, dan kios. Gunakan Node.js 24.

```sh
npm ci
npm run dev
```

Buka http://localhost:3000.

## Supabase

Salin `.env.example` ke `.env`. Isi URL proyek Supabase, publishable key,
dan URL PostgreSQL. Gunakan koneksi runtime dengan mode transaksi jika perlu.
Untuk migrasi, gunakan koneksi langsung atau pooler sesi sebagai
`DIRECT_DATABASE_URL`.

Jalankan `npm run db:migrate` pada proyek Supabase yang ditujukan untuk aplikasi.
Schema `auth` disediakan oleh Supabase. Tabel aplikasi mengaktifkan RLS tanpa
kebijakan akses langsung dari browser. Backend menggunakan Drizzle.

Aktifkan verifikasi email dan atur Site URL ke URL aplikasi di Supabase Auth.
Sesuaikan templat Confirm signup dan Reset password agar tautannya menuju:

- Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
- Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`

## Email aktivasi akun

Isi `SUPABASE_SECRET_KEY` dengan secret key server Supabase, `RESEND_API_KEY`
dengan key pengiriman Resend, serta `ACTIVATION_EMAIL_FROM` dengan alamat
pengirim pada domain yang telah diverifikasi di Resend. Gunakan URL aplikasi yang
bisa diakses penerima sebagai `NEXT_PUBLIC_APP_URL`. Konfigurasi ini juga perlu
diisi pada lingkungan deployment yang mengirim email.

Admin membuat akun melalui halaman Mitra. Email aktivasi berlaku 24 jam.
Pengiriman ulang membatalkan tautan sebelumnya. Jika pengiriman gagal,
status akun tetap tertunda dan admin bisa mengirim ulang setelah satu menit.
Akun yang sudah memiliki peran yang sama masuk dengan kata sandi saat ini
untuk mengonfirmasi akses ke workspace baru.

- [PRD](docs/prd.md)
- [Panduan implementasi](docs/build.md)
- [Pembagian modul](docs/development.md)
- [Integrasi API](docs/integration.md)
- [Pengujian dan deployment](docs/deployment.md)
