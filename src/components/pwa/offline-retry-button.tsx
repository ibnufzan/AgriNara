'use client';

import { RefreshCw } from 'lucide-react';

export function OfflineRetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0b3d2c] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#11503a] cursor-pointer"
    >
      <RefreshCw size={16} aria-hidden="true" />
      <span>Coba muat ulang</span>
    </button>
  );
}
