import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, CirclePlay } from 'lucide-react';
import { FieldPreview } from './field-preview';
import { Workflow, Solutions, Questions, CallToAction } from './sections';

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
      <Workflow />
      <Solutions />
      <Questions />
      <CallToAction />
    </>
  );
}
