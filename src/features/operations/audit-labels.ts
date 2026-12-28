export type AuditTone = 'green' | 'blue' | 'amber' | 'red' | 'neutral';

export type AuditActionMeta = {
  title: string;
  category: string;
  tone: AuditTone;
};

const EXACT_ACTIONS: Record<string, AuditActionMeta> = {
  'agent.procurement_draft_created': {
    title: 'Agen AI membuat draf rekomendasi pengadaan',
    category: 'Agen AI',
    tone: 'green',
  },
  'procurement.create': {
    title: 'Permintaan pengadaan dibuat',
    category: 'Pengadaan',
    tone: 'blue',
  },
  'procurement.approved': {
    title: 'Permintaan pengadaan disetujui',
    category: 'Pengadaan',
    tone: 'green',
  },
  'procurement.rejected': {
    title: 'Permintaan pengadaan ditolak',
    category: 'Pengadaan',
    tone: 'red',
  },
  'procurement.revision_requested': {
    title: 'Revisi pengadaan diminta petugas',
    category: 'Pengadaan',
    tone: 'amber',
  },
  'order.confirm': {
    title: 'Pesanan dikonfirmasi oleh kios mitra',
    category: 'Pesanan',
    tone: 'blue',
  },
  'order.prepare': {
    title: 'Pesanan sedang disiapkan di kios',
    category: 'Pesanan',
    tone: 'blue',
  },
  'order.ready': {
    title: 'Pesanan siap diambil oleh petani',
    category: 'Pesanan',
    tone: 'green',
  },
  'order.handover': {
    title: 'Barang diserahkan ke petani mitra',
    category: 'Pesanan',
    tone: 'green',
  },
  'order.confirm-receipt': {
    title: 'Penerimaan barang dikonfirmasi petani',
    category: 'Pesanan',
    tone: 'green',
  },
  'order.cancel': {
    title: 'Pesanan dibatalkan dan saldo dilepas',
    category: 'Pesanan',
    tone: 'red',
  },
  'order.reject': {
    title: 'Pesanan ditolak oleh kios mitra',
    category: 'Pesanan',
    tone: 'red',
  },
  'farm.create': {
    title: 'Data lahan baru ditambahkan',
    category: 'Lahan',
    tone: 'green',
  },
  'farmer.assign': {
    title: 'Petugas lapangan ditugaskan ke petani',
    category: 'Kemitraan',
    tone: 'neutral',
  },
  'officer.update': {
    title: 'Data petugas lapangan diperbarui',
    category: 'Kemitraan',
    tone: 'neutral',
  },
  'supplier.add': {
    title: 'Kios mitra baru didaftarkan',
    category: 'Kios Mitra',
    tone: 'green',
  },
  'supplier.active': {
    title: 'Status kios mitra diaktifkan',
    category: 'Kios Mitra',
    tone: 'green',
  },
  'partner.accept': {
    title: 'Undangan kemitraan diterima',
    category: 'Kemitraan',
    tone: 'green',
  },
  'activation.issue': {
    title: 'Tautan aktivasi akun diterbitkan',
    category: 'Akun',
    tone: 'neutral',
  },
  'activation.accept': {
    title: 'Aktivasi akun berhasil diselesaikan',
    category: 'Akun',
    tone: 'green',
  },
};

export function describeAuditAction(action: string): AuditActionMeta {
  const exact = EXACT_ACTIONS[action];
  if (exact) return exact;

  if (action.startsWith('demo.dataset.')) {
    return {
      title: 'Sinkronisasi data simulasi operasional',
      category: 'Simulasi',
      tone: 'neutral',
    };
  }

  if (action.startsWith('agent.')) {
    return {
      title: 'Aktivitas eksekusi agen AI operasional',
      category: 'Agen AI',
      tone: 'green',
    };
  }

  const normalized = action
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    title: normalized
      ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
      : 'Aktivitas operasional tercatat',
    category: 'Sistem',
    tone: 'neutral',
  };
}
