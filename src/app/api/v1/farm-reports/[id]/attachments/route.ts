import { z } from 'zod';
import { api } from '@/server/auth/contract-api';
import { ContractError } from '@/server/services/contracts';
import {
  addReportAttachment,
  maxPhotoBytes,
} from '@/server/services/report-attachments';

async function multipart(request: Request) {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.startsWith('multipart/form-data;')) {
    throw new ContractError('Unggah foto sebagai multipart/form-data.', 415);
  }
  const limit = maxPhotoBytes + 16384;
  if (!request.body || Number(request.headers.get('content-length')) > limit) {
    throw new ContractError('Ukuran permintaan melebihi batas unggah.', 413);
  }
  let received = 0;
  const stream = request.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        received += chunk.byteLength;
        if (received > limit)
          throw new ContractError(
            'Ukuran permintaan melebihi batas unggah.',
            413,
          );
        controller.enqueue(chunk);
      },
    }),
  );
  try {
    return await new Response(stream, {
      headers: { 'Content-Type': contentType },
    }).formData();
  } catch (error) {
    if (error instanceof ContractError) throw error;
    throw new ContractError('Isi unggahan tidak valid.', 400);
  }
}

export function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return api(request, async (scope) => {
    if (scope.role !== 'farmer') throw new ContractError('Akses ditolak.', 403);
    const { id } = await params;
    const form = await multipart(request);
    const file = form.get('file');
    if (!(file instanceof File) || form.getAll('file').length !== 1) {
      throw new ContractError('Pilih satu foto.', 400);
    }
    return addReportAttachment(scope, z.uuid().parse(id), file);
  });
}
