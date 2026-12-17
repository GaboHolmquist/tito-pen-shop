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
      {/* Centered Vertical Editorial Stage (respects fixed right-hand pen) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative w-full overflow-hidden touch-pan-y select-none py-8 sm:py-12"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
          <div className="pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px] relative">
            <div
              onClick={() => onSelectPen(current)}
              className="mx-auto max-w-3xl cursor-pointer group flex flex-col md:flex-row items-center justify-center gap-6 sm:gap-10 px-8 sm:px-12"
            >
              {/* Vertical 3:4 Media Frame with smooth crossfade */}
              <div className="relative w-[230px] sm:w-[270px] md:w-[300px] aspect-[3/4] shrink-0 overflow-hidden rounded-2xl border border-[#C59B43]/30 bg-[#1D1B18] shadow-2xl flex items-center justify-center">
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
                        className="h-full w-full object-cover"
                      />
                    ) : current.image ? (
                      <img
                        src={current.image}
                        alt={`${current.brand} ${current.model} — ${current.edition}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B8B0A2]/70">
                        Foto próximamente
                      </span>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Product Info beside vertical frame */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                  className="flex flex-col items-center md:items-start text-center md:text-left gap-3 max-w-sm"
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

            {/* Side Arrows */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Video anterior"
              className="absolute inset-y-0 left-0 w-10 sm:w-12 flex items-center justify-start text-[#F6F2EA]/50 hover:text-[#F6F2EA] transition-colors cursor-pointer z-20"
            >
              <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente video"
              className="absolute inset-y-0 right-[88px] sm:right-[120px] md:right-[160px] lg:right-[200px] w-10 sm:w-12 flex items-center justify-end text-[#F6F2EA]/50 hover:text-[#F6F2EA] transition-colors cursor-pointer z-20"
            >
              <ChevronRight className="h-6 w-6 sm:h-7 sm:w-7 stroke-[1.5]" />
            </button>
          </div>
        </div>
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
