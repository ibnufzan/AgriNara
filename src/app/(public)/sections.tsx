import type { SVGProps } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronDown,
  Handshake,
  Sparkles,
  Building2,
  ClipboardCheck,
  Sprout,
  Store,
  UserRound,
} from 'lucide-react';
import {
  FaqAccordion,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './landing-motion';

const steps = [
  [
    'Sepakati kontrak tani',
    'Perusahaan dan petani menyepakati lahan, target panen, jadwal, ' +
      'dan alokasi modal. Setelah petani menyetujui kontrak, perusahaan ' +
      'mengaktifkannya.',
  ],
  [
    'Pantau kondisi kebun',
    'Petani mengirim foto dan laporan perkembangan. Petugas lapangan ' +
      'memeriksa kondisi kebun dan memverifikasi laporan.',
  ],
  [
    'Tinjau rekomendasi AI',
    'Agen AI membandingkan cuaca, fase tanaman, sisa modal, harga, ' +
      'dan stok kios. Petugas bisa menyetujui, menolak, atau meminta ' +
      'revisi.',
  ],
  [
    'Ambil barang di kios',
    'Setelah persetujuan, sistem mencadangkan modal dan stok. Kios ' +
      'mengonfirmasi pesanan, lalu petani menunjukkan voucher untuk ' +
      'mengambil barang.',
  ],
  [
    'Catat penyelesaian',
    'Kios memvalidasi voucher dan mencatat penyerahan. Konfirmasi ' +
      'penerimaan dari petani menjadi dasar penyelesaian transaksi ' +
      'virtual.',
  ],
];

function Heading({ title, page }: { title: string; page: boolean }) {
  const Tag = page ? 'h1' : 'h2';
  return <Tag className="headline">{title}</Tag>;
}

const stepIcons = [Handshake, Sprout, Sparkles, Store, ClipboardCheck] as const;

export function Workflow({ page = false }) {
  if (!page) {
    return (
      <section className="workflow" id="cara-kerja">
        <div className="workflow-intro">
          <Reveal>
            <span className="topic">Cara Kerja</span>
            <h2>Dari kontrak hingga barang diterima</h2>
            <p>
              Lima tahap terhubung untuk memastikan setiap kebutuhan budidaya
              tercatat, diverifikasi petugas, dan tersalurkan tepat guna
              melalui kios mitra.
            </p>
          </Reveal>
        </div>
        <StaggerGroup as="ol" className="workflow-steps">
          {steps.map(([title, body], index) => {
            const Icon = stepIcons[index];
            return (
              <StaggerItem key={title} as="li">
                <Icon className="workflow-icon" aria-hidden size={42} />
                <div className="workflow-copy">
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
                {index < steps.length - 1 && (
                  <ChevronDown className="workflow-arrow" aria-hidden />
                )}
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>
    );
  }

  return (
    <section className="wrap block-space split" id="cara-kerja">
      <div>
        <Heading title="Dari kontrak hingga barang diterima" page={page} />
        <p className="lead">
          Saat laporan kebun dan catatan belanja tercecer di berbagai
          percakapan, perusahaan sulit menelusuri penggunaan modal. AgriNara
          menghubungkan setiap pengadaan dengan kontrak taninya.
        </p>
      </div>
      <ol>
        {steps.map(([title, body], i) => (
          <li key={title} className="step">
            <span>{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FarmerIcon({
  size = 24,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M8 8V6.2a4 4 0 0 1 8 0V8" />
      <path d="M4.5 8h15" />
      <path d="M8.5 8v1.5a3.5 3.5 0 0 0 7 0V8" />
      <path d="M4 21a8 6.5 0 0 1 16 0" />
    </svg>
  );
}

export const roles = [
  {
    icon: Building2,
    title: 'Perusahaan',
    text:
      'Lihat kontrak aktif, perkembangan lahan, dan penggunaan modal ' +
      'setiap mitra.',
  },
  {
    icon: UserRound,
    title: 'Petugas lapangan',
    text:
      'Verifikasi laporan kebun dan tinjau alasan di balik usulan ' +
      'pengadaan AI.',
  },
  {
    icon: FarmerIcon,
    title: 'Petani',
    text:
      'Cek jadwal budidaya, laporkan kondisi tanaman, dan gunakan ' +
      'voucher di kios mitra.',
  },
  {
    icon: Store,
    title: 'Kios tani',
    text:
      'Kelola stok dan harga, konfirmasi pesanan, lalu catat penyerahan ' +
      'barang.',
  },
];

export function Solutions({ page = false }) {
  return (
    <section className="solutions">
      <div className="wrap block-space">
        <Heading title="Satu kemitraan, empat peran" page={page} />
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4 my-14">
          {roles.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="mb-5" size={30} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div className="split feature">
          <div>
            <h2 className="text-3xl tracking-tight">Escrow Guard</h2>
            <p>
              Setiap kontrak memiliki catatan modal virtual. Perusahaan bisa
              melihat berapa yang masih tersedia, dicadangkan untuk pesanan,
              atau sudah digunakan.
            </p>
            <h2 className="text-3xl tracking-tight mt-10">
              Keputusan di tangan petugas
            </h2>
            <p>
              Jika kios kehabisan stok, agen AI meninjau pilihan pemasok lain.
              Petugas memeriksa perubahan harga dan alasan rekomendasi sebelum
              menyetujui pengadaan.
            </p>
          </div>
          <BudgetPreview />
        </div>
      </div>
    </section>
  );
}

function BudgetPreview() {
  return (
    <figure className="preview">
      <figcaption>Dashboard perusahaan · Simulasi</figcaption>
      <h3>Kontrak cabai merah</h3>
      <p>Kebun Cisarua</p>
      <div className="mt-7 flex justify-between">
        Modal virtual <strong>Rp10.000.000</strong>
      </div>
      <div className="flex overflow-hidden rounded-full h-3 my-5" aria-hidden>
        <span className="w-1/2 bg-green-700" />
        <span className="w-1/5 bg-amber-400" />
        <span className="grow bg-slate-400" />
      </div>
      {[
        ['Tersedia', 'Rp5.000.000', 'bg-green-700'],
        ['Dicadangkan', 'Rp2.000.000', 'bg-amber-400'],
        ['Tersalurkan', 'Rp3.000.000', 'bg-slate-400'],
      ].map(([label, value, color]) => (
        <div key={label} className="flex items-center gap-2 mt-3">
          <span className={'size-2 rounded-full ' + color} />
          {label}
          <strong className="ml-auto">{value}</strong>
        </div>
      ))}
    </figure>
  );
}

const questions = [
  [
    'Apa itu kontrak tani?',
    'Perusahaan dan petani menyepakati komoditas, dukungan budidaya, ' +
      'target produksi, serta ketentuan penyerahan hasil panen sebelum ' +
      'musim tanam.',
  ],
  [
    'Apakah modal virtual bisa dicairkan?',
    'Tidak. Escrow Guard mencatat alokasi dan penggunaan modal secara ' +
      'virtual untuk pengadaan barang. AgriNara tidak menyimpan atau ' +
      'mentransfer uang.',
  ],
  [
    'Bisakah AI memesan barang sendiri?',
    'Setiap usulan pengadaan memerlukan persetujuan petugas yang ' +
      'berwenang. AI membantu membandingkan pilihan dan menjelaskan ' +
      'pertimbangannya.',
  ],
  [
    'Bagaimana cara menggunakan voucher?',
    'Tunjukkan voucher yang masih berlaku kepada kios yang tertera. ' +
      'Kios memeriksa voucher sekali pakai, lalu Anda mengonfirmasi ' +
      'penerimaan barang.',
  ],
  [
    'Siapa yang bisa mendaftar?',
    'Perusahaan dan kios dapat mendaftar langsung. Petugas menerima ' +
      'undangan perusahaan. Petani bergabung melalui undangan atau ' +
      'persetujuan kemitraan.',
  ],
  [
    'Siapa yang dapat melihat data kebun?',
    'Akses mengikuti perusahaan dan penugasan. Petugas hanya dapat ' +
      'melihat petani binaannya. Kios hanya memperoleh informasi yang ' +
      'relevan dengan pesanan.',
  ],
  [
    'Bagaimana saya mulai memakai AgriNara?',
    'Setelah akun perusahaan terverifikasi, lengkapi profil, undang ' +
      'petugas dan petani, lalu susun kontrak untuk lahan mitra.',
  ],
] as const;

export function Questions({ page = false }) {
  const content = (
    <>
      <Heading title="Pertanyaan umum" page={page} />
      <FaqAccordion items={questions} stagger={!page} />
    </>
  );

  if (!page) {
    return (
      <Reveal as="section" className="wrap block-space split">
        {content}
      </Reveal>
    );
  }

  return <section className="wrap block-space split">{content}</section>;
}

export function CallToAction() {
  return (
    <section className="cta">
      <div className="wrap flex flex-wrap items-center justify-between gap-7">
        <h2 className="headline">Kelola kemitraan Anda</h2>
        <Link className="pill" href="/register">
          Daftar AgriNara <ArrowUpRight size={19} />
        </Link>
      </div>
    </section>
  );
}
