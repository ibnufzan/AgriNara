import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accounts, contracts, farms } from '@/db/schema/contracts';
import { farmers, users } from '@/db/schema/identity';
import { audit, farmReports, orders, procurement } from '@/db/schema/operations';
import { companyAgentRuns } from '@/features/company/data';
import { companyAccess } from '@/server/auth/access';
import { overview } from '@/server/repositories/contracts';
import { partnerData } from '@/server/services/partners';

function csvCell(value: unknown) {
  const text = String(value ?? '').replace(/"/g, '""');
  return /[",\r\n]/.test(text) ? `"${text}"` : text;
}

function toCsv(rows: Array<Array<unknown>>) {
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

const reportTypeSchema = z
  .enum([
    'summary',
    'contracts',
    'cultivation',
    'escrow',
    'procurement',
    'harvest',
    'audit',
    'performance',
    'ai',
  ])
  .default('summary');

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const companyId = z.uuid().safeParse(params.get('companyId'));
  const type = reportTypeSchema.safeParse(params.get('type') ?? 'summary');
  const headers = { 'Cache-Control': 'private, no-store' };

  if (!companyId.success || !type.success) {
    return Response.json({ success: false }, { status: 400, headers });
  }
  if (!(await companyAccess(companyId.data, 'COMPANY_ADMIN'))) {
    return Response.json({ success: false }, { status: 404, headers });
  }

  let filename = 'ringkasan-agrinara.csv';
  let rows: Array<Array<unknown>> = [];

  if (type.data === 'summary') {
    const { stats } = await overview(companyId.data);
    rows = [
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
  } else if (type.data === 'contracts') {
    filename = 'laporan-kontrak-agrinara.csv';
    const data = await db()
      .select({
        number: contracts.number,
        farmer: users.fullName,
        farm: farms.name,
        crop: contracts.crop,
        area: farms.area,
        budget: contracts.budget,
        status: contracts.status,
        harvest: contracts.harvest,
      })
      .from(contracts)
      .innerJoin(farms, eq(farms.id, contracts.farmId))
      .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
      .innerJoin(users, eq(users.id, farmers.userId))
      .where(eq(contracts.companyId, companyId.data))
      .orderBy(desc(contracts.updatedAt));
    rows = [
      [
        'Kode Kontrak',
        'Petani',
        'Lahan',
        'Komoditas',
        'Luas (Ha)',
        'Modal Virtual (IDR)',
        'Status',
        'Estimasi Panen',
      ],
      ...data.map((r) => [
        r.number,
        r.farmer,
        r.farm,
        r.crop,
        r.area,
        String(r.budget),
        r.status,
        r.harvest,
      ]),
    ];
  } else if (type.data === 'cultivation') {
    filename = 'laporan-budidaya-agrinara.csv';
    const data = await db()
      .select({
        number: contracts.number,
        farm: farms.name,
        crop: contracts.crop,
        stage: farmReports.stage,
        risk: farmReports.risk,
        status: farmReports.status,
        createdAt: farmReports.createdAt,
      })
      .from(farmReports)
      .innerJoin(contracts, eq(contracts.id, farmReports.contractId))
      .innerJoin(farms, eq(farms.id, contracts.farmId))
      .where(eq(contracts.companyId, companyId.data))
      .orderBy(desc(farmReports.createdAt));
    rows = [
      ['Kontrak', 'Lahan', 'Komoditas', 'Fase', 'Risiko', 'Status', 'Tanggal'],
      ...data.map((r) => [
        r.number,
        r.farm,
        r.crop,
        r.stage,
        r.risk,
        r.status,
        r.createdAt.toISOString(),
      ]),
    ];
  } else if (type.data === 'escrow') {
    filename = 'laporan-modal-escrow-agrinara.csv';
    const data = await db()
      .select({
        number: contracts.number,
        total: accounts.total,
        available: accounts.available,
        reserved: accounts.reserved,
        disbursed: accounts.disbursed,
        returned: accounts.returned,
        closedAt: accounts.closedAt,
      })
      .from(accounts)
      .innerJoin(contracts, eq(contracts.id, accounts.contractId))
      .where(eq(contracts.companyId, companyId.data))
      .orderBy(desc(accounts.createdAt));
    rows = [
      [
        'Kode Kontrak',
        'Total Modal (IDR)',
        'Tersedia (IDR)',
        'Dicadangkan (IDR)',
        'Tersalurkan (IDR)',
        'Dikembalikan (IDR)',
        'Status',
      ],
      ...data.map((r) => [
        r.number,
        String(r.total),
        String(r.available),
        String(r.reserved),
        String(r.disbursed),
        String(r.returned),
        r.closedAt ? 'Ditutup' : 'Aktif',
      ]),
    ];
  } else if (type.data === 'procurement') {
    filename = 'laporan-pengadaan-agrinara.csv';
    const data = await db()
      .select({
        number: contracts.number,
        total: procurement.total,
        requestStatus: procurement.status,
        orderStatus: orders.status,
        items: procurement.items,
        createdAt: procurement.createdAt,
      })
      .from(procurement)
      .innerJoin(contracts, eq(contracts.id, procurement.contractId))
      .leftJoin(orders, eq(orders.requestId, procurement.id))
      .where(eq(contracts.companyId, companyId.data))
      .orderBy(desc(procurement.createdAt));
    rows = [
      ['Kontrak', 'Item Utama', 'Total (IDR)', 'Status', 'Tanggal'],
      ...data.map((r) => [
        r.number,
        r.items[0]?.name ?? 'Pengadaan',
        String(r.total),
        r.orderStatus ?? r.requestStatus,
        r.createdAt.toISOString(),
      ]),
    ];
  } else if (type.data === 'harvest') {
    filename = 'laporan-hasil-panen-agrinara.csv';
    const data = await db()
      .select({
        number: contracts.number,
        farmer: users.fullName,
        farm: farms.name,
        crop: contracts.crop,
        variety: contracts.variety,
        area: farms.area,
        target: contracts.target,
        unit: contracts.unit,
        harvest: contracts.harvest,
        status: contracts.status,
      })
      .from(contracts)
      .innerJoin(farms, eq(farms.id, contracts.farmId))
      .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
      .innerJoin(users, eq(users.id, farmers.userId))
      .where(eq(contracts.companyId, companyId.data))
      .orderBy(desc(contracts.harvest));
    rows = [
      [
        'Kode Kontrak',
        'Petani',
        'Lahan',
        'Komoditas',
        'Varietas',
        'Luas (Ha)',
        'Target Panen',
        'Satuan',
        'Estimasi Panen',
        'Status',
      ],
      ...data.map((r) => [
        r.number,
        r.farmer,
        r.farm,
        r.crop,
        r.variety ?? '-',
        r.area,
        r.target,
        r.unit,
        r.harvest,
        r.status,
      ]),
    ];
  } else if (type.data === 'audit') {
    filename = 'laporan-audit-aktivitas-agrinara.csv';
    const data = await db()
      .select({
        action: audit.action,
        actor: users.fullName,
        targetId: audit.targetId,
        createdAt: audit.createdAt,
      })
      .from(audit)
      .innerJoin(users, eq(users.id, audit.actorId))
      .where(eq(audit.companyId, companyId.data))
      .orderBy(desc(audit.createdAt))
      .limit(200);
    rows = [
      ['Aksi', 'Aktor', 'ID Target', 'Waktu (UTC)'],
      ...data.map((r) => [
        r.action,
        r.actor,
        r.targetId,
        r.createdAt.toISOString(),
      ]),
    ];
  } else if (type.data === 'performance') {
    filename = 'laporan-kinerja-mitra-agrinara.csv';
    const { growers, officers, parcels } = await partnerData(companyId.data);
    rows = [
      ['Peran', 'Nama', 'Status', 'Detail'],
      ...growers.map((g) => [
        'Petani Mitra',
        g.name,
        g.status,
        `${parcels.filter((p) => p.farmerId === g.id).length} lahan · ${g.address}`,
      ]),
      ...officers.map((o) => [
        'Petugas Lapangan',
        o.name,
        o.status,
        `${growers.filter((g) => g.officerId === o.id).length} petani binaan · ${o.email}`,
      ]),
    ];
  } else {
    filename = 'laporan-aktivitas-ai-agrinara.csv';
    const runs = (await companyAgentRuns(companyId.data, 100)) ?? [];
    rows = [
      ['ID', 'Trigger', 'Model', 'Status', 'Ringkasan', 'Tanggal'],
      ...runs.map((r) => [
        r.id,
        r.triggerType,
        r.modelName,
        r.status,
        r.resultSummary ?? '',
        r.createdAt.toISOString(),
      ]),
    ];
  }

  return new Response(toCsv(rows), {
    headers: {
      ...headers,
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
