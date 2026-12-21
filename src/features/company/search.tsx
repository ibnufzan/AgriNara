'use client';

import { Search } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function CompanySearch({ action }: { action: string }) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        event.defaultPrevented || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k'
      ) return;
      event.preventDefault();
      field.current?.focus();
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  return (
    <form action={action} className="company-search">
      <button type="submit" aria-label="Cari kontrak">
        <Search size={19} aria-hidden />
      </button>
      <input
        ref={field}
        name="q"
        type="search"
        maxLength={120}
        aria-label="Cari data, kontrak, petani, atau laporan"
        aria-keyshortcuts="Control+K Meta+K"
        placeholder="Cari data, kontrak, petani, atau laporan..."
      />
      <kbd aria-hidden>⌘ K</kbd>
    </form>
  );
}
