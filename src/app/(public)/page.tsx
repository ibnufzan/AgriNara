import Image from 'next/image';
import Link from 'next/link';
import { FieldPreview } from './field-preview';
import {
  ArrowDown,
  ArrowUpRight,
  CirclePlay,
  Bot,
  CheckCheck,
  ClipboardCheck,
  Handshake,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { Workflow, Questions, BudgetPreview, roles } from './sections';
import './landing.css';

const benefits = [
  [Sprout, 'Pantau kebun', 'Ikuti perkembangan tanaman dari laporan petani.'],
  [Sparkles, 'Rekomendasi AI', 'Bandingkan kebutuhan kebun dengan stok kios.'],
  [Handshake, 'Kemitraan terpadu', 'Hubungkan kontrak, lahan, dan mitra.'],
  [ShieldCheck, 'Escrow Guard', 'Telusuri penggunaan modal tiap kontrak.'],
] as const;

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
          src="/images/petani.webp"
          width={1240}
          height={610}
          alt="Petani menggunakan tablet di kebun"
          sizes="(max-width: 700px) 95vw, 40vw"
        />
        <div>
          <span className="topic">Solusi AgriNara</span>
          <h2>Satu kemitraan, empat peran</h2>
          <p>
            Dari laporan pertama hingga penyerahan barang, setiap mitra bekerja
            dengan catatan kontrak yang sama.
          </p>
        </div>
        <div className="partners">
          {roles.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon size={34} aria-hidden />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Review() {
  return (
    <section className="review">
      <div>
        <span className="topic">Agentic AI</span>
        <h2>Petugas memegang keputusan akhir</h2>
        <p>
          Jika stok kios habis, agen AI membandingkan pemasok lain. Petugas
          meninjau selisih harga dan sisa modal sebelum menyetujui perubahan
          pesanan.
        </p>
      </div>
      <div className="laptop">
        <BudgetPreview />
      </div>
      <ol>
        <li>
          <Bot aria-hidden />
          AI membandingkan pilihan
        </li>
        <li>
          <ClipboardCheck aria-hidden />
          Petugas meninjau usulan
        </li>
        <li>
          <CheckCheck aria-hidden />
          Kios menerima pesanan yang disetujui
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
