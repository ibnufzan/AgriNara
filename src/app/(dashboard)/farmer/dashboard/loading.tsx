export default function FarmerLoading() {
  return (
    <div role="status" aria-live="polite" className="panel">
      <p className="font-medium text-[#113e30]">
        Memuat beranda petani mitra...
      </p>
      <small className="mt-1">
        Mengambil data kontrak, jadwal budidaya, laporan, dan voucher Anda.
      </small>
    </div>
  );
}
