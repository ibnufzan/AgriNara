export default function OfficerLoading() {
  return (
    <div role="status" aria-live="polite" className="panel">
      <p className="font-medium text-[#113e30]">
        Memuat ruang kerja petugas lapangan...
      </p>
      <small className="mt-1">
        Mengambil data petani binaan, antrean verifikasi, dan pengadaan.
      </small>
    </div>
  );
}
