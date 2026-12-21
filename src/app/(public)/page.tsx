import Image from 'next/image';
import Link from 'next/link';
import { FieldPreview } from './field-preview';
import {
  ArrowDown,
  ArrowUpRight,
  CirclePlay,
  TriangleAlert,
  Leaf,
  Bot,
  CheckCheck,
  ClipboardCheck,
  Handshake,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { Workflow, Questions, roles } from './sections';
import './landing.css';

const benefits = [
  [Sprout, 'Pantau kebun', 'Ikuti perkembangan tanaman dari laporan petani.'],
  [Sparkles, 'Rekomendasi AI', 'Bandingkan kebutuhan kebun dengan stok kios.'],
  [Handshake, 'Kemitraan terpadu', 'Hubungkan kontrak, lahan, dan mitra.'],
  [ShieldCheck, 'Escrow Guard', 'Telusuri penggunaan modal tiap kontrak.'],
] as const;

const tasks = [
  'Kelola kontrak dan modal.',
  'Periksa laporan kebun.',
  'Catat kegiatan budidaya.',
  'Proses pesanan mitra.',
];

function Overview() {
  return (
    <>
      <ul className="benefits">
        {benefits.map(([Icon, title, body]) => (
          <li key={title}>
            <Icon aria-hidden size={34} />
            <div>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <section className="overview" id="solusi">
        <Image
          src="/images/petani-agrinara.webp"
          width={900}
          height={900}
          alt="Petani menggunakan tablet di kebun"
          sizes="(max-width: 700px) 95vw, 40vw"
        />
        <div>
          <span className="topic">Solusi AgriNara</span>
          <h2>Satu platform untuk ekosistem pertanian</h2>
          <p>
            Dari laporan pertama hingga penyerahan barang, setiap mitra bekerja
            dengan catatan kontrak yang sama.
          </p>
        </div>
        <div className="partners">
          {roles.map(({ icon: Icon, title }, index) => (
            <div key={title}>
              <Icon size={42} aria-hidden />
              <div>
                <h3>{title}</h3>
                <p>{tasks[index]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Ecosystem() {
  return (
    <section className="ecosystem">
      <div>
        <h2>Satu platform, empat peran terhubung</h2>
        <p>
          Ikuti perjalanan pesanan dari kontrak perusahaan sampai barang
          diterima petani.
        </p>
      </div>
      <ul>
        {roles.map(({ title, text }) => (
          <li key={title}>
            <span aria-hidden />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Insights() {
  return (
    <figure className="laptop">
      <div className="screen">
        <figcaption>
          <Sprout size={16} />
          AgriNara <span>Simulasi</span>
        </figcaption>
        <div className="sidebar" aria-hidden="true">
          <span>Ringkasan</span>
          <span>Kontrak tani</span>
          <span>Monitoring</span>
          <strong>Insight AI</strong>
          <span>Pengadaan</span>
          <span>Riwayat</span>
        </div>
        <div className="insights">
          <strong>Insight AI AgriNara</strong>
          <div>
            <TriangleAlert />
            <span>
              Risiko serangan ulat<small>Periksa daun cabai di Blok A</small>
            </span>
          </div>
          <div>
            <Leaf />
            <span>
              Rekomendasi pemupukan
              <small>Tinjau jadwal pemupukan berikutnya</small>
            </span>
          </div>
          <div>
            <ShieldCheck />
            <span>
              Escrow Guard<small>Modal tersedia Rp5.000.000</small>
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}

function Review() {
  return (
    <section className="review">
      <div>
        <span className="topic">Keunggulan AgriNara</span>
        <h2>Agentic AI dengan Human-in-the-Loop</h2>
        <p>
          Jika stok kios habis, agen AI membandingkan pemasok lain. Petugas
          meninjau selisih harga dan sisa modal sebelum menyetujui perubahan
          pesanan.
        </p>
      </div>
      <Insights />
      <ol>
        <li>
          <Bot aria-hidden />
          AI menganalisis
        </li>
        <li>
          <ClipboardCheck aria-hidden />
          Petugas meninjau
        </li>
        <li>
          <CheckCheck aria-hidden />
          Kios menindaklanjuti
        </li>
      </ol>
    </section>
  );
}

function About() {
  return (
    <section className="about" id="tentang">
      <Image
        src="/images/lahan.webp"
        width={1240}
        height={610}
        alt="Lahan pertanian di kaki pegunungan"
        sizes="(max-width: 700px) 95vw, 42vw"
      />
      <div>
        <span className="topic">Tentang AgriNara</span>
        <h2>Setiap pembelian berawal dari kebutuhan di kebun</h2>
        <p>
          Kami membangun AgriNara agar perusahaan dan petani bisa menelusuri
          alasan di balik setiap pembelian, dari foto kondisi tanaman hingga
          bukti penerimaan barang di kios.
        </p>
        <Link href="/tentang">
          Kenali AgriNara <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <Image
          src="/images/kebun.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div className="wrap stage">
          <div className="intro">
            <h1>
              Kemitraan tani,
              <br />
              lebih terkendali.
            </h1>
            <p>
              Pantau perkembangan kebun, kelola modal, dan koordinasikan
              pengadaan untuk petani mitra dalam satu platform.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link className="pill" href="/register?kind=company">
                Mulai kelola kontrak <ArrowUpRight size={20} />
              </Link>
              <a className="pill outline-pill" href="#cara-kerja">
                <CirclePlay size={19} /> Lihat cara kerja
              </a>
            </div>
          </div>
          <FieldPreview />
          <a className="explore" href="#cara-kerja">
            <ArrowDown size={17} /> Jelajahi AgriNara
          </a>
        </div>
      </section>
      <div className="landing">
        <Overview />
        <Workflow />
        <Review />
        <Ecosystem />
        <About />
        <div id="faq">
          <Questions />
        </div>
        <section className="start">
          <h2>Siap mengelola kemitraan tani Anda?</h2>
          <Link className="pill" href="/register?kind=company">
            Mulai kelola kontrak <ArrowUpRight size={19} />
          </Link>
        </section>
      </div>
    </>
  );
}
