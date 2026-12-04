import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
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
  const [isPaused, setIsPaused] = useState(false);

  const slides = pens.length > 0 ? pens : [];
  const current = slides[index] || slides[0];

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || isPaused || slides.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const goPrev = () =>
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  if (!current) return null;

  return (
    <section
      aria-label="Carrusel de videos destacados"
      className="relative z-10 w-full bg-[#141311] text-[#F6F2EA] border-b border-[#C59B43]/25"
    >
      {/* Full-bleed stage (goes behind the fixed right-hand pen) */}
      <div className="relative w-full overflow-hidden min-h-[75vh] sm:min-h-[84vh] flex items-center justify-center">
        {/* Ambient full-bleed backdrop for desktop widescreen */}
        <AnimatePresence mode="wait">
          <motion.img
            key={`bg-${current.id}`}
            src={current.image}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="hidden sm:block absolute inset-0 h-full w-full object-cover scale-110 blur-2xl pointer-events-none"
          />
        </AnimatePresence>
        <div className="hidden sm:block absolute inset-0 bg-[#141311]/55 pointer-events-none" />

        {/* 2:3 Vertical Video Reel Frame */}
        <div className="relative w-full aspect-[2/3] sm:w-auto sm:h-[80vh] sm:aspect-[2/3] overflow-hidden sm:rounded-2xl sm:border sm:border-[#F6F2EA]/15 sm:shadow-2xl">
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
                  autoPlay={!isPaused}
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <motion.img
                  src={current.image}
                  alt={`${current.brand} ${current.model} — ${current.edition}`}
                  animate={
                    isPaused ? { scale: 1 } : { scale: [1, 1.07, 1.02] }
                  }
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
              <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/20 to-[#141311]/35" />

              {/* Top Controls Bar */}
              <div
                className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141311]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E2BE6B] backdrop-blur-md border border-[#E2BE6B]/25">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E2BE6B]" />
                  Reel {String(index + 1).padStart(2, '0')} /{' '}
                  {String(slides.length).padStart(2, '0')}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={
                      isPaused ? 'Reanudar carrusel' : 'Pausar carrusel'
                    }
                    className="rounded-full bg-[#141311]/75 p-2 text-[#F6F2EA] backdrop-blur-md border border-[#F6F2EA]/15 transition-colors hover:bg-[#C59B43] hover:text-[#141311] cursor-pointer"
                  >
                    {isPaused ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Video anterior"
                    className="rounded-full bg-[#141311]/75 p-2 text-[#F6F2EA] backdrop-blur-md border border-[#F6F2EA]/15 transition-colors hover:bg-[#C59B43] hover:text-[#141311] cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Siguiente video"
                    className="rounded-full bg-[#141311]/75 p-2 text-[#F6F2EA] backdrop-blur-md border border-[#F6F2EA]/15 transition-colors hover:bg-[#C59B43] hover:text-[#141311] cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Product Info & Link */}
              <div className="absolute bottom-0 left-0 right-0 p-5 pr-[92px] sm:p-6 flex flex-col gap-3">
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
