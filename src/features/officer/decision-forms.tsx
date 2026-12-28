'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type ReportAction = 'verify' | 'request-revision' | 'reject';
type ApprovalAction = 'approve' | 'request-revision' | 'reject';

const reportOptions: Array<{
  value: ReportAction;
  label: string;
  submitLabel: string;
  selectedClass: string;
}> = [
  {
    value: 'verify',
    label: 'Verifikasi',
    submitLabel: 'Simpan verifikasi',
    selectedClass: 'border-[#167549] bg-[#daf4df] text-[#11633b]',
  },
  {
    value: 'request-revision',
    label: 'Minta revisi',
    submitLabel: 'Kirim permintaan revisi',
    selectedClass: 'border-[#b45309] bg-[#fff1ca] text-[#815007]',
  },
  {
    value: 'reject',
    label: 'Tolak',
    submitLabel: 'Simpan penolakan',
    selectedClass: 'border-[#b91c1c] bg-[#fee2e2] text-[#9e351c]',
  },
];

const approvalOptions: Array<{
  value: ApprovalAction;
  label: string;
  submitLabel: string;
  selectedClass: string;
}> = [
  {
    value: 'approve',
    label: 'Setujui',
    submitLabel: 'Setujui dan cadangkan saldo virtual',
    selectedClass: 'border-[#167549] bg-[#daf4df] text-[#11633b]',
  },
  {
    value: 'request-revision',
    label: 'Minta revisi',
    submitLabel: 'Kirim permintaan revisi',
    selectedClass: 'border-[#b45309] bg-[#fff1ca] text-[#815007]',
  },
  {
    value: 'reject',
    label: 'Tolak',
    submitLabel: 'Tolak pengadaan',
    selectedClass: 'border-[#b91c1c] bg-[#fee2e2] text-[#9e351c]',
  },
];

export function ReportDecisionForm({
  reportId,
  companyId,
}: {
  reportId: string;
  companyId: string;
}) {
  const router = useRouter();
  const [action, setAction] = useState<ReportAction>('verify');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const current = reportOptions.find((item) => item.value === action)!;
  const fieldId = `review-notes-${reportId}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!notes.trim()) {
      setError('Catatan verifikator wajib diisi.');
      return;
    }
    setBusy(true);
    setError('');
    setSaved('');
    try {
      const query = new URLSearchParams({ role: 'officer', companyId });
      const response = await fetch(
        `/api/v1/farm-reports/${reportId}/${action}?${query.toString()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes: notes.trim() }),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Keputusan belum dapat disimpan.');
      } else {
        setSaved('Keputusan verifikasi berhasil disimpan.');
        setNotes('');
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Catatan Anda tetap tersimpan, silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 grid gap-3 border-t border-[#dfe7e1] pt-4"
    >
      <div>
        <span className="mb-2 block text-xs font-semibold text-[#113e30]">
          Pilih keputusan verifikasi
        </span>
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label="Keputusan verifikasi"
        >
          {reportOptions.map((option) => {
            const active = option.value === action;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={busy}
                onClick={() => setAction(option.value)}
                className={
                  'min-h-[44px] cursor-pointer rounded-[10px] border px-4 py-2 ' +
                  'text-sm font-semibold transition-colors disabled:cursor-not-allowed ' +
                  (active
                    ? option.selectedClass
                    : 'border-[#c6d6cc] bg-white text-[#113e30] hover:bg-[#f5f8f5]')
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <label htmlFor={fieldId}>
        Catatan verifikator
        <textarea
          id={fieldId}
          name="notes"
          rows={2}
          required
          maxLength={4000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Tuliskan alasan atau instruksi tindak lanjut untuk petani"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Menyimpan...' : current.submitLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-[#11633b]">
          {saved}
        </p>
      )}
    </form>
  );
}

export function ApprovalDecisionForm({
  requestId,
  version,
  companyId,
  initialAction = 'approve',
}: {
  requestId: string;
  version: string;
  companyId: string;
  initialAction?: ApprovalAction;
}) {
  const router = useRouter();
  const [action, setAction] = useState<ApprovalAction>(initialAction);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const current = approvalOptions.find((item) => item.value === action)!;
  const fieldId = `approval-reason-${requestId}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!reason.trim()) {
      setError('Alasan keputusan wajib diisi.');
      return;
    }
    const promptText =
      action === 'approve'
        ? 'Setujui pengadaan ini dan cadangkan saldo virtual?'
        : action === 'reject'
          ? 'Tolak pengadaan ini?'
          : '';
    if (promptText && !window.confirm(promptText)) return;

    setBusy(true);
    setError('');
    setSaved('');
    try {
      const query = new URLSearchParams({ role: 'officer', companyId });
      const response = await fetch(
        `/api/v1/approvals/${requestId}/${action}?${query.toString()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ version, reason: reason.trim() }),
        },
      );
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'Keputusan belum dapat disimpan.');
      } else {
        setSaved('Keputusan persetujuan berhasil disimpan.');
        setReason('');
        router.refresh();
      }
    } catch {
      setError('Koneksi gagal. Alasan Anda tetap tersimpan, silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 grid gap-3 border-t border-[#dfe7e1] pt-4"
    >
      <div>
        <span className="mb-2 block text-xs font-semibold text-[#113e30]">
          Keputusan persetujuan
        </span>
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label="Keputusan persetujuan"
        >
          {approvalOptions.map((option) => {
            const active = option.value === action;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={busy}
                onClick={() => setAction(option.value)}
                className={
                  'min-h-[44px] cursor-pointer rounded-[10px] border px-4 py-2 ' +
                  'text-sm font-semibold transition-colors disabled:cursor-not-allowed ' +
                  (active
                    ? option.selectedClass
                    : 'border-[#c6d6cc] bg-white text-[#113e30] hover:bg-[#f5f8f5]')
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <label htmlFor={fieldId}>
        Alasan keputusan (wajib untuk jejak audit)
        <textarea
          id={fieldId}
          name="reason"
          rows={2}
          required
          maxLength={2000}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Tuliskan alasan menyetujui, meminta revisi, atau menolak"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="primary min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Menyimpan...' : current.submitLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#9e351c]">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-[#11633b]">
          {saved}
        </p>
      )}
    </form>
  );
}

export function NotificationReadButton({
  companyId,
  notificationId,
  mode,
}: {
  companyId: string;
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
      const response = await fetch(`${path}?companyId=${companyId}`, {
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
