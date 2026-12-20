# Pembagian modul AgriNara

- Firman memiliki landing page, dashboard perusahaan, API domain, database, dan integrasi sistem.
- Sarip memiliki antarmuka dan integrasi API di `src/app/(dashboard)/officer/`, `farmer/`, dan `supplier/`.
- Ibnu memiliki orkestrasi agen, tool calling, Human-in-the-Loop, dan integrasi AI di `src/server/agent/`.

Ketiga peran dashboard menggunakan API di `src/app/api/v1/`. Otorisasi dan aturan domain ditentukan di server. Rute dan payload baru mengikuti bagian 25 PRD.
