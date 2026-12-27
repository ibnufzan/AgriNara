'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  Handshake,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { AgriNaraLogo } from '@/components/brand-logo';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const heroSlides = [
  {
    id: 'login',
    line1: 'Kelola Kemitraan',
    line2: 'Pertanian Lebih',
    accent: 'Terintegrasi',
    copy:
      'Hubungkan perusahaan, petugas lapangan, petani, dan kios tani dalam ' +
      'satu ekosistem yang aman, transparan, dan efisien.',
  },
  {
    id: 'register',
    line1: 'Bangun Kemitraan',
    line2: 'Pertanian yang',
    accent: 'Lebih Terintegrasi',
    copy:
      'Daftar sebagai Perusahaan atau Mitra (Kios Tani) untuk mengelola ' +
      'kontrak, penyaluran barang, dan monitoring budidaya secara digital.',
  },
] as const;

const features = [
  { icon: Handshake, label: 'Contract\nFarming' },
  { icon: ShieldCheck, label: 'Escrow\nGuard' },
  { icon: Sprout, label: 'Monitoring\nBudidaya' },
  { icon: Sparkles, label: 'Rekomendasi\nBerbasis AI' },
] as const;

export function AuthSplitShell({
  mode,
  wide = false,
  children,
}: {
  mode: 'login' | 'register';
  wide?: boolean;
  children: ReactNode;
}) {
  const [slideIndex, setSlideIndex] = useState(mode === 'login' ? 0 : 1);
  const reducedMotion = useReducedMotion();
  const slide = heroSlides[slideIndex];

  return (
    <MotionConfig reducedMotion="user">
      <div className="auth-split">
        <aside className="auth-hero" aria-label="Pengenalan AgriNara">
          <div className="auth-hero-bg" aria-hidden="true">
            <Image
              src="/images/auth-hero-sunrise.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 901px) 58vw, 100vw"
            />
          </div>
          <div className="auth-hero-scrim" aria-hidden="true" />

          <Link href="/" className="auth-brand-light">
            <AgriNaraLogo size={32} />
            <span>AgriNara</span>
          </Link>

          <div className="auth-hero-body">
            <span className="auth-hero-pill">Platform Kemitraan Pertanian</span>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              >
                <p className="auth-hero-heading">
                  {slide.line1}
                  <br />
                  {slide.line2}
                  <span>{slide.accent}</span>
                </p>
                <p className="auth-hero-copy">{slide.copy}</p>
              </motion.div>
            </AnimatePresence>

            <div className="auth-features">
              {features.map(({ icon: Icon, label }) => (
                <div key={label} className="auth-feature-tile">
                  <Icon size={26} strokeWidth={1.85} aria-hidden />
                  <span>
                    {label.split('\n').map((part, i) => (
                      <span key={part} className={i > 0 ? 'block' : undefined}>
                        {part}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="auth-slide-dots"
            role="tablist"
            aria-label="Sorotan platform"
          >
            {heroSlides.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={slideIndex === idx}
                aria-label={`Tampilkan sorotan ${idx + 1}`}
                data-active={slideIndex === idx ? 'true' : 'false'}
                className="auth-slide-dot"
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        </aside>

        <section className="auth-panel">
          <svg
            className="auth-curve"
            viewBox="0 0 100 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M96 0 C68 180, 62 360, 42 560 C24 720, 8 825, 0 900 L100 900 L100 0 Z"
              fill="#ffffff"
            />
          </svg>

          <svg
            className="auth-decor-top"
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M160 0 C122 2, 92 22, 74 52 C108 56, 140 38, 160 0 Z"
              fill="#c5ef6c"
              fillOpacity="0.42"
            />
            <path
              d="M160 12 C130 34, 118 68, 126 106 C150 86, 160 52, 160 12 Z"
              fill="#9be043"
              fillOpacity="0.34"
            />
          </svg>

          <svg
            className="auth-decor-bottom"
            viewBox="0 0 600 84"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 84 L0 56 C110 22, 210 66, 340 54 C455 43, 535 16, 600 24 L600 84 Z"
              fill="#e3f7c4"
              fillOpacity="0.58"
            />
            <path
              d="M0 84 L0 68 C135 42, 245 78, 390 66 C495 57, 555 34, 600 44 L600 84 Z"
              fill="#c5ef86"
              fillOpacity="0.42"
            />
          </svg>

          <motion.div
            className={wide ? 'auth-panel-inner is-wide' : 'auth-panel-inner'}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            {children}
          </motion.div>
        </section>
      </div>
    </MotionConfig>
  );
}
