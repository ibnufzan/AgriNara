'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, ImagePlus, Trash2 } from 'lucide-react';

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const CULTIVATION_STAGE_OPTIONS = [
  { value: 'Persiapan Lahan', label: 'Persiapan Lahan' },
  { value: 'Penanaman', label: 'Penanaman / Pembibitan' },
  { value: 'Fase Vegetatif', label: 'Fase Vegetatif (Pertumbuhan)' },
  {
    value: 'Fase Generatif',
    label: 'Fase Generatif (Pembungaan & Pembuahan)',
  },
  { value: 'Panen', label: 'Panen' },
] as const;

function validateFiles(files: File[], existingCount = 0) {
  const remaining = Math.max(0, MAX_PHOTOS - existingCount);
  if (files.length > remaining) {
    return `Maksimal ${MAX_PHOTOS} foto per laporan. Sisa slot: ${remaining}.`;
  }
  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Format file ${file.name} tidak didukung. Gunakan JPEG, PNG, atau WebP.`;
    }
    if (file.size === 0 || file.size > MAX_PHOTO_BYTES) {
      return `Ukuran ${file.name} harus di bawah 3 MB.`;
    }
  }
  return '';
}

async function uploadPhoto(reportId: string, file: File) {
  const form = new FormData();
  form.append('file', file);
  const response = await fetch(
    `/api/v1/farm-reports/${reportId}/attachments?role=farmer`,
    {
      method: 'POST',
      body: form,
    },
  );
  const result = (await response.json()) as {
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new Error(result.error?.message ?? `Gagal mengunggah ${file.name}.`);
  }
}

export function ContractDecisionButtons({
  contractId,
}: {
  contractId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function decide(action: 'accept' | 'reject') {
    if (busy) return;
    const text =
      action === 'accept'
        ? 'Setujui ketentuan kontrak kemitraan ini?'
        : 'Tolak kontrak kemitraan ini?';
    if (!window.confirm(text)) return;

    setBusy(true);
    setError('');
    try {
      const response = await fetch(
        `/api/v1/contracts/${contractId}/${action}?role=farmer`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Keputusan belum dapat disimpan.');
      } else {
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Periksa data sebelum mencoba kembali.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-[#dfe7e1] pt-4">
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="primary min-h-[48px] cursor-pointer disabled:cursor-not-allowed"
          disabled={busy}
          onClick={() => decide('accept')}
        >
          <Check size={17} aria-hidden="true" />
          {busy ? 'Memproses...' : 'Setujui kontrak'}
        </button>
        <button
          type="button"
          className="secondary min-h-[48px] cursor-pointer border-[#e6b3a7] text-[#9e351c] disabled:cursor-not-allowed"
          disabled={busy}
          onClick={() => decide('reject')}
        >
          Tolak kontrak
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
    </div>
  );
}

export function HarvestReportForm({
  contractId,
  unit,
}: {
  contractId: string;
  unit: string;
}) {
  const router = useRouter();
  const [actualYield, setActualYield] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const fieldId = `harvest-yield-${contractId}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const response = await fetch(
        `/api/v1/contracts/${contractId}/harvest?role=farmer`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actualYield: actualYield.trim() }),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Laporan panen gagal disimpan.');
      } else {
        setSaved(true);
        setActualYield('');
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Nilai panen Anda tetap tersimpan, coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="mt-4 border-t border-[#dfe7e1] pt-3">
      <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-semibold text-[#15583c]">
        Lapor hasil panen ({unit})
      </summary>
      <form onSubmit={handleSubmit} className="mt-3 grid gap-3 sm:max-w-sm">
        <label htmlFor={fieldId}>
          Hasil panen aktual ({unit})
          <input
            id={fieldId}
            name="actualYield"
            required
            inputMode="decimal"
            placeholder="Contoh: 4200"
            value={actualYield}
            onChange={(event) => setActualYield(event.target.value)}
          />
        </label>
        <button
          className="primary min-h-[48px] cursor-pointer disabled:cursor-not-allowed"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Menyimpan...' : 'Kirim laporan panen'}
        </button>
        {error && (
          <p role="alert" className="text-sm font-medium text-[#9e351c]">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm font-medium text-[#11633b]">
            Hasil panen berhasil dilaporkan.
          </p>
        )}
      </form>
    </details>
  );
}

export function FarmerReportForm({
  contracts,
}: {
  contracts: Array<{ id: string; number: string; crop: string; farm: string }>;
}) {
  const router = useRouter();
  const [contractId, setContractId] = useState(contracts[0]?.id ?? '');
  const [stage, setStage] = useState('');
  const [risk, setRisk] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  function onSelectFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    const next = [...files, ...Array.from(fileList)];
    const validationError = validateFiles(next, 0);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setFiles(next);
  }

  async function save(sendNow: boolean) {
    if (busy) return;
    if (!contractId || !stage.trim() || !notes.trim()) {
      setError('Kontrak, tahap budidaya, dan catatan wajib diisi.');
      return;
    }
    const fileErr = validateFiles(files, 0);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    setBusy(true);
    setError('');
    setSaved('');
    setStatusText('Menyimpan draf laporan...');

    let createdId = '';
    try {
      const response = await fetch('/api/v1/farm-reports?role=farmer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          stage: stage.trim(),
          risk,
          notes: notes.trim(),
        }),
      });
      const result = (await response.json()) as {
        data?: { id?: string };
        error?: { message?: string };
      };
      if (!response.ok || !result.data?.id) {
        setError(result.error?.message ?? 'Laporan gagal disimpan.');
        return;
      }
      createdId = result.data.id;

      for (let i = 0; i < files.length; i += 1) {
        setStatusText(`Mengunggah foto ${i + 1} dari ${files.length}...`);
        await uploadPhoto(createdId, files[i]);
      }

      if (sendNow) {
        setStatusText('Mengirim laporan ke petugas...');
        const submitRes = await fetch(
          `/api/v1/farm-reports/${createdId}/submit?role=farmer`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          },
        );
        const submitBody = (await submitRes.json()) as {
          error?: { message?: string };
        };
        if (!submitRes.ok) {
          setError(
            submitBody.error?.message ??
              'Draf tersimpan, tetapi gagal dikirim. Kirim ulang dari daftar di bawah.',
          );
          router.refresh();
          return;
        }
        setSaved('Laporan dan dokumentasi berhasil dikirim ke petugas lapangan.');
      } else {
        setSaved('Draf laporan berhasil disimpan.');
      }

      setStage('');
      setNotes('');
      setRisk('LOW');
      setFiles([]);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Koneksi gagal. Periksa data sebelum mencoba kembali.';
      setError(
        createdId
          ? `Draf laporan sudah tersimpan, tetapi unggah foto gagal: ${message} Anda dapat melanjutkan dari daftar laporan di bawah.`
          : message,
      );
      if (createdId) router.refresh();
    } finally {
      setBusy(false);
      setStatusText('');
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save(true);
      }}
      className="mt-4 grid items-start gap-4 sm:grid-cols-2"
    >
      <label htmlFor="report-contract">
        Kontrak aktif
        <select
          id="report-contract"
          value={contractId}
          onChange={(event) => setContractId(event.target.value)}
          required
          className="min-h-[44px]"
        >
          {contracts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.number} · {c.crop} ({c.farm})
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="report-stage">
        Tahap budidaya
        <select
          id="report-stage"
          value={stage}
          onChange={(event) => setStage(event.target.value)}
          required
          className="min-h-[44px]"
        >
          <option value="" disabled>
            Pilih tahap budidaya
          </option>
          {CULTIVATION_STAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="report-risk">
        Perkiraan risiko kebun
        <select
          id="report-risk"
          value={risk}
          onChange={(event) =>
            setRisk(event.target.value as 'LOW' | 'MEDIUM' | 'HIGH')
          }
          className="h-[48px] min-h-[48px]"
        >
          <option value="LOW">Rendah: tanaman sehat</option>
          <option value="MEDIUM">Sedang: perlu pantauan</option>
          <option value="HIGH">Tinggi: ada kendala atau gejala hama</option>
        </select>
      </label>

      <div className="grid gap-1.5">
        <label htmlFor="report-photos">
          Foto kondisi kebun (opsional)
        </label>
        <input
          id="report-photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={busy || files.length >= MAX_PHOTOS}
          onChange={(event) => {
            onSelectFiles(event.currentTarget.files);
            event.currentTarget.value = '';
          }}
          className="h-[48px] min-h-[48px] cursor-pointer !py-[7px] text-xs
            file:mr-3 file:min-h-[32px] file:cursor-pointer file:rounded-lg
            file:border-0 file:bg-[#e9f4e8] file:px-3 file:text-xs
            file:font-semibold file:text-[#113e30]
            disabled:cursor-not-allowed"
        />
        <small>
          JPEG, PNG, atau WebP. Maksimal 3 MB per file, hingga 5 foto.
        </small>
      </div>

      {files.length > 0 && (
        <ul className="space-y-2 sm:col-span-2" aria-label="Foto terpilih">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-xl
                border border-[#dfe7e1] bg-[#f5f8f5] px-3 py-2 text-xs"
            >
              <span className="truncate font-medium text-[#113e30]">
                {file.name} ({Math.max(1, Math.round(file.size / 1024))} KB)
              </span>
              <button
                type="button"
                aria-label={`Hapus ${file.name}`}
                disabled={busy}
                onClick={() =>
                  setFiles((prev) => prev.filter((_, i) => i !== idx))
                }
                className="flex min-h-[36px] min-w-[36px] cursor-pointer
                  items-center justify-center rounded-lg text-[#9e351c]
                  hover:bg-[#fee2e2]"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <label htmlFor="report-notes" className="sm:col-span-2">
        Catatan kondisi tanaman dan aktivitas
        <textarea
          id="report-notes"
          rows={3}
          required
          maxLength={4000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Tuliskan kondisi daun, tinggi tanaman, penyiraman, atau kendala cuaca"
        />
      </label>

      <div className="flex flex-wrap gap-2.5 sm:col-span-2">
        <button
          className="primary min-h-[48px] cursor-pointer disabled:cursor-not-allowed"
          type="submit"
          disabled={busy}
        >
          {busy && statusText ? statusText : 'Simpan dan kirim ke petugas'}
        </button>
        <button
          className="secondary min-h-[48px] cursor-pointer disabled:cursor-not-allowed"
          type="button"
          disabled={busy}
          onClick={() => void save(false)}
        >
          Simpan draf
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c] sm:col-span-2">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-[#11633b] sm:col-span-2">
          {saved}
        </p>
      )}
    </form>
  );
}

export function EditReportForm({
  report,
  existingPhotoCount,
}: {
  report: { id: string; stage: string; risk: string; notes: string };
  existingPhotoCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(report.stage);
  const [risk, setRisk] = useState(report.risk);
  const [notes, setNotes] = useState(report.notes);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  const remainingSlots = Math.max(0, MAX_PHOTOS - existingPhotoCount);

  async function submitUpdate(sendNow: boolean) {
    if (busy) return;
    const fileErr = validateFiles(files, existingPhotoCount);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    setBusy(true);
    setError('');
    setProgress('Menyimpan perubahan...');
    try {
      const response = await fetch(
        `/api/v1/farm-reports/${report.id}?role=farmer`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stage: stage.trim(),
            risk,
            notes: notes.trim(),
          }),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Perubahan gagal disimpan.');
        return;
      }

      for (let i = 0; i < files.length; i += 1) {
        setProgress(`Mengunggah foto ${i + 1} dari ${files.length}...`);
        await uploadPhoto(report.id, files[i]);
      }

      if (sendNow) {
        setProgress('Mengirim laporan...');
        const submitRes = await fetch(
          `/api/v1/farm-reports/${report.id}/submit?role=farmer`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          },
        );
        const submitBody = (await submitRes.json()) as {
          error?: { message?: string };
        };
        if (!submitRes.ok) {
          setError(
            submitBody.error?.message ??
              'Perubahan tersimpan, namun gagal dikirim ke petugas.',
          );
          router.refresh();
          return;
        }
      }
      setFiles([]);
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Koneksi gagal. Perubahan Anda tetap tersimpan di form.',
      );
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        className="secondary mt-3 min-h-[44px] cursor-pointer"
        onClick={() => setOpen(true)}
      >
        Perbaiki dan kirim ulang
      </button>
    );
  }

  return (
    <div className="mt-3 grid gap-3 rounded-xl border border-[#dfe7e1] bg-white p-4">
      <label htmlFor={`edit-stage-${report.id}`}>
        Tahap budidaya
        <select
          id={`edit-stage-${report.id}`}
          value={stage}
          onChange={(event) => setStage(event.target.value)}
          required
          className="min-h-[44px]"
        >
          {!CULTIVATION_STAGE_OPTIONS.some(
            (option) => option.value === report.stage,
          ) &&
            report.stage.trim() && (
              <option value={report.stage}>{report.stage}</option>
            )}
          {CULTIVATION_STAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label htmlFor={`edit-risk-${report.id}`}>
        Tingkat risiko
        <select
          id={`edit-risk-${report.id}`}
          value={risk}
          onChange={(event) => setRisk(event.target.value)}
          className="min-h-[44px]"
        >
          <option value="LOW">Rendah</option>
          <option value="MEDIUM">Sedang</option>
          <option value="HIGH">Tinggi</option>
        </select>
      </label>
      <label htmlFor={`edit-notes-${report.id}`}>
        Catatan laporan
        <textarea
          id={`edit-notes-${report.id}`}
          rows={3}
          required
          maxLength={4000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
      {remainingSlots > 0 && (
        <div className="grid gap-1">
          <label
            htmlFor={`edit-photos-${report.id}`}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#113e30]"
          >
            <ImagePlus size={15} aria-hidden="true" />
            Tambah foto (sisa {remainingSlots} slot)
          </label>
          <input
            id={`edit-photos-${report.id}`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={busy}
            onChange={(event) => {
              const selected = Array.from(event.currentTarget.files ?? []);
              const next = [...files, ...selected];
              const err = validateFiles(next, existingPhotoCount);
              if (err) setError(err);
              else {
                setError('');
                setFiles(next);
              }
              event.currentTarget.value = '';
            }}
            className="text-xs"
          />
          {files.length > 0 && (
            <small>
              {files.length} foto siap diunggah saat Anda menyimpan.
            </small>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          disabled={busy}
          onClick={() => void submitUpdate(true)}
        >
          {busy && progress ? progress : 'Simpan dan kirim ulang'}
        </button>
        <button
          type="button"
          className="secondary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          disabled={busy}
          onClick={() => void submitUpdate(false)}
        >
          Simpan draf
        </button>
        <button
          type="button"
          className="secondary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          disabled={busy}
          onClick={() => setOpen(false)}
        >
          Batal
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
    </div>
  );
}

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      className="secondary min-h-[44px] cursor-pointer px-3.5 py-2 text-xs"
      onClick={copy}
    >
      {copied ? (
        <Check size={15} aria-hidden="true" />
      ) : (
        <Copy size={15} aria-hidden="true" />
      )}
      <span>{copied ? 'Disalin' : 'Salin kode'}</span>
    </button>
  );
}

export function ConfirmReceiptButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    if (
      busy ||
      !window.confirm('Konfirmasi bahwa seluruh barang sudah Anda terima?')
    ) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch(
        `/api/v1/vouchers/${orderId}/confirm-receipt?role=farmer`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Konfirmasi gagal diproses.');
      } else {
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Periksa data sebelum mencoba kembali.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        className="primary min-h-[48px] w-full cursor-pointer sm:w-auto disabled:cursor-not-allowed"
        disabled={busy}
        onClick={confirm}
      >
        <Check size={17} aria-hidden="true" />
        {busy ? 'Memproses...' : 'Konfirmasi penerimaan barang'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
    </div>
  );
}

export function FarmerNotificationReadButton({
  notificationId,
  mode,
}: {
  notificationId?: string;
  mode: 'single' | 'all';
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function markRead() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const path =
        mode === 'all'
          ? '/api/v1/notifications/read-all'
          : `/api/v1/notifications/${notificationId}/read`;
      const response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Gagal memperbarui notifikasi.');
      } else {
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        type="button"
        disabled={busy}
        onClick={markRead}
        className={
          'min-h-[44px] cursor-pointer text-sm disabled:cursor-not-allowed ' +
          (mode === 'all' ? 'primary' : 'secondary')
        }
      >
        {busy
          ? 'Memperbarui...'
          : mode === 'all'
            ? 'Tandai semua sudah dibaca'
            : 'Tandai dibaca'}
      </button>
      {error && (
        <span role="alert" className="text-xs font-medium text-[#9e351c]">
          {error}
        </span>
      )}
    </div>
  );
}
