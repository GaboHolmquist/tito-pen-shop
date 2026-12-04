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
}) {
  const [index, setIndex] = useState(0);
  const pointerStartX = useRef(null);

  const slides = pens.length > 0 ? pens : [];
  const current = slides[index] || slides[0];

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
      className="relative z-10 w-full bg-[#141311] text-[#F6F2EA] border-b border-[#C59B43]/25"
    >
      {/* Full-bleed 3:2 stage (goes behind the fixed right-hand pen) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative w-full aspect-[3/2] max-h-[86vh] overflow-hidden touch-pan-y select-none"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelectPen(current)}
            className="absolute inset-0 cursor-pointer group"
          >
            {current.videoUrl ? (
              <video
                src={current.videoUrl}
                poster={current.image}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <motion.img
                src={current.image}
                alt={`${current.brand} ${current.model} — ${current.edition}`}
                animate={{ scale: [1, 1.07, 1.02] }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                }}
                className="h-full w-full object-cover"
              />
            )}

            {/* Gradient overlay for text legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/15 to-transparent" />

            {/* Right-edge subtle gradient flush to the far right */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-36 bg-gradient-to-l from-[#141311]/45 to-transparent" />

            {/* Subtle Side Margins with Faint Arrows (click or swipe hint) */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Video anterior"
              className="absolute inset-y-0 left-0 w-12 sm:w-20 flex items-center justify-start pl-2 sm:pl-5 bg-gradient-to-r from-[#141311]/35 to-transparent text-[#F6F2EA]/45 hover:text-[#F6F2EA] hover:from-[#141311]/60 transition-all cursor-pointer z-20"
            >
              <ChevronLeft className="h-6 w-6 sm:h-8 sm:w-8 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente video"
              className="absolute inset-y-0 right-[84px] sm:right-[115px] md:right-[150px] lg:right-[190px] w-12 sm:w-20 flex items-center justify-end pr-2 sm:pr-4 text-[#F6F2EA]/45 hover:text-[#F6F2EA] transition-all cursor-pointer z-20"
            >
              <ChevronRight className="h-6 w-6 sm:h-8 sm:w-8 stroke-[1.5]" />
            </button>

            {/* Bottom Product Info & Link */}
            <div className="absolute bottom-0 left-10 sm:left-16 right-0 p-5 pr-[92px] sm:p-8 sm:pr-[130px] md:pr-[170px] lg:pr-[210px] flex flex-col gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E2BE6B]">
                  {current.conditionLabel}
                </p>
                <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#F6F2EA] leading-tight">
                  {current.brand} {current.model}
                </h1>
                <p className="text-sm italic text-[#C9C1B4]">
                  {current.edition}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-mono text-lg font-medium text-[#F6F2EA]">
                  {formatCLP(current.priceCLP)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2BE6B] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#141311] transition-transform group-hover:scale-105">
                  Ver producto
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide Dots + Ver Productos CTA Bar below carousel */}
      <div className="bg-[#F6F2EA] text-[#141311] border-t border-[#141311]/10">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8 py-5">
          <div className="pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#141311] px-6 py-3 text-sm font-medium text-[#F6F2EA] transition-colors hover:bg-[#6B242B] cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4 text-[#E2BE6B]" />
              Ver productos
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir a ${s.brand} ${s.model} ${s.edition}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === index
                      ? 'w-7 bg-[#141311]'
                      : 'w-2 bg-[#141311]/25 hover:bg-[#141311]/50'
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
