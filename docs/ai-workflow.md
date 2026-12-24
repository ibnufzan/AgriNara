# Arsitektur & Alur Kerja Agentic AI AgriNara

AgriNara memakai pendekatan **Embedded Agentic AI** (Single Agent with Multiple Tools) berbasis **Google Gemini** melalui **Vercel AI SDK v7**. AI tidak berupa chatbot, melainkan terintegrasi langsung dalam alur bisnis *contract farming* dan **wajib melewati persetujuan manusia (Human-in-the-Loop)** sebelum menyentuh saldo escrow atau membuat pesanan.

## 1. Komponen Utama (`src/server/agent/`)

| Modul | Tanggung Jawab |
| --- | --- |
| `orchestrator.ts` | Menjalankan Gemini dengan `generateText()` dan `stopWhen: stepCountIs(8)`. Nama model dibaca dari `GEMINI_MODEL`. |
| `context-builder.ts` | Mengumpulkan konteks server terpercaya (kontrak, lahan, petani, rencana budidaya, escrow, laporan, cuaca Open-Meteo, 5 pengadaan terakhir). |
| `tool-registry.ts` | Mendaftarkan **hanya tool fase `planning`** ke Gemini. Tool eksekusi finansial/order tidak pernah diekspos pada fase planning. |
| `tools/types.ts` | Wrapper `executeWithAudit()` untuk validasi fase, pencatatan durasi, dan penyimpanan log tersanitasi ke `agent_tool_calls`. |
| `tools/read-tools.ts` | Tool baca data kontrak, progres kebun, rencana tanam, cuaca, saldo escrow, riwayat pengadaan, dan kebijakan perusahaan. |
| `tools/supplier-tools.ts` | Pencarian kios mitra aktif, cek stok, dan pembandingan kios deterministik (harga 40%, jarak Haversine 25%, kecukupan stok 25%, baseline 10%). |
| `tools/draft-tools.ts` | Membuat draft `procurement_requests` (`PENDING_APPROVAL`) lengkap dengan `draftHash` SHA-256, audit log, dan notifikasi ke petugas lapangan. |
| `guardrails.ts` | Blokir tool eksekusi di fase planning, isolasi tenant, pertahanan prompt injection (`<untrusted_data>`), redaksi log sensitif, dan kalkulator deterministik (`BigInt`, Haversine). |
| `state-manager.ts` | Finite State Machine persisten di PostgreSQL (`agent_runs`, `agent_tool_calls`) dengan idempotency `trigger_key` dan row lock `.for('update')`. |
| `approval-gateway.ts` | Memvalidasi `version` draft dan menyinkronkan keputusan petugas (`APPROVED`, `REJECTED`, `REVISION_REQUESTED`) ke `agent_runs`. |
| `executor.ts` | Menyelesaikan transisi `APPROVED -> EXECUTING -> COMPLETED` setelah transaksi atomik `decideProcurement()` selesai. |
| `prompts/procurement.ts` | System prompt dan user prompt berbahasa Indonesia yang mengunci aturan bisnis dan keamanan. |

## 2. State Machine (`agent_runs`)

State disimpan di PostgreSQL agar kompatibel dengan lingkungan serverless Vercel (tidak ada proses yang menunggu di memori).

```mermaid
flowchart LR
  Q[QUEUED] --> A[ANALYZING]
  A --> P[PLANNING]
  P --> WA[WAITING_APPROVAL]
  P --> C[COMPLETED]
  WA --> AP[APPROVED]
  WA --> RJ[REJECTED]
  WA --> RV[REVISION_REQUIRED]
  RV --> A
  AP --> EX[EXECUTING]
  EX --> C
  A --> F[FAILED]
  P --> F
  F --> Q
```

Status terminal: `COMPLETED`, `REJECTED`, `CANCELLED`. Setiap transisi diverifikasi oleh `ALLOWED_TRANSITIONS` di `state-manager.ts`.

## 3. Trigger & Integrasi

1. **Verifikasi Laporan (`FARM_REPORT_VERIFIED`)**: `src/server/services/monitoring.ts` memicu `runProcurementAgent()` secara non-blocking setelah laporan diverifikasi petugas (`triggerKey: report-verified:<reportId>`).
2. **Keputusan Petugas (HITL)**: `src/server/services/procurement.ts` memanggil `handleApprovalDecision()` setelah `decideProcurement()` commit agar status `agent_runs` sinkron dengan pesanan dan reservasi escrow.
3. **Trigger Manual (`MANUAL_RUN`)**: `POST /api/v1/agent/runs` (hanya `admin` dan `officer` untuk kontrak dalam cakupannya).
4. **Penjadwalan & Rekonsiliasi (Cron)**:
   - `GET /api/v1/internal/cron/monitoring`: deteksi risiko hujan tinggi (`WEATHER_RISK_DETECTION`).
   - `GET /api/v1/internal/cron/reconcile-workflows`: tandai run macet (>15 menit) sebagai `FAILED`, lalu requeue & jalankan ulang hingga 3 percobaan (maks 5 run per tick).

## 4. API Agent (`/api/v1/agent/`)

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| `GET` | `/api/v1/agent/runs` | Daftar `agent_runs` (filter `contractId`, `status`, `limit`). |
| `POST` | `/api/v1/agent/runs` | Memicu analisis AI manual untuk kontrak aktif. |
| `GET` | `/api/v1/agent/runs/:id` | Detail satu `agent_run`. |
| `GET` | `/api/v1/agent/runs/:id/tool-calls` | Jejak pemanggilan tool tersanitasi. |
| `POST` | `/api/v1/agent/runs/:id/retry` | Menjalankan ulang run `FAILED` atau `REVISION_REQUIRED` (mendukung `revisionNote`). |
| `POST` | `/api/v1/agent/runs/:id/cancel` | Membatalkan run non-terminal. |
| `GET` | `/api/v1/agent/insights` | Ringkasan status AI dan 10 run terbaru untuk dashboard. |

Seluruh endpoint memeriksa sesi, role (`admin`/`officer`), `companyId`, dan untuk `officer` dibatasi hanya pada kontrak petani binaannya.

## 5. Keamanan & Guardrails

- **No Direct Execution**: Tool `reserve_escrow_balance`, `create_purchase_order`, `reserve_inventory`, dan `generate_voucher` diblokir pada fase `planning`.
- **Server-Trusted Scope**: `companyId`, `contractId`, dan `triggeredBy` disuntik dari session/DB server, bukan parameter LLM.
- **Deterministic Math**: Perhitungan harga, total, saldo escrow (`BigInt`), dan jarak garis lurus (Haversine) dilakukan kode TypeScript, bukan LLM.
- **Prompt Injection Defense**: Catatan laporan petani dibersihkan dan dibungkus tag `<untrusted_data>`.
- **Sanitasi Log**: Field sensitif (`apiKey`, `secret`, `token`, `password`, `authorization`, `cookie`, `voucher`, `codeHash`) disensor menjadi `[REDACTED]`.

## 6. Environment & Pengujian

Environment wajib untuk fitur AI:

- `GEMINI_API_KEY`: API key Google Gemini (server-side only).
- `GEMINI_MODEL`: nama model Gemini (mis. `gemini-3.5-flash-lite`).
- `CRON_SECRET`: secret autentikasi endpoint cron internal.

Menjalankan pengujian unit AI (tanpa butuh DB/API key):

```sh
npm run test:agent
```
