import { z } from 'zod';
import { companyAccess } from '@/server/auth/access';
import { overview } from '@/server/repositories/contracts';

export async function GET(request: Request) {
  const companyId = z.uuid().safeParse(
    new URL(request.url).searchParams.get('companyId'),
  );
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!companyId.success) {
    return Response.json({ success: false }, { status: 400, headers });
  }
  if (!(await companyAccess(companyId.data, 'COMPANY_ADMIN'))) {
    return Response.json({ success: false }, { status: 404, headers });
  }
  const { stats } = await overview(companyId.data);
  const rows = [
    ['Metrik', 'Nilai'],
    ['Kontrak aktif', stats.active],
    ['Petani mitra', stats.farmers],
    ['Petugas lapangan', stats.officers],
    ['Kios mitra', stats.suppliers],
    ['Total modal virtual (IDR)', stats.allocated],
    ['Modal tersedia (IDR)', stats.available],
    ['Dicadangkan (IDR)', stats.reserved],
    ['Tersalurkan (IDR)', stats.disbursed],
    ['Dikembalikan (IDR)', stats.returned],
    ['Pengadaan menunggu persetujuan', stats.pending],
  ];
  return new Response('\uFEFF' + rows.map((row) => row.join(',')).join('\r\n'), {
    headers: {
      ...headers,
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="ringkasan-agrinara.csv"',
    },
  });
}
