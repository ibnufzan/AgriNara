# AgriNara

**Platform Kemitraan Kontrak Tani & Escrow Guard Berbasis Agentic AI**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-0b3d2c?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-0b3d2c?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-0b3d2c?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0b3d2c?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-PostgreSQL-0b3d2c)](https://orm.drizzle.team/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_Storage-0b3d2c?logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Agentic_AI-Google_Gemini-0b3d2c?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![PWA](https://img.shields.io/badge/PWA-Web_Push_&_QR-0b3d2c)](#pwa--notifikasi-push)

AgriNara adalah platform B2B SaaS untuk mengelola kemitraan *contract farming* secara terintegrasi antara **Perusahaan Pangan**, **Petugas Lapangan**, **Petani Mitra**, dan **Kios Tani**. Platform ini menggabungkan manajemen kontrak budidaya, pencatatan alokasi modal virtual (**Escrow Guard**), monitoring lahan & cuaca, distribusi sarana produksi lewat **Voucher QR Digital**, serta **Embedded Agentic AI** dengan mekanisme persetujuan manusia (**Human-in-the-Loop**).

---

## Daftar Isi

- [Mengapa AgriNara?](#mengapa-agrinara)
- [Fitur Utama per Peran](#fitur-utama-per-peran)
- [Alur Kerja Sistem](#alur-kerja-sistem)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Variabel Lingkungan (.env)](#variabel-lingkungan-env)
- [Konfigurasi Supabase Auth & Storage](#konfigurasi-supabase-auth--storage)
- [Akun Demo](#akun-demo)
- [Skrip & Pengujian](#skrip--pengujian)
- [PWA & Notifikasi Push](#pwa--notifikasi-push)
- [Panduan Deployment](#panduan-deployment)
- [Dokumentasi Lanjutan](#dokumentasi-lanjutan)
- [Tim Pengembang](#tim-pengembang)

---

## Mengapa AgriNara?

Pengelolaan kemitraan tani konvensional sering terpecah di berbagai catatan manual: alokasi modal sulit ditelusuri, keterlambatan pengadaan pupuk/pestisida mengganggu jadwal panen, dan koordinasi antara pabrik, petugas lapangan, petani, serta kios tidak tercatat dalam satu sumber kebenaran.

AgriNara menyatukan seluruh alur tersebut melalui empat pilar utama:

1. **Digital Contract Farming** — Pembuatan kontrak budidaya, rencana tanam, amandemen, serta target panen berbasis lahan terverifikasi.
2. **Escrow Guard (Simulasi Modal Virtual)** — Pencatatan saldo alokasi modal, pencadangan (*reserve*), penyaluran (*disburse*), dan pengembalian (*return*) secara atomik dalam transaksi database sehingga saldo tidak pernah negatif. *(Catatan: mekanisme ini berupa pencatatan ledger virtual, bukan pemrosesan dana/transfer perbankan nyata.)*
3. **Embedded Agentic AI + Human-in-the-Loop (HITL)** — Agen berbasis Google Gemini menganalisis laporan kebun terverifikasi, prakiraan cuaca Open-Meteo, saldo escrow, dan skor kios (harga, stok, jarak Haversine) untuk menyusun draf pengadaan. Eksekusi finansial dan penerbitan pesanan **diblokir di fase planning** dan hanya berjalan setelah disetujui petugas lapangan.
4. **Digital Voucher QR & Jejak Audit** — Penyerahan sarana produksi di kios diverifikasi menggunakan QR code sekali pakai, diikuti konfirmasi penerimaan oleh petani dan penyelesaian transaksi virtual (*settlement*) yang tercatat penuh di log audit.

---

## Fitur Utama per Peran

### 1. Dashboard Perusahaan (`/company/[companyId]`)
- **Ringkasan Eksekutif:** KPI kontrak aktif, mitra, modal virtual, grafik fase budidaya, tren penggunaan modal, peta sebaran lahan interaktif (OpenStreetMap & Satelit), pengadaan aktif, dan ringkasan *Insight AI*.
- **Kontrak Kemitraan:** Pembuatan kontrak baru, rencana tanam, pengiriman ke petani, aktivasi, amandemen, hingga penutupan kontrak.
- **Manajemen Mitra:** Pengelolaan Petani Mitra, Petugas Lapangan (penugasan lahan & batas persetujuan), Kios Mitra, dan pengiriman tautan aktivasi.
- **Monitoring & Pengadaan:** Pemantauan laporan kebun, foto lapangan, prakiraan cuaca per lahan, dan pelacakan siklus pengadaan.
- **Modal Kemitraan (Escrow Guard):** Rincian rekening modal per kontrak dan riwayat ledger transaksi.
- **AI Command Center:** Pemicu analisis AI manual per kontrak, daftar rekomendasi, status state machine, dan inspeksi jejak *tool calls* tersanitasi.
- **Laporan & Analitik:** Filter periode & cakupan lahan, donut realisasi modal, grafik progres budidaya per fase, ekspor CSV per kategori, dan cetak PDF.

### 2. Dashboard Petugas Lapangan (`/officer/[companyId]`)
- **Petani Binaan & Monitoring:** Pemantauan khusus petani dalam cakupan penugasan, peta lokasi kebun, dan jadwal inspeksi lapangan.
- **Verifikasi Laporan Budidaya:** Tinjau foto & catatan petani lalu putuskan *Verifikasi*, *Minta Revisi*, atau *Tolak* (verifikasi otomatis memicu analisis Agentic AI).
- **Persetujuan Pengadaan (HITL):** Evaluasi draf pengadaan dari AI lengkap dengan rasional dan alternatif kios sebelum menyetujui, meminta revisi, atau menolak.
- **Insight AI & Riwayat:** Daftar rekomendasi AI khusus lahan binaan, opsi jalankan ulang (*retry*) dengan catatan revisi, dan log aktivitas.

### 3. Dashboard Petani Mitra (`/farmer/dashboard`)
- **Beranda & Pemilih Lahan:** Ringkasan kontrak aktif, progres fase budidaya, prakiraan cuaca 5 hari, rekomendasi AI, dan status modal virtual.
- **Kontrak & Budidaya:** Persetujuan/penolakan kontrak baru, jadwal fase budidaya, dan pencatatan panen.
- **Laporan Budidaya:** Kirim dan perbarui laporan perkembangan tanaman beserta unggah foto kondisi kebun ke penyimpanan privat.
- **Voucher Digital:** Tampilkan QR code & kode UUID voucher untuk ditukar di kios mitra, lalu konfirmasi penerimaan barang.

### 4. Dashboard Kios Tani (`/supplier/dashboard`)
- **Katalog & Persediaan:** Kelola produk sarana produksi, harga satuan IDR, stok tersedia, stok tercadang, dan peringatan stok menipis.
- **Manajemen Pesanan:** Konfirmasi/tolak pesanan masuk, tandai sedang disiapkan, hingga *Siap Diambil* (otomatis menerbitkan voucher petani).
- **Validasi Voucher QR:** Pemindaian QR langsung lewat kamera (`jsQR`), unggah gambar QR, atau input kode manual untuk serah terima barang.
- **Penyelesaian Pembayaran (Settlement):** Rekap penyelesaian transaksi virtual dan riwayat serah terima.

---

## Alur Kerja Sistem

```mermaid
flowchart LR
  A["Perusahaan buat & aktifkan kontrak"] --> B["Petani kirim laporan & foto kebun"]
  B --> C["Petugas verifikasi laporan"]
  C --> D["Agentic AI analisis cuaca, saldo & skor kios"]
  D --> E["Petugas setujui draf pengadaan (HITL)"]
  E --> F["Kios konfirmasi & siapkan pesanan"]
  F --> G["Petani tukar QR Voucher di kios"]
  G --> H["Konfirmasi terima & settlement virtual"]
```

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
| --- | --- |
| **Framework & UI** | Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5.9, Tailwind CSS v4, Motion, Lucide React |
| **Database & ORM** | PostgreSQL (Supabase), Drizzle ORM, `postgres` driver, Row Level Security (RLS) |
| **Autentikasi & Media** | Supabase Auth (`@supabase/ssr`, verifikasi JWKS lokal), Supabase Storage (bucket privat) |
| **Agentic AI** | Vercel AI SDK v7 (`ai`), `@ai-sdk/google` (Google Gemini), FSM persisten di PostgreSQL |
| **Peta, Cuaca & QR** | Leaflet (OpenStreetMap & Esri Satellite), Open-Meteo API, `qrcode`, `jsqr` |
| **PWA & Notifikasi** | Web App Manifest (`manifest.ts`), Service Worker (`public/sw.js`), Web Push (`web-push` + VAPID) |
| **Validasi & Email** | Zod v4, Resend (opsional untuk email aktivasi akun) |

---

## Struktur Proyek

```text
AgriNara/
├── drizzle/                    # Migrasi SQL Drizzle & snapshot metadata
├── docs/                       # PRD, panduan build, arsitektur AI, integrasi & deployment
├── public/
│   ├── icons/                  # Ikon PWA (192x192, 512x512, any & maskable)
│   ├── images/                 # Aset gambar publik terkompresi (WebP/JPEG)
│   └── sw.js                   # Service Worker (offline fallback & Web Push)
├── src/
│   ├── app/
│   │   ├── (public)/           # Landing page, Tentang, Privasi, Ketentuan, Workspace, Onboarding
│   │   ├── (auth)/             # Halaman Masuk, Daftar, Lupa/Reset Kata Sandi
│   │   ├── (dashboard)/        # 4 dashboard: company, officer, farmer, supplier
│   │   ├── api/v1/             # REST API handler (contracts, agent, push, notifications, cron, dll.)
│   │   ├── offline/            # Halaman fallback saat perangkat offline
│   │   ├── manifest.ts         # Web App Manifest Next.js
│   │   └── layout.tsx          # Root layout, viewport, metadata PWA
│   ├── components/             # Komponen bersama (brand logo, peta Leaflet, PWA/push, topbar)
│   ├── db/
│   │   ├── index.ts            # Koneksi pool PostgreSQL + Drizzle
│   │   └── schema/             # Skema tabel: identity, contracts, operations, agents, notifications
│   ├── features/               # Modul UI & data loader per peran (company, officer, farmer, supplier)
│   ├── server/
│   │   ├── agent/              # Orchestrator, context builder, guardrails, tools, HITL gateway
│   │   ├── auth/               # Session/JWKS, RBAC, provisioning, server actions
│   │   ├── repositories/       # Query domain terstruktur
│   │   ├── services/           # Logika bisnis (contracts, monitoring, procurement, web-push, cron)
│   │   └── read-cache.ts       # Server SWR read cache + scoped invalidation
│   └── proxy.ts                # Next.js 16 proxy untuk refresh sesi Supabase
├── tests/                      # Smoke tests HTTP, Supabase, aktivasi, dan guardrail AI
├── next.config.ts              # Konfigurasi Next.js, staleTimes, & security headers
└── vercel.json                 # Jadwal Cron Job produksi (monitoring, expire, reconcile)
```

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js 24** (`node -v`) dan **npm**
- Proyek **Supabase** (PostgreSQL + Auth + Storage)
- API key **Google AI Studio** (`GEMINI_API_KEY`) untuk fitur Agentic AI

### Langkah Instalasi

```sh
# 1. Clone repositori
git clone https://github.com/ibnufzan/AgriNara.git
cd AgriNara

# 2. Pasang dependensi
npm ci

# 3. Salin template environment dan lengkapi nilainya
cp .env.example .env

# 4. Jalankan migrasi database ke Supabase PostgreSQL
npm run db:migrate

# 5. Jalankan server pengembangan
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

> **Catatan operasional:** Seluruh waktu operasional memakai zona **Asia/Jakarta (WIB)** dan mata uang **IDR (Rupiah)**.

---

## Variabel Lingkungan (`.env`)

Salin [.env.example](.env.example) menjadi `.env` dan isi variabel berikut:

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Ya | URL aplikasi (lokal: `http://localhost:3000`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Ya | Publishable / anon key Supabase |
| `SUPABASE_SECRET_KEY` | Ya | Service role / secret key server Supabase (Storage & Auth Admin) |
| `DATABASE_URL` | Ya | Connection string PostgreSQL runtime (transaction pooler, `prepare: false`) |
| `DIRECT_DATABASE_URL` | Ya | Connection string langsung / session pooler untuk `drizzle-kit migrate` |
| `GEMINI_API_KEY` | Ya (AI) | API key Google Gemini (server-side only) |
| `GEMINI_MODEL` | Ya (AI) | ID model Gemini aktif (contoh: `gemini-3.5-flash-lite`) |
| `CRON_SECRET` | Ya (Cron) | Secret acak untuk autentikasi endpoint `/api/v1/internal/cron/*` |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Ya (Push) | Kunci publik VAPID untuk Web Push Notification |
| `VAPID_PRIVATE_KEY` | Ya (Push) | Kunci privat VAPID (server-side only) |
| `VAPID_SUBJECT` | Opsional | Identitas kontak VAPID (default: `mailto:admin@agrinara.id`) |
| `RESEND_API_KEY` | Opsional | API key Resend untuk pengiriman email aktivasi akun mitra |
| `ACTIVATION_EMAIL_FROM` | Opsional | Alamat pengirim email pada domain terverifikasi di Resend |

Untuk membuat pasangan kunci VAPID baru:

```sh
npx web-push generate-vapid-keys
```

---

## Konfigurasi Supabase Auth & Storage

1. **Email Templates (Supabase Auth):**
   Aktifkan verifikasi email, atur **Site URL** ke URL aplikasi, dan arahkan templat berikut ke `/auth/confirm`:
   - **Confirm signup:** `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   - **Reset password:** `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
2. **Keamanan RLS:**
   Seluruh tabel di `src/db/schema/` mengaktifkan Row Level Security (RLS) tanpa akses langsung dari browser; seluruh akses data melewati server Next.js dengan validasi sesi, peran, dan isolasi tenant.
3. **Bucket Storage Privat:**
   Migrasi menyiapkan tiga bucket privat (`user-profile-photos`, `farm-report-photos`, `workspace-media`) untuk foto avatar, lampiran laporan kebun, dan media usaha (JPEG, PNG, WebP).

---

## Akun Demo

Tersedia modal **Akun Demo (1 klik)** pada halaman `/login` untuk menguji keempat peran secara langsung (kata sandi seluruh akun demo: `demo1234`):

| Peran | Nama / Entitas | Email |
| --- | --- | --- |
| **Perusahaan Pangan** | PT Pangan Nusantara (Nadia Pratama) | `ptpangannusantara@agrinara.com` |
| **Petugas Lapangan** | Budi Santoso | `petugas.pangannusantara@agrinara.com` |
| **Petani Mitra** | Siti Aminah | `petani.pangannusantara@agrinara.com` |
| **Kios Tani Mitra** | Kios Tani Makmur (Dian Kartika) | `kiostanimakmur@agrinara.com` |

---

## Skrip & Pengujian

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js (Turbopack) |
| `npm run build` | Membangun bundle produksi |
| `npm run start` | Menjalankan server produksi |
| `npm run lint` | Pemeriksaan ESLint seluruh proyek |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run db:generate` | Membuat file migrasi SQL baru dari skema Drizzle |
| `npm run db:migrate` | Menerapkan migrasi ke database PostgreSQL |
| `npm run test:agent` | Uji unit guardrail AI, sanitasi log, dan state machine (tanpa DB/API key) |
| `npm run test:smoke` | Uji HTTP smoke pada rute utama |
| `npm run test:supabase` | Uji integrasi database dalam transaksi yang di-rollback |
| `npm run test:activation` | Uji alur undangan & aktivasi akun |

---

## PWA & Notifikasi Push

- **Installable di Desktop, Android, & iOS:** Menyediakan `manifest.webmanifest`, ikon `any` + `maskable`, `apple-icon.png`, serta halaman `/offline` saat koneksi di area kebun terputus.
- **Caching Aman Multi-Role:** `public/sw.js` hanya menyimpan halaman `/offline` dan aset statis publik; endpoint `/api/*`, `/auth/*`, dan HTML dashboard tidak pernah di-cache agar aman saat berpindah akun.
- **Web Push Native (Gratis, Tanpa Pihak Ketiga):** Menggunakan standar VAPID yang tersimpan per perangkat di tabel `push_subscriptions`. Pengaturan aktif/nonaktif tersedia di halaman **Notifikasi** pada seluruh dashboard. *(Di iPhone/iPad iOS 16.4+, pasang terlebih dahulu melalui Safari → Bagikan → Tambah ke Layar Utama sebelum mengaktifkan push.)*

---

## Panduan Deployment

AgriNara siap di-deploy ke **Vercel** dengan database **Supabase**:

1. Hubungkan repositori GitHub ke Vercel (preset Next.js, branch `main`).
2. Tambahkan seluruh variabel pada bagian [Variabel Lingkungan](#variabel-lingkungan-env) ke Environment Variables Vercel (wajib HTTPS untuk PWA, kamera QR, dan Web Push).
3. Jalankan `npm run db:migrate` terhadap database produksi.
4. Jadwal cron otomatis di [vercel.json](vercel.json) akan menjalankan monitoring cuaca, kedaluwarsa voucher/undangan, dan rekonsiliasi workflow AI secara berkala.

Panduan rinci tersedia di [docs/deployment.md](docs/deployment.md).

---

## Dokumentasi Lanjutan

- [Product Requirements Document (PRD)](docs/prd.md)
- [Panduan Implementasi](docs/build.md)
- [Arsitektur & Alur Kerja Agentic AI](docs/ai-workflow.md)
- [Integrasi API](docs/integration.md)
- [Pembagian Modul Tim](docs/development.md)
- [Verifikasi & Deployment](docs/deployment.md)

---

## Tim Pengembang

- **Muhammad Firman Izzani** — Fullstack Engineer
- **Ibnu Ahmad Fauzan** — AI Engineer
- **Muhammad Syarif Hidayah** — Frontend Developer

---

## Lisensi

Proyek ini dirilis di bawah lisensi yang tercantum pada berkas [LICENSE](LICENSE).
