'use client';

export default function CompanyError({ retry }: { retry: () => void }) {
  return (
    <section className="panel">
      <h2>Data kemitraan belum dapat dimuat</h2>
      <p role="alert">Periksa koneksi Anda dan coba kembali.</p>
      <button className="secondary" onClick={retry}>
        Coba lagi
      </button>
    </section>
  );
}
