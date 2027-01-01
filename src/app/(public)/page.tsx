import Link from 'next/link';
import {
  ArrowUpRight,
  CloudRain,
  Coins,
  Handshake,
  Settings,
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

const challenges = [
  [
    Coins,
    'Modal Tidak Tepat Sasaran',
    'Dana tunai berisiko disalahgunakan dan tidak sesuai kebutuhan budidaya.',
  ],
  [
    CloudRain,
    'Risiko Budidaya Tinggi',
    'Perubahan cuaca dan hama dapat menurunkan hasil panen.',
  ],
  [
    Settings,
    'Operasional Kurang Efisien',
    'Perhitungan kebutuhan, pencarian kios, dan koordinasi masih dilakukan manual.',
  ],
] as const;

const tasks = [
  'Kelola kontrak aktif, pantau perkembangan lahan, dan alokasi modal tiap mitra.',
  'Verifikasi laporan kebun, tinjau alasan rekomendasi AI, dan setujui pengadaan.',
  'Cek jadwal budidaya, kirim laporan kondisi tanaman, dan gunakan voucher di kios mitra.',
  'Kelola stok dan harga, konfirmasi pesanan, validasi voucher, dan catat penyerahan barang.',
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
      <Reveal as="section" className="challenges" id="permasalahan">
        <div>
          <span className="topic">Permasalahan di Lapangan</span>
          <h2>Tantangan Kemitraan Pertanian Saat Ini</h2>
          <p>
            Pengelolaan contract farming masih menghadapi berbagai kendala yang
            menghambat produktivitas dan kepastian hasil.
          </p>
        </div>
        <StaggerGroup as="ul" className="challenge-list">
          {challenges.map(([Icon, title, body]) => (
            <StaggerItem key={title} as="li" lift>
              <Icon aria-hidden size={36} strokeWidth={1.85} />
              <h3>{title}</h3>
              <p>{body}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Reveal>
      <Reveal as="section" className="overview" id="solusi">
        <ParallaxMedia
          src="/images/petani-agrinara.webp"
          width={900}
          height={900}
          alt="Petani menggunakan tablet di kebun"
          sizes="(max-width: 740px) 92vw, 46vw"
        />
        <div>
          <span className="topic">Solusi AgriNara</span>
          <h2>Satu platform untuk ekosistem pertanian</h2>
          <p>
            Menghubungkan perusahaan, petani, kios tani, dan petugas lapangan
            dalam pengelolaan budidaya yang terintegrasi dan transparan.
          </p>
        </div>
        <StaggerGroup className="partners">
          {roles.map(({ icon: Icon, title }, index) => (
            <StaggerItem key={title} lift>
              <Icon size={36} aria-hidden />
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

export default function Home() {
  return (
    <LandingMotionProvider>
      <HeroStage />
      <div className="landing">
        <Overview />
        <Workflow />
        <ReviewShowcase />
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
