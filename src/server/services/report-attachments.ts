import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { and, count, eq } from 'drizzle-orm';
import { db } from '@/db';
import { contracts } from '@/db/schema/contracts';
import { farmReports } from '@/db/schema/operations';
import { reportAttachments } from '@/db/schema/report-attachments';
import { records, type Scope, type Tx } from '@/server/repositories/contracts';
import { ContractError } from './contracts';

export const maxPhotoBytes = 3 * 1024 * 1024;
const extensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;
type MediaType = keyof typeof extensions;

export type PhotoStorage = {
  upload(path: string, bytes: ArrayBuffer, mediaType: MediaType): Promise<void>;
  remove(path: string): Promise<void>;
  readUrl(path: string): Promise<string>;
};

export function privatePhotoStorage(): PhotoStorage {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new ContractError('Penyimpanan foto belum dikonfigurasi.', 503);
  }
  const bucket = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: AbortSignal.timeout(12000),
        }),
    },
  }).storage.from('farm-report-photos');

  return {
    async upload(path, bytes, mediaType) {
      const { error } = await bucket.upload(path, bytes, {
        contentType: mediaType,
        upsert: false,
      });
      if (error)
        throw new ContractError('Foto belum dapat disimpan. Coba lagi.', 503);
    },
    async remove(path) {
      const { error } = await bucket.remove([path]);
      if (error) throw new Error('Photo cleanup failed');
    },
    async readUrl(path) {
      const { data, error } = await bucket.createSignedUrl(path, 300);
      if (error || !data)
        throw new ContractError('Foto belum dapat dibuka.', 503);
      return data.signedUrl;
    },
  };
}

function detectedType(bytes: Uint8Array): MediaType | null {
  const jpeg = [255, 216, 255];
  const png = [137, 80, 78, 71, 13, 10, 26, 10];
  if (jpeg.every((byte, i) => bytes[i] === byte)) return 'image/jpeg';
  if (png.every((byte, i) => bytes[i] === byte)) return 'image/png';
  const ascii = new TextDecoder();
  if (
    ascii.decode(bytes.slice(0, 4)) === 'RIFF' &&
    ascii.decode(bytes.slice(8, 12)) === 'WEBP'
  )
    return 'image/webp';
  return null;
}

export async function addReportAttachment(
  scope: Scope,
  reportId: string,
  file: File,
  storage: () => PhotoStorage = privatePhotoStorage,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  if (scope.role !== 'farmer') throw new ContractError('Akses ditolak.', 403);
  if (file.size === 0 || file.size > maxPhotoBytes) {
    throw new ContractError('Ukuran foto harus 1 byte sampai 3 MB.', 413);
  }
  const bytes = await file.arrayBuffer();
  const type = detectedType(new Uint8Array(bytes));
  if (!type || file.type !== type) {
    throw new ContractError(
      'Gunakan foto JPEG, PNG, atau WebP yang valid.',
      415,
    );
  }

  let uploaded: { store: PhotoStorage; path: string } | undefined;
  try {
    return await connection.transaction(async (tx) => {
      const [report] = await tx
        .select()
        .from(farmReports)
        .where(
          and(
            eq(farmReports.id, reportId),
            eq(farmReports.authorId, scope.userId),
          ),
        )
        .for('update');
      if (!report) throw new ContractError('Laporan tidak ditemukan.', 404);
      const [contract] = await records(
        scope,
        { id: report.contractId },
        tx,
      ).for('share', { of: contracts });
      if (
        !contract ||
        contract.status !== 'ACTIVE' ||
        !['DRAFT', 'REVISION_REQUESTED'].includes(report.status)
      ) {
        throw new ContractError(
          'Foto hanya dapat ditambahkan pada laporan yang bisa diedit.',
        );
      }
      const [total] = await tx
        .select({ total: count() })
        .from(reportAttachments)
        .where(eq(reportAttachments.reportId, reportId));
      if (total.total >= 5)
        throw new ContractError('Maksimal lima foto per laporan.');

      const id = crypto.randomUUID();
      const path = [
        contract.companyId,
        reportId,
        id + '.' + extensions[type],
      ].join('/');
      const store = storage();
      uploaded = { store, path };
      await store.upload(path, bytes, type);
      const [attachment] = await tx
        .insert(reportAttachments)
        .values({
          id,
          reportId,
          storagePath: path,
          fileType: type,
          fileSize: file.size,
        })
        .returning({
          id: reportAttachments.id,
          fileType: reportAttachments.fileType,
          fileSize: reportAttachments.fileSize,
          createdAt: reportAttachments.createdAt,
        });
      return attachment;
    });
  } catch (error) {
    if (uploaded) {
      try {
        await uploaded.store.remove(uploaded.path);
      } catch {
        console.error('Attachment cleanup failed', reportId);
      }
    }
    throw error;
  }
}

export async function reportAttachmentUrl(
  scope: Scope,
  reportId: string,
  attachmentId: string,
  storage: () => PhotoStorage = privatePhotoStorage,
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const [attachment] = await connection
    .select({
      path: reportAttachments.storagePath,
      contractId: farmReports.contractId,
      status: farmReports.status,
      authorId: farmReports.authorId,
    })
    .from(reportAttachments)
    .innerJoin(farmReports, eq(farmReports.id, reportAttachments.reportId))
    .where(
      and(
        eq(reportAttachments.id, attachmentId),
        eq(reportAttachments.reportId, reportId),
      ),
    );
  if (
    !attachment ||
    (attachment.status === 'DRAFT' && attachment.authorId !== scope.userId) ||
    !(await records(scope, { id: attachment.contractId }, connection)).length
  ) {
    throw new ContractError('Foto tidak ditemukan.', 404);
  }
  return storage().readUrl(attachment.path);
}
