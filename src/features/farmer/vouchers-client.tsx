'use client';

import { useState } from 'react';
import { Store, Ticket } from 'lucide-react';
import {
  ConfirmReceiptButton,
  CopyCodeButton,
} from '@/features/farmer/actions';
import { VoucherQrModal } from '@/features/farmer/ui';
import { TradeStatusBadge } from '@/features/officer/badges';

export type FarmerVoucherFilter = 'ALL' | 'ACTIVE' | 'USED' | 'EXPIRED';

export type SerializedFarmerVoucher = {
  orderId: string;
  title: string;
  itemSummary: string;
  supplier: string;
  number: string;
  totalLabel: string;
  orderStatus: string;
  voucherCode: string | null;
  expiresText?: string;
  isActive: boolean;
  isUsed: boolean;
  isExpired: boolean;
};

export function FarmerVouchersClient({
  vouchers,
  initialFilter,
}: {
  vouchers: SerializedFarmerVoucher[];
  initialFilter: FarmerVoucherFilter;
}) {
  const [filter, setFilter] = useState<FarmerVoucherFilter>(initialFilter);

  const activeCount = vouchers.filter((r) => r.isActive).length;
  const usedCount = vouchers.filter((r) => r.isUsed).length;
  const expiredCount = vouchers.filter((r) => r.isExpired).length;

  const filtered = vouchers.filter((row) => {
    if (filter === 'ACTIVE') return row.isActive;
    if (filter === 'USED') return row.isUsed;
    if (filter === 'EXPIRED') return row.isExpired;
    return true;
  });

  return (
    <>
      <div className="title">
        <div>
          <h1>Voucher</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Voucher pengambilan produk di kios mitra AgriNara.
          </p>
        </div>
        <span className="inline-flex min-h-[36px] items-center rounded-full bg-[#def8e2] px-3.5 py-1 text-sm font-semibold text-[#08752a] tabular-nums">
          Tersedia: {activeCount}
        </span>
      </div>

      <nav
        aria-label="Filter status voucher"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {(
          [
            ['ALL', 'Semua', vouchers.length],
            ['ACTIVE', 'Aktif', activeCount],
            ['USED', 'Terpakai', usedCount],
            ['EXPIRED', 'Kedaluwarsa', expiredCount],
          ] as const
        ).map(([key, label, count]) => {
          const isCurrent = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={isCurrent}
              className={
                'inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{label}</span>
              <span
                className={
                  'inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ' +
                  (isCurrent
                    ? 'bg-white/20 text-white'
                    : 'bg-[#eef2f7] text-[#3b4a58]')
                }
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {!filtered.length ? (
        <section className="panel">
          <div className="empty">
            <Ticket size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada voucher pada filter ini.
            </p>
            <small className="text-[#3b4a58]">
              Voucher terbit otomatis setelah petugas menyetujui pengadaan dan
              kios mitra mengonfirmasi pesanan.
            </small>
          </div>
        </section>
      ) : (
        <div>
          {filtered.map((item) => (
            <article key={item.orderId} className="panel">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <span
                    className={
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ' +
                      (item.isActive
                        ? 'bg-[#fff1d4] text-[#cf8100]'
                        : 'bg-[#edf9f0] text-[#08a630]')
                    }
                  >
                    <Ticket size={22} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base">{item.title}</h2>
                      <TradeStatusBadge status={item.orderStatus} />
                      {item.isExpired && (
                        <span className="inline-flex rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-xs font-semibold text-[#9e351c]">
                          Kedaluwarsa
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#101719]">{item.itemSummary}</p>
                    <p className="flex items-center gap-1.5 text-xs text-[#3b4a58]">
                      <Store size={14} aria-hidden="true" />
                      <span>{item.supplier}</span> · <span>{item.number}</span>{' '}
                      ·{' '}
                      <strong className="text-[#101719] tabular-nums">
                        {item.totalLabel}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.isActive && item.voucherCode && (
                    <>
                      <CopyCodeButton code={item.voucherCode} />
                      <VoucherQrModal
                        code={item.voucherCode}
                        title={item.title}
                        supplier={item.supplier}
                        expiresLabel={item.expiresText}
                      />
                    </>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 border-t border-[#dce5f0] pt-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#3b4a58]">Kode Voucher</span>
                  <div className="mt-0.5 break-all font-mono font-semibold text-[#101719]">
                    {item.isActive && item.voucherCode
                      ? item.voucherCode
                      : item.orderStatus === 'CREATED'
                        ? 'Menunggu konfirmasi kios'
                        : 'Sudah divalidasi / selesai'}
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className="text-[#3b4a58]">Berlaku s.d.</span>
                  <div className="mt-0.5 font-semibold text-[#101719]">
                    {item.expiresText ?? '-'}
                  </div>
                </div>
              </div>

              {item.orderStatus === 'HANDED_OVER' && (
                <div className="mt-4 rounded-xl border border-[#f5dfa6] bg-[#fcf8ee] p-4 text-xs text-[#8a5300]">
                  <p className="font-medium">
                    Kios telah mencatat penyerahan barang. Konfirmasi di bawah
                    hanya jika seluruh barang sudah Anda terima dengan sesuai.
                  </p>
                  <ConfirmReceiptButton orderId={item.orderId} />
                </div>
              )}

              {item.orderStatus === 'RECEIVED' && (
                <p className="mt-3 rounded-xl bg-[#def8e2] p-3 text-xs font-semibold text-[#08752a]">
                  Barang telah diterima. Penyelesaian virtual selesai tercatat
                  di menu Modal Kemitraan.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
