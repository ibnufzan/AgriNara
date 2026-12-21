import Link from 'next/link';
import {
  ArrowUpRight,
  Handshake,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import {
  HeroStage,
  LandingMotionProvider,
  ParallaxMedia,
  Reveal,
  ReviewShowcase,
  StaggerGroup,
  StaggerItem,
} from './landing-motion';
import { Questions, Workflow, roles } from './sections';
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
      <StaggerGroup as="ul" className="benefits">
        {benefits.map(([Icon, title, body]) => (
          <StaggerItem key={title} as="li">
            <Icon aria-hidden size={34} />
            <div>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          </StaggerItem>
        ))}
      </StaggerGroup>
      <Reveal as="section" className="overview" id="solusi">
        <ParallaxMedia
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
        <StaggerGroup className="partners">
          {roles.map(({ icon: Icon, title }, index) => (
            <StaggerItem key={title} lift>
              <Icon size={42} aria-hidden />
              <div>
                <h3>{title}</h3>
                <p>{tasks[index]}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Reveal>
    </>
  );
}

function Ecosystem() {
  return (
    <Reveal as="section" className="ecosystem">
      <div>
        <h2>Satu platform, empat peran terhubung</h2>
        <p>
          Ikuti perjalanan pesanan dari kontrak perusahaan sampai barang
          diterima petani.
        </p>
      </div>
      <StaggerGroup as="ul">
        {roles.map(({ title, text }) => (
          <StaggerItem key={title} as="li" lift>
            <span aria-hidden />
            <h3>{title}</h3>
            <p>{text}</p>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </Reveal>
  );
}

function About() {
  return (
    <Reveal as="section" className="about" id="tentang">
      <ParallaxMedia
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
    </Reveal>
  );
}

export default function Home() {
  return (
    <LandingMotionProvider>
      <HeroStage />
      <div className="landing">
        <Overview />
        <Workflow />
        <ReviewShowcase />
        <Ecosystem />
        <About />
        <div id="faq">
          <Questions />
        </div>
        <Reveal as="section" className="start">
          <h2>Siap mengelola kemitraan tani Anda?</h2>
          <Link className="pill" href="/register?kind=company">
            Mulai kelola kontrak <ArrowUpRight size={19} />
          </Link>
        </Reveal>
      </div>
    </LandingMotionProvider>
  );
}
