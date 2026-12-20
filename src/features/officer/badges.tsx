export const riskLabels: Record<string, string> = {
  LOW: 'Risiko rendah',
  MEDIUM: 'Risiko sedang',
  HIGH: 'Risiko tinggi',
};

export const riskClass: Record<string, string> = {
  LOW: 'bg-[#daf4df] text-[#11633b]',
  MEDIUM: 'bg-[#fff1ca] text-[#815007]',
  HIGH: 'bg-[#fee2e2] text-[#9e351c]',
};

export const reportStatusLabels: Record<string, string> = {
  DRAFT: 'Draf',
  SUBMITTED: 'Menunggu verifikasi',
  VERIFIED: 'Terverifikasi',
  REJECTED: 'Ditolak',
  REVISION_REQUESTED: 'Perlu revisi',
};

export const reportStatusClass: Record<string, string> = {
  DRAFT: 'bg-[#eef1f3] text-[#52685e]',
  SUBMITTED: 'bg-[#fff1ca] text-[#815007]',
  VERIFIED: 'bg-[#daf4df] text-[#11633b]',
  REJECTED: 'bg-[#fee2e2] text-[#9e351c]',
  REVISION_REQUESTED: 'bg-[#fff1ca] text-[#815007]',
};

export const tradeStatusLabels: Record<string, string> = {
  PENDING_APPROVAL: 'Menunggu persetujuan',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
  REVISION_REQUESTED: 'Perlu revisi',
  CREATED: 'Dipesan',
  CONFIRMED: 'Dikonfirmasi',
  PREPARING: 'Disiapkan',
  READY: 'Siap diambil',
  HANDED_OVER: 'Diserahkan',
  RECEIVED: 'Diterima',
  CANCELLED: 'Dibatalkan',
};

export const tradeStatusClass: Record<string, string> = {
  PENDING_APPROVAL: 'bg-[#fff1ca] text-[#815007]',
  APPROVED: 'bg-[#daf4df] text-[#11633b]',
  REJECTED: 'bg-[#fee2e2] text-[#9e351c]',
  REVISION_REQUESTED: 'bg-[#fff1ca] text-[#815007]',
  CREATED: 'bg-[#eef1f3] text-[#52685e]',
  CONFIRMED: 'bg-[#daf4df] text-[#11633b]',
  PREPARING: 'bg-[#fff1ca] text-[#815007]',
  READY: 'bg-[#daf4df] text-[#11633b]',
  HANDED_OVER: 'bg-[#fff1ca] text-[#815007]',
  RECEIVED: 'bg-[#daf4df] text-[#11633b]',
  CANCELLED: 'bg-[#fee2e2] text-[#9e351c]',
};

export function RiskBadge({ risk }: { risk: string }) {
  const cls = riskClass[risk] ?? 'bg-[#eef1f3] text-[#52685e]';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>
      {riskLabels[risk] ?? risk}
    </span>
  );
}

export function ReportStatusBadge({ status }: { status: string }) {
  const cls = reportStatusClass[status] ?? 'bg-[#eef1f3] text-[#52685e]';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>
      {reportStatusLabels[status] ?? status}
    </span>
  );
}

export function TradeStatusBadge({ status }: { status: string }) {
  const cls = tradeStatusClass[status] ?? 'bg-[#eef1f3] text-[#52685e]';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>
      {tradeStatusLabels[status] ?? status}
    </span>
  );
}

export function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
