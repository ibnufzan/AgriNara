'use client';
import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { actionNames, type Action } from './model';
import type { detail, parcels } from '@/server/repositories/contracts';

type Item = NonNullable<Awaited<ReturnType<typeof detail>>>;
export function Submit({
  url,
  action,
  children,
  back,
  confirmText,
}: {
  url: string;
  action: Action;
  children?: ReactNode;
  back?: string;
  confirmText?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy || (confirmText && !window.confirm(confirmText))) return;
        const input = Object.fromEntries(new FormData(event.currentTarget));
        setBusy(true);
        setError('');
        try {
          const response = await fetch(url, {
            method: action === 'edit' ? 'PATCH' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
          });
          const result = await response.json();
          if (!response.ok) {
            setError(result.error.message);
            return;
          }
          if (back) router.replace(back + '/' + result.data.id);
          router.refresh();
        } catch {
          setError(
            'Koneksi terputus. Periksa status kontrak sebelum mencoba lagi.',
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      {error && <p role="alert">{error}</p>}
      <button
        className={
          ['reject', 'reject-amendment', 'cancel', 'suspend'].includes(action)
            ? 'secondary'
            : 'primary'
        }
        disabled={busy}
      >
        {busy ? 'Menyimpan…' : actionNames[action]}
      </button>
    </form>
  );
}

export function MaterialFields({ item }: { item?: Item }) {
  const contract = item?.contract;
  return (
    <>
      <label>
        Target produksi
        <input
          name="target"
          type="number"
          min="0.001"
          step="0.001"
          required
          defaultValue={contract?.target}
        />
      </label>
      <label>
        Modal virtual (Rp)
        <input
          type="number"
          min="1"
          step="1"
          max="999999999999999"
          name="budget"
          required
          defaultValue={contract?.budget.toString()}
        />
      </label>
      <label>
        Ketentuan penyerahan
        <textarea
          required
          name="delivery"
          maxLength={3000}
          defaultValue={contract?.terms.delivery}
        />
      </label>
      <label>
        Kesepakatan harga
        <textarea
          required
          name="price"
          maxLength={3000}
          defaultValue={contract?.terms.price}
        />
      </label>
    </>
  );
}

export function DraftForm({
  companyId,
  options,
  item,
}: {
  companyId: string;
  options: Awaited<ReturnType<typeof parcels>>;
  item?: Item;
}) {
  const row = item?.contract;
  const plan = item?.plan;
  const root = '/company/' + companyId + '/contracts';
  if (!options.length)
    return (
      <section className="panel">
        <h2>Belum ada lahan yang siap</h2>
        <p className="hint">
          Pembuatan kontrak memerlukan petani mitra aktif, lahan aktif, dan
          petugas utama yang sudah ditugaskan.
        </p>
      </section>
    );
  return (
    <section className="panel">
      <Submit
        action={item ? 'edit' : 'create'}
        url={
          '/api/v1/contracts' +
          (row ? '/' + row.id : '') +
          '?companyId=' +
          companyId
        }
        back={root}
      >
        <h2>Petani dan lahan</h2>
        <div className="fields">
          <label className="wide">
            Lahan dan petugas utama
            <select required name="farmId" defaultValue={row?.farmId ?? ''}>
              <option value="">Pilih lahan</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.farmer} · {option.name} ({option.area} ha) ·{' '}
                  {option.officer}
                </option>
              ))}
            </select>
          </label>
          <label>
            Komoditas
            <input required name="crop" defaultValue={row?.crop} />
          </label>
          <label>
            Varietas (opsional)
            <input name="variety" defaultValue={row?.variety ?? ''} />
          </label>
          <label>
            Mulai tanam
            <input
              type="date"
              name="start"
              required
              defaultValue={row?.start}
            />
          </label>
          <label>
            Estimasi panen
            <input
              type="date"
              name="harvest"
              required
              defaultValue={row?.harvest}
            />
          </label>
          <label>
            Satuan produksi
            <input name="unit" required defaultValue={row?.unit ?? 'kg'} />
          </label>
          <MaterialFields item={item} />
        </div>
        <h2>Rencana budidaya tervalidasi</h2>
        <div className="fields">
          <label>
            Nama rencana
            <input required name="name" defaultValue={plan?.name} />
          </label>
          <label>
            Sumber rujukan
            <input required name="source" defaultValue={plan?.source} />
          </label>
          <label>
            Nama pemeriksa
            <input required name="validator" defaultValue={plan?.validator} />
          </label>
          <label>
            Tanggal validasi
            <input
              type="date"
              required
              name="validatedAt"
              defaultValue={plan?.validatedAt}
            />
          </label>
          <label className="wide">
            Jadwal dan kegiatan
            <textarea
              required
              rows={4}
              name="activities"
              defaultValue={plan?.activities}
            />
          </label>
        </div>
      </Submit>
    </section>
  );
}
