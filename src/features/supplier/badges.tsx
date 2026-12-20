export const orderStatusLabels: Record<string, string> = {
  CREATED: 'Pesanan baru',
  CONFIRMED: 'Dikonfirmasi',
  PREPARING: 'Sedang disiapkan',
  READY: 'Siap diambil',
  HANDED_OVER: 'Diserahkan ke petani',
  RECEIVED: 'Selesai diterima',
  CANCELLED: 'Dibatalkan',
  REJECTED: 'Ditolak',
};

export const orderStatusClass: Record<string, string> = {
  CREATED: 'bg-[#fff1ca] text-[#815007]',
  CONFIRMED: 'bg-[#daf4df] text-[#11633b]',
  PREPARING: 'bg-[#fff1ca] text-[#815007]',
  READY: 'bg-[#daf4df] text-[#11633b]',
  HANDED_OVER: 'bg-[#fff1ca] text-[#815007]',
  RECEIVED: 'bg-[#daf4df] text-[#11633b]',
  CANCELLED: 'bg-[#fee2e2] text-[#9e351c]',
  REJECTED: 'bg-[#fee2e2] text-[#9e351c]',
};

export function OrderStatusBadge({ status }: { status: string }) {
  const cls = orderStatusClass[status] ?? 'bg-[#eef1f3] text-[#52685e]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}
    >
      {orderStatusLabels[status] ?? status}
    </span>
  );
}

export function StockStatusBadge({ available }: { available: string }) {
  const value = Number(available);
  const safeValue = Number.isFinite(value) ? value : 0;

  if (safeValue <= 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-[#9e351c]">
        Stok habis
      </span>
    );
  }
  if (safeValue <= 5) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#fff1ca] px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-[#815007]">
        Stok menipis
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#daf4df] px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-[#11633b]">
      Stok aman
    </span>
  );
}

const partnershipLabels: Record<string, string> = {
  active: 'Mitra aktif',
  pending: 'Menunggu persetujuan',
  inactive: 'Nonaktif',
};

const partnershipClass: Record<string, string> = {
  active: 'bg-[#daf4df] text-[#11633b]',
  pending: 'bg-[#fff1ca] text-[#815007]',
  inactive: 'bg-[#eef1f3] text-[#52685e]',
};

export function PartnershipStatusBadge({ status }: { status: string }) {
  const cls = partnershipClass[status] ?? 'bg-[#eef1f3] text-[#52685e]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}
    >
      {partnershipLabels[status] ?? status}
    </span>
  );
}

export function dateTimeLabel(date: Date | string) {
  return (
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(date)) + ' WIB'
  );
}
