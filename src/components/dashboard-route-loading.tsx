import { Loader2 } from 'lucide-react';

export function DashboardRouteLoading() {
  return (
    <div aria-busy="true" role="status" className="space-y-4">
      <section className="panel flex min-h-[200px] items-center justify-center gap-2.5 text-sm font-medium text-[#3b4a58]">
        <Loader2
          size={18}
          aria-hidden="true"
          className="animate-spin text-[#08a630]"
        />
        <span>Memuat halaman...</span>
      </section>
    </div>
  );
}
