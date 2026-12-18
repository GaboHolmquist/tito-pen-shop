import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
} from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function VideoHeroCarousel({
  pens,
  onSelectPen,
  onOpenCatalog,
  ctaLabel = 'Ver productos',
}) {
  const [index, setIndex] = useState(0);
  const pointerStartX = useRef(null);

  const slides = pens.length > 0 ? pens : [];
  const safeIndex = index < slides.length ? index : 0;
  const current = slides[safeIndex] || slides[0];

  useEffect(() => {
    if (index >= slides.length && slides.length > 0) {
      setIndex(0);
    }
  }, [index, slides.length]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || slides.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const goPrev = (e) => {
    e?.stopPropagation();
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = (e) => {
    e?.stopPropagation();
    setIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePointerDown = (e) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (pointerStartX.current === null) return;
    const diff = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff < 0) goNext();
      else goPrev();
    }
  };

  if (!current) return null;

  return (
    <section
      aria-label="Carrusel de videos destacados"
      className="relative z-10 w-full bg-[#F6F2EA] pt-5 sm:pt-7 border-b border-[#141311]/10"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
        <div className="pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px]">
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="relative overflow-hidden rounded-2xl bg-[#141311] text-[#F6F2EA] border border-[#C59B43]/25 touch-pan-y select-none shadow-lg"
          >
            <div
              onClick={() => onSelectPen(current)}
              className="cursor-pointer group flex flex-col md:flex-row items-stretch"
            >
              {/* Vertical Media flush to left edge of card, touching top & bottom, 12% zoom */}
              <div className="relative w-full md:w-[48%] lg:w-[46%] h-[420px] sm:h-[480px] md:h-[520px] shrink-0 overflow-hidden bg-[#141311] flex items-center justify-center">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.65, ease: 'easeInOut' }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {current.videoUrl ? (
                      <video
                        src={current.videoUrl}
                        poster={current.image}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="h-full w-full object-cover scale-[1.12] transition-transform duration-700 group-hover:scale-[1.15]"
                      />
                    ) : current.image ? (
                      <img
                        src={current.image}
                        alt={`${current.brand} ${current.model} — ${current.edition}`}
                        className="h-full w-full object-cover scale-[1.12] transition-transform duration-700 group-hover:scale-[1.15]"
                      />
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8B0A2]/70">
                        Foto próximamente
                      </span>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Wide natural fade into dark background on right (desktop) and bottom (mobile) */}
                <div className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-36 lg:w-48 bg-gradient-to-r from-transparent via-[#141311]/55 to-[#141311]" />
                <div className="pointer-events-none md:hidden absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent via-[#141311]/60 to-[#141311]" />
              </div>

              {/* Product Info beside vertical media (fixed container prevents jump) */}
              <div className="w-full md:flex-1 flex items-center justify-center md:justify-start">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="w-full flex flex-col justify-center items-center md:items-start text-center md:text-left gap-3 px-6 py-6 md:py-10 md:pl-2 md:pr-10"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E2BE6B]">
                      {current.conditionLabel}
                    </p>
                    <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#F6F2EA] leading-tight">
                      {current.brand} {current.model} {current.edition}
                    </h1>
                    {current.tagline && (
                      <p className="text-sm leading-relaxed text-[#C9C1B4] line-clamp-3">
                        {current.tagline}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
                      <span className="font-mono text-xl font-medium text-[#F6F2EA]">
                        {formatCLP(current.priceCLP)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2BE6B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#141311] transition-transform group-hover:scale-105">
                        Ver producto
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Side Arrows */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Video anterior"
              className="absolute inset-y-0 left-2 sm:left-3 w-9 sm:w-10 flex items-center justify-start text-[#F6F2EA]/65 hover:text-[#F6F2EA] transition-colors cursor-pointer z-20"
            >
              <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente video"
              className="absolute inset-y-0 right-2 sm:right-3 w-9 sm:w-10 flex items-center justify-end text-[#F6F2EA]/65 hover:text-[#F6F2EA] transition-colors cursor-pointer z-20"
            >
              <ChevronRight className="h-6 w-6 sm:h-7 sm:w-7 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide Dots + Ver Productos CTA Bar below carousel */}
      <div className="bg-[#F6F2EA] text-[#141311]">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8 py-5">
          <div className="pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#141311] px-6 py-3 text-sm font-medium text-[#F6F2EA] transition-colors hover:bg-[#6B242B] cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4 text-[#E2BE6B]" />
              {ctaLabel}
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir a ${s.brand} ${s.model} ${s.edition}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ease-out cursor-pointer ${
                    i === index
                      ? 'w-7 bg-[#141311]/75'
                      : 'w-2 bg-[#141311]/20 hover:bg-[#141311]/40'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
