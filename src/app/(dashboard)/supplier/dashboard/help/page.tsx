import { SupplierHelpClient } from '@/features/supplier/help-client';

export default function SupplierHelpPage() {
  return (
    <>
      <div className="title">
        <div>
          <h1>Bantuan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Temukan panduan, FAQ, dan dukungan penggunaan AgriNara.
          </p>
        </div>
      </div>

      <SupplierHelpClient />
    </>
  );
}
