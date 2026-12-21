'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import { ChevronLeft, ChevronRight, Leaf, MapPin } from 'lucide-react';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const farms = [
  {
    area: 'Kebun Cisarua',
    crop: 'Cabai merah',
    phase: 'Vegetatif',
    day: 28,
    duration: 100,
  },
  {
    area: 'Kebun Lembang',
    crop: 'Cabai merah',
    phase: 'Pembungaan',
    day: 46,
    duration: 105,
  },
  {
    area: 'Kebun Pangalengan',
    crop: 'Cabai merah',
    phase: 'Panen',
    day: 92,
    duration: 110,
  },
];

const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 18 : -18,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.32, ease: EASE_OUT },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -18 : 18,
    transition: { duration: 0.2, ease: EASE_OUT },
  }),
};

export function FieldPreview() {
  const asideRef = useRef<HTMLElement>(null);
  const inView = useInView(asideRef, { amount: 0.2 });
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || !inView || reducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((current) => (current + 1) % farms.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, inView, reducedMotion]);

  const farm = farms[index];
  const progress = Math.round((100 * farm.day) / farm.duration);

  function goPrev() {
    setDirection(-1);
    setIndex((current) => (current + farms.length - 1) % farms.length);
  }

  function goNext() {
    setDirection(1);
    setIndex((current) => (current + 1) % farms.length);
  }

  function goTo(target: number) {
    if (target === index) return;
    setDirection(target > index ? 1 : -1);
    setIndex(target);
  }

  return (
    <motion.aside
      ref={asideRef}
      className="sample"
      aria-label="Contoh data monitoring kebun"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.95, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="field-pin" aria-hidden>
        {!reducedMotion && (
          <motion.span
            className="field-pin-radar"
            animate={{ scale: [0.95, 1.72], opacity: [0.72, 0] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: EASE_OUT,
            }}
          />
        )}
        <MapPin size={22} />
      </div>
      <div className="glass">
        <div className="flex justify-between items-center gap-3">
          <span className="flex gap-2 items-center text-xs">
            <Leaf size={16} /> Simulasi kebun
          </span>
          <div className="flex gap-1">
            <motion.button
              type="button"
              aria-label="Kebun sebelumnya"
              onClick={goPrev}
              whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            >
              <ChevronLeft size={17} />
            </motion.button>
            <motion.button
              type="button"
              aria-label="Kebun berikutnya"
              onClick={goNext}
              whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            >
              <ChevronRight size={17} />
            </motion.button>
          </div>
        </div>
        <div aria-live="polite" className="farm-viewport">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={farm.area}
              custom={direction}
              variants={reducedMotion ? undefined : slideVariants}
              initial={reducedMotion ? { opacity: 0 } : 'enter'}
              animate={reducedMotion ? { opacity: 1 } : 'center'}
              exit={reducedMotion ? { opacity: 0 } : 'exit'}
            >
              <p className="text-xl font-medium tracking-tight mt-2">
                {farm.area}
              </p>
              <p className="text-sm text-white/85">
                {farm.crop} · {farm.phase}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="flex gap-4 items-center mt-4 text-xs">
            <div className="grow bg-white/25 rounded-full overflow-hidden">
              <motion.div
                className="growth"
                animate={{ width: `${progress}%` }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 150, damping: 24 }
                }
              />
            </div>
            <span className="tabular-nums shrink-0">
              Hari {farm.day} dari {farm.duration}
            </span>
          </div>
          <div
            className="farm-dots"
            role="tablist"
            aria-label="Pilih simulasi kebun"
          >
            {farms.map((item, idx) => {
              const isActive = idx === index;
              return (
                <button
                  key={item.area}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Tampilkan ${item.area}`}
                  className={isActive ? 'farm-dot is-active' : 'farm-dot'}
                  onClick={() => goTo(idx)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="farm-dot-pill"
                      className="farm-dot-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
