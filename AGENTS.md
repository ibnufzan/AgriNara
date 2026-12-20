# AgriNara

## Panduan proyek

- Gunakan `docs/prd.md` untuk keputusan produk dan `docs/build.md` untuk
  panduan implementasi. Ikuti lingkup tahap yang diminta pemilik proyek.
- Firman mengelola website publik, dashboard perusahaan, backend, database,
  dan integrasi sistem. Sarip mengelola dashboard petugas, petani, dan kios
  beserta integrasi API. Ibnu mengelola agen AI, tools, dan persetujuan.
- Gunakan Bahasa Indonesia untuk UI, format rupiah untuk nilai uang, dan
  Asia/Jakarta untuk waktu operasional. Beri label simulasi pada data contoh.
- Tulis TypeScript dan JSX dengan indentasi dua spasi. Targetkan lebar
  80 karakter. Pecah properti, ekspresi, dan teks panjang agar mudah dibaca.
- Tempatkan endpoint di `src/app/api/v1`. Verifikasi sesi, peran, organisasi,
  dan penugasan di server. Pisahkan aturan bisnis dari akses data Drizzle.
- Jaga rahasia di lingkungan server. Perubahan saldo dan stok harus atomik.
  Tindakan kritis agen memerlukan persetujuan manusia yang sah.

## Pemeriksaan perubahan

- Jalankan `npm run lint`, `npm run typecheck`, dan `npm run build`.
  Untuk perubahan UI, periksa desktop, ponsel, dan navigasi keyboard.
- Periksa diff sebelum commit. Gunakan pesan commit dalam bahasa Inggris
  dan ikuti instruksi pengguna untuk tujuan push tiap tahap.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
