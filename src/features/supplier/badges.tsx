export const orderStatusLabels: Record<string, string> = {
  CREATED: 'Menunggu',
  CONFIRMED: 'Dikonfirmasi',
  PREPARING: 'Diproses',
  READY: 'Siap Diambil',
  HANDED_OVER: 'Diserahkan',
  RECEIVED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  REJECTED: 'Ditolak',
};

export const orderStatusClass: Record<string, string> = {
  CREATED: 'bg-[#fff1d4] text-[#8a5300]',
  CONFIRMED: 'bg-[#dfedfc] text-[#0061a8]',
  PREPARING: 'bg-[#dfedfc] text-[#0061a8]',
  READY: 'bg-[#def8e2] text-[#08752a]',
  HANDED_OVER: 'bg-[#fff1d4] text-[#8a5300]',
  RECEIVED: 'bg-[#def8e2] text-[#08752a]',
  CANCELLED: 'bg-[#fee2e2] text-[#9e351c]',
  REJECTED: 'bg-[#fee2e2] text-[#9e351c]',
};

export function OrderStatusBadge({ status }: { status: string }) {
  const cls = orderStatusClass[status] ?? 'bg-[#eef2f7] text-[#3b4a58]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cls}`}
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
      <span className="inline-flex items-center rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#9e351c]">
        Habis
      </span>
    );
  }
  if (safeValue <= 5) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#fff1d4] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#8a5300]">
        Menipis
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#08752a]">
      Aman
    </span>
  );
}

const partnershipLabels: Record<string, string> = {
  active: 'Terhubung',
  pending: 'Menunggu persetujuan',
  inactive: 'Nonaktif',
};

const partnershipClass: Record<string, string> = {
  active: 'bg-[#def8e2] text-[#08752a]',
  pending: 'bg-[#fff1d4] text-[#8a5300]',
  inactive: 'bg-[#eef2f7] text-[#3b4a58]',
};

export function PartnershipStatusBadge({ status }: { status: string }) {
  const cls = partnershipClass[status] ?? 'bg-[#eef2f7] text-[#3b4a58]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cls}`}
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
