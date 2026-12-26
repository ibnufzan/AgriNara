import { Loader2 } from 'lucide-react';

export default function CompanyLoading() {
  return (
    <div aria-busy="true" role="status" className="space-y-4">
      <div className="title">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-[#e8eff5]" />
          <div className="h-4 w-72 max-w-full rounded-md bg-[#f1f5f9]" />
        </div>
      </div>

      <section className="panel flex min-h-[180px] items-center justify-center gap-2.5 text-sm font-medium text-[#3b4a58]">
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
