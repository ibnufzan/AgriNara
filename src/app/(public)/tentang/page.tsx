import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Compass,
  FileSearch,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import {
  LandingMotionProvider,
  ParallaxMedia,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../landing-motion';
import './tentang.css';

export const metadata = { title: 'Tentang AgriNara' };

const principles = [
  {
    icon: FileSearch,
    title: 'Keterlacakan dari lahan ke kios',
    body:
      'Setiap kontrak, foto perkembangan tanaman, persetujuan pengadaan, ' +
      'hingga bukti penerimaan barang tersimpan dalam satu riwayat bersama.',
  },
  {
    icon: ShieldCheck,
    title: 'Escrow Guard yang transparan',
    body:
      'Alokasi modal virtual tiap kontrak tercatat rapi antara dana ' +
      'tersedia, dicadangkan untuk pesanan, dan yang telah tersalurkan.',
  },
  {
    icon: Bot,
    title: 'Agentic AI dengan Human-in-the-Loop',
    body:
      'Agen AI membandingkan cuaca, fase tanaman, stok, dan harga kios, ' +
      'sementara keputusan persetujuan tetap berada di tangan petugas.',
  },
] as const;

const team = [
  {
    initials: 'FI',
    name: 'Muhammad Firman Izzani',
    role: 'Fullstack Engineer',
    tone: 'tone-emerald',
  },
  {
    initials: 'IF',
    name: 'Ibnu Ahmad Fauzan',
    role: 'AI Engineer',
    tone: 'tone-lime',
  },
  {
    initials: 'SH',
    name: 'Muhammad Syarif Hidayah',
    role: 'Frontend Developer',
    tone: 'tone-sage',
  },
] as const;

export default function TentangPage() {
  return (
    <LandingMotionProvider>
      <article className="about-page">
        <Link href="/" className="about-back">
          <ArrowLeft size={16} aria-hidden />
          Kembali ke Beranda
        </Link>

        <section className="about-hero">
          <Reveal>
            <h1>Tentang AgriNara</h1>
            <p className="about-lead">
              Kami membangun AgriNara agar perusahaan, petugas lapangan, petani
              mitra, dan kios tani dapat menelusuri setiap keputusan pengadaan
              langsung sampai ke kondisi lahan yang mendasarinya.
            </p>
            <div className="about-hero-actions">
              <Link className="pill" href="/register?kind=company">
                Mulai kelola kontrak <ArrowUpRight size={19} />
              </Link>
              <Link className="about-secondary-link" href="/#cara-kerja">
                Lihat cara kerja
              </Link>
            </div>
          </Reveal>

          <Reveal className="about-photo-frame" delay={0.08}>
            <ParallaxMedia
              src="/images/lahan.webp"
              width={1240}
              height={610}
              alt="Lahan pertanian di kaki pegunungan"
              sizes="(max-width: 960px) 92vw, 46vw"
            />
          </Reveal>
        </section>

        <StaggerGroup className="about-story-grid">
          <StaggerItem className="about-story-card" lift>
            <span className="about-story-icon" aria-hidden>
              <Sprout size={24} />
            </span>
            <h2>Kenapa AgriNara dibuat?</h2>
            <p>
              Laporan kebun, anggaran kemitraan, dan pesanan kios sering
              disimpan terpisah. Kami ingin perusahaan dan petani dapat
              menelusuri keputusan pengadaan sampai ke kondisi lahan yang
              mendasarinya.
            </p>
          </StaggerItem>

          <StaggerItem className="about-story-card is-forest" lift>
            <span className="about-story-icon" aria-hidden>
              <Compass size={24} />
            </span>
            <h2>Tujuan kami</h2>
            <p>
              Kami ingin kemitraan pangan lebih transparan. AgriNara
              menghubungkan catatan kontrak dengan laporan petani dan membantu
              petugas membandingkan pilihan pengadaan secara terukur.
            </p>
          </StaggerItem>
        </StaggerGroup>

        <section className="about-principles">
          <Reveal className="about-section-head">
            <h2>Fondasi yang kami pegang</h2>
            <p>
              Tiga prinsip kerja yang menyatukan pencatatan budidaya, pengelolaan
              modal virtual, dan distribusi sarana produksi di lapangan.
            </p>
          </Reveal>
          <StaggerGroup className="about-principles-grid">
            {principles.map(({ icon: Icon, title, body }) => (
              <StaggerItem key={title} className="about-principle">
                <Icon size={28} strokeWidth={1.85} aria-hidden />
                <h3>{title}</h3>
                <p>{body}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        <Reveal as="section" className="about-team">
          <h2>Tim Kami</h2>
          <StaggerGroup className="about-team-grid">
            {team.map(({ initials, name, role, tone }) => (
              <StaggerItem key={name} className="about-member" lift>
                <span
                  className={`about-member-avatar ${tone}`}
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <h3>{name}</h3>
                <span className="about-member-role">{role}</span>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Reveal>

        <Reveal as="section" className="about-cta">
          <div>
            <h2>Siap mengelola kemitraan tani Anda?</h2>
            <p>
              Hubungkan kontrak, pemantauan lahan, dan pengadaan kios mitra
              dalam satu platform terpadu.
            </p>
          </div>
          <Link className="pill" href="/register?kind=company">
            Mulai kelola kontrak <ArrowUpRight size={19} />
          </Link>
        </Reveal>
      </article>
    </LandingMotionProvider>
  );
}
