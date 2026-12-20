export default function SupplierLoading() {
  return (
    <div role="status" aria-live="polite" className="panel">
      <p className="font-medium text-[#113e30]">
        Memuat operasional kios mitra...
      </p>
      <small className="mt-1">
        Mengambil data pesanan masuk, validasi voucher, persediaan, dan
        settlement virtual Anda.
      </small>
    </div>
  );
}
