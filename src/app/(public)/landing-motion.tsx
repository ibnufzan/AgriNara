'use client';

import type { ReactNode } from 'react';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Bot,
  CheckCheck,
  CirclePlay,
  ClipboardCheck,
  Leaf,
  Plus,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { AgriNaraLogo } from '@/components/brand-logo';
import { FieldPreview } from './field-preview';

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const HERO_EASE = [0.22, 1, 0.36, 1] as const;
const COMPACT_QUERY = '(max-width: 800px), (pointer: coarse)';

function subscribeCompactViewport(onStoreChange: () => void) {
  const media = window.matchMedia(COMPACT_QUERY);
  media.addEventListener('change', onStoreChange);
  return () => media.removeEventListener('change', onStoreChange);
}

function getCompactSnapshot() {
  return window.matchMedia(COMPACT_QUERY).matches;
}

function useCompactViewport() {
  return useSyncExternalStore(
    subscribeCompactViewport,
    getCompactSnapshot,
    () => false,
  );
}

export function LandingMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

function HeroDesktopParallax({
  heroRef,
  children,
}: {
  heroRef: React.RefObject<HTMLElement | null>;
  children: (props: {
    mediaStyle: Record<string, unknown>;
    introStyle: Record<string, unknown>;
  }) => ReactNode;
}) {
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.06]);
  const introY = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.55]);

  return children({
    mediaStyle: { y: bgY, scale: bgScale },
    introStyle: { y: introY, opacity: introOpacity },
  });
}

export function HeroStage() {
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const compact = useCompactViewport();
  const disableParallax = Boolean(reducedMotion || compact);

  const renderContent = (
    mediaStyle?: Record<string, unknown>,
    introStyle?: Record<string, unknown>,
  ) => (
    <>
      <motion.div
        aria-hidden="true"
        className="hero-media"
        initial={disableParallax ? false : { scale: 1.05 }}
        animate={disableParallax ? undefined : { scale: 1.01 }}
        transition={{ duration: 1.5, ease: HERO_EASE }}
        style={mediaStyle}
      >
        <Image
          src="/images/kebun.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>

      <div className="wrap stage">
        <motion.div className="intro" style={introStyle}>
          <h1>
            <motion.span
              className="block"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, ease: HERO_EASE }}
            >
              Kemitraan tani,
            </motion.span>
            <motion.span
              className="block"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.16, ease: HERO_EASE }}
            >
              lebih terkendali.
            </motion.span>
          </h1>
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.32, ease: HERO_EASE }}
          >
            Pantau perkembangan kebun, kelola modal, dan koordinasikan
            pengadaan untuk petani mitra dalam satu platform.
          </motion.p>
          <motion.div
            className="flex flex-wrap items-center gap-3"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.46, ease: HERO_EASE }}
          >
            <Link className="pill" href="/register?kind=company">
              Mulai kelola kontrak <ArrowUpRight size={20} />
            </Link>
            <a className="pill outline-pill" href="#cara-kerja">
              <CirclePlay size={19} /> Lihat cara kerja
            </a>
          </motion.div>
        </motion.div>

        <FieldPreview />

        <motion.a
          className="explore"
          href="#cara-kerja"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: HERO_EASE }}
        >
          <motion.span
            className="explore-icon"
            animate={disableParallax ? undefined : { y: [0, 4, 0] }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <ArrowDown size={17} />
          </motion.span>
          Jelajahi AgriNara
        </motion.a>
      </div>
    </>
  );

  return (
    <section ref={heroRef} className="hero">
      {disableParallax ? (
        renderContent()
      ) : (
        <HeroDesktopParallax heroRef={heroRef}>
          {({ mediaStyle, introStyle }) =>
            renderContent(mediaStyle, introStyle)
          }
        </HeroDesktopParallax>
      )}
    </section>
  );
}

export function Reveal({
  children,
  className,
  id,
  delay = 0,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  as?: 'div' | 'section';
}) {
  const compact = useCompactViewport();
  const Component = as === 'section' ? motion.section : motion.div;
  return (
    <Component
      id={id}
      className={className}
      initial={compact ? { opacity: 0, y: 12 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: compact ? 0.05 : 0.14 }}
      transition={{ duration: compact ? 0.42 : 0.64, delay, ease: EASE_OUT }}
    >
      {children}
    </Component>
  );
}

const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.04,
    },
  },
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: EASE_OUT },
  },
};

export function StaggerGroup({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'ul' | 'ol';
}) {
  const compact = useCompactViewport();
  const Component =
    as === 'ul' ? motion.ul : as === 'ol' ? motion.ol : motion.div;

  return (
    <Component
      className={className}
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: compact ? 0.05 : 0.14 }}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  as = 'div',
  lift = false,
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li';
  lift?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const compact = useCompactViewport();
  const Component = as === 'li' ? motion.li : motion.div;

  return (
    <Component
      className={className}
      variants={staggerItemVariants}
      whileHover={
        lift && !reducedMotion && !compact
          ? { y: -4, transition: { type: 'spring', stiffness: 360, damping: 24 } }
          : undefined
      }
    >
      {children}
    </Component>
  );
}

function ParallaxMediaMotion({
  src,
  width,
  height,
  alt,
  sizes,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  sizes: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <div ref={frameRef} className="media-frame">
      <motion.div
        className="media-inner"
        style={{ y, scale: 1.08 }}
        whileHover={{ scale: 1.11, transition: { duration: 0.55, ease: EASE_OUT } }}
      >
        <Image
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes={sizes}
        />
      </motion.div>
    </div>
  );
}

