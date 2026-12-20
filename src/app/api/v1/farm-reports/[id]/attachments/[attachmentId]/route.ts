import { z } from 'zod';
import { api } from '@/server/auth/contract-api';
import { reportAttachmentUrl } from '@/server/services/report-attachments';

export async function GET(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string; attachmentId: string }>;
  },
) {
  const response = await api(request, async (scope) => {
    const { id, attachmentId } = await params;
    return {
      url: await reportAttachmentUrl(
        scope,
        z.uuid().parse(id),
        z.uuid().parse(attachmentId),
      ),
      expiresIn: 300,
    };
  });
  if (!response.ok || new URL(request.url).searchParams.get('view') !== '1')
    return response;

  const { data } = await response.json();
  return new Response(null, {
    status: 302,
    headers: {
      Location: data.url,
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}
