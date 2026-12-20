import { z } from 'zod';

export const statusNames = {
  DRAFT: 'Draf',
  PENDING_ACCEPTANCE: 'Menunggu petani',
  ACCEPTED: 'Disetujui',
  ACTIVE: 'Aktif',
  SUSPENDED: 'Ditangguhkan',
  REJECTED: 'Ditolak',
  CANCELLED: 'Dibatalkan',
  COMPLETED: 'Selesai',
};
export type Status = keyof typeof statusNames;
export const actionNames = {
  create: 'Buat draf',
  edit: 'Simpan draf',
  send: 'Kirim ke petani',
  accept: 'Setujui kontrak',
  reject: 'Tolak kontrak',
  activate: 'Aktifkan kontrak',
  suspend: 'Tangguhkan',
  resume: 'Aktifkan kembali',
  cancel: 'Batalkan kontrak',
  complete: 'Terima panen dan selesaikan',
  amendments: 'Ajukan perubahan',
  'accept-amendment': 'Setujui perubahan',
  'reject-amendment': 'Tolak perubahan',
  apply: 'Terapkan perubahan',
  harvest: 'Laporkan panen',
  verify: 'Verifikasi panen',
};
export type Action = keyof typeof actionNames;
export const transitions: Partial<
  Record<Status, Partial<Record<Action, Status>>>
> = {
  DRAFT: { send: 'PENDING_ACCEPTANCE', cancel: 'CANCELLED' },
  PENDING_ACCEPTANCE: {
    accept: 'ACCEPTED',
    reject: 'REJECTED',
    cancel: 'CANCELLED',
  },
  ACCEPTED: { activate: 'ACTIVE', cancel: 'CANCELLED' },
  ACTIVE: { suspend: 'SUSPENDED', complete: 'COMPLETED' },
  SUSPENDED: { resume: 'ACTIVE' },
};
const line = z.string().trim().min(1).max(250);
const paragraph = z.string().trim().min(1).max(3000);
export const quantity = z.string().regex(/^\d{1,10}(\.\d{1,3})?$/);
export const material = z.object({
  target: quantity.refine((value) => Number(value) > 0),
  budget: z.string().regex(/^[1-9]\d{0,14}$/),
  delivery: paragraph,
  price: paragraph,
});
export const draft = material
  .extend({
    farmId: z.uuid(),
    crop: line,
    variety: z.string().trim().max(150).optional(),
    start: z.iso.date(),
    harvest: z.iso.date(),
    unit: line,
    name: line,
    source: line,
    validator: line,
    validatedAt: z.iso.date(),
    activities: paragraph,
  })
  .refine(
    (data) =>
      data.start < data.harvest &&
      data.validatedAt <=
        new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(
          new Date(),
        ),
  );
export const money = (n: string | bigint) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(BigInt(n));
export const dateLabel = (date: Date | string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date));