export function ParallaxMedia({
  src,
  width,
  height,
  alt,
  sizes,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  sizes: string;
}) {
  const reducedMotion = useReducedMotion();
  const compact = useCompactViewport();
  if (reducedMotion || compact) {
    return (
      <div className="media-frame">
        <div className="media-inner">
          <Image
            src={src}
            width={width}
            height={height}
            alt={alt}
            sizes={sizes}
          />
        </div>
      </div>
    );
  }
  return (
    <ParallaxMediaMotion
      src={src}
      width={width}
      height={height}
      alt={alt}
      sizes={sizes}
    />
  );
}

const reviewStages = [
  {
    id: 'analyze',
    stepLabel: 'AI menganalisis',
    statusBadge: 'Tahap 1 · Analisis AI',
    title: 'Risiko serangan ulat',
    detail: 'Periksa daun cabai di Blok A · AI cek stok kios',
    icon: TriangleAlert,
    stepIcon: Bot,
  },
  {
    id: 'review',
    stepLabel: 'Petugas meninjau',
    statusBadge: 'Tahap 2 · Tinjauan petugas',
    title: 'Rekomendasi pemupukan',
    detail: 'Bandingkan selisih harga & jadwal pemupukan',
    icon: Leaf,
    stepIcon: ClipboardCheck,
  },
  {
    id: 'fulfill',
    stepLabel: 'Kios menindaklanjuti',
    statusBadge: 'Tahap 3 · Siap di kios',
    title: 'Escrow Guard',
    detail: 'Modal tersedia Rp5.000.000 · Voucher siap ditebus',
    icon: ShieldCheck,
    stepIcon: CheckCheck,
  },
] as const;

export function ReviewShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || !inView || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % reviewStages.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused, inView, reducedMotion]);

  const currentStage = reviewStages[active];

  return (
    <motion.section
      ref={sectionRef}
      className="review"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.68, ease: EASE_OUT }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div>
        <span className="topic">Keunggulan AgriNara</span>
        <h2>Agentic AI dengan Human-in-the-Loop</h2>
        <p>
          Jika stok kios habis, agen AI membandingkan pemasok lain. Petugas
          meninjau selisih harga dan sisa modal sebelum menyetujui perubahan
          pesanan.
        </p>
      </div>

      <figure className="laptop" aria-label="Simulasi Insight AI AgriNara">
        <div className="screen">
          <figcaption>
            <AgriNaraLogo size={16} />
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
            <div className="insights-header">
              <strong>Insight AI AgriNara</strong>
              <AnimatePresence mode="wait">
                <motion.em
                  key={currentStage.id}
                  className="stage-chip"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                >
                  {currentStage.statusBadge}
                </motion.em>
              </AnimatePresence>
            </div>
            {reviewStages.map((stage, index) => {
              const Icon = stage.icon;
              const isActive = index === active;
              return (
                <motion.button
                  key={stage.id}
                  type="button"
                  className={
                    isActive ? 'insight-row is-active' : 'insight-row'
                  }
                  aria-pressed={isActive}
                  onClick={() => setActive(index)}
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="review-insight-highlight"
                      className="insight-highlight"
                      aria-hidden="true"
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 30,
                      }}
                    />
                  )}
                  <Icon aria-hidden />
                  <span className="insight-copy">
                    {stage.title}
                    <small>{stage.detail}</small>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </figure>

      <ol aria-label="Tahapan persetujuan AI">
        {reviewStages.map((stage, index) => {
          const StepIcon = stage.stepIcon;
          const isActive = index === active;
          return (
            <li
              key={stage.id}
              className={isActive ? 'is-active' : undefined}
            >
              <motion.button
                type="button"
                className="review-step"
                aria-pressed={isActive}
                onClick={() => setActive(index)}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              >
                <span className="review-step-icon" aria-hidden>
                  {isActive && (
                    <motion.span
                      layoutId="review-step-halo"
                      className="review-step-halo"
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 26,
                      }}
                    />
                  )}
                  <StepIcon />
                </span>
                <span>{stage.stepLabel}</span>
              </motion.button>
            </li>
          );
        })}
      </ol>
    </motion.section>
  );
}

export function FaqAccordion({
  items,
  stagger = true,
}: {
  items: ReadonlyArray<readonly [string, string]>;
  stagger?: boolean;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className="faq-list"
      variants={stagger ? staggerContainerVariants : undefined}
      initial={stagger ? 'hidden' : false}
      whileInView={stagger ? 'visible' : undefined}
      viewport={stagger ? { once: true, amount: 0.12 } : undefined}
    >
      {items.map(([question, answer], idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${baseId}-panel-${idx}`;
        const buttonId = `${baseId}-btn-${idx}`;

        return (
          <motion.div
            key={question}
            variants={stagger ? staggerItemVariants : undefined}
            className={isOpen ? 'faq-item is-open' : 'faq-item'}
          >
            <button
              id={buttonId}
              type="button"
              className="faq-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span>{question}</span>
              <motion.span
                className="faq-plus"
                aria-hidden="true"
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              >
                <Plus size={20} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="faq-panel"
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0 }
                  }
                  animate={
                    reducedMotion
                      ? { opacity: 1 }
                      : { height: 'auto', opacity: 1 }
                  }
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0 }
                  }
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  <p>{answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
