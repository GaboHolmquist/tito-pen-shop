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
      className="pt-6 pb-14 sm:pt-8 sm:pb-16 border-b border-[#141311]/10"
    >
      {/* Video / Motion Carousel Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-[#141311]/15 bg-[#141311] text-[#F6F2EA] shadow-xl">
        <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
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
                    isPaused
                      ? { scale: 1 }
                      : { scale: [1, 1.06, 1.02] }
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

              {/* Editorial gradient overlay for text legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/90 via-[#141311]/25 to-[#141311]/30" />

              {/* Top Controls Bar */}
              <div
                className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2"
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
                    className="rounded-full bg-[#141311]/75 p-2 text-[#F6F2EA] backdrop-blur-md border border-[#F6F2EA]/15 transition-colors hover:bg-[#C59B43] hover:text-[#141311]"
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
                    className="rounded-full bg-[#141311]/75 p-2 text-[#F6F2EA] backdrop-blur-md border border-[#F6F2EA]/15 transition-colors hover:bg-[#C59B43] hover:text-[#141311]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Siguiente video"
                    className="rounded-full bg-[#141311]/75 p-2 text-[#F6F2EA] backdrop-blur-md border border-[#F6F2EA]/15 transition-colors hover:bg-[#C59B43] hover:text-[#141311]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Product Link Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E2BE6B]">
                    {current.conditionLabel}
                  </p>
                  <h1 className="mt-1 font-serif text-2xl sm:text-4xl font-medium text-[#F6F2EA] leading-tight">
                    {current.brand} {current.model}{' '}
                    <span className="italic font-normal text-[#C9C1B4]">
                      · {current.edition}
                    </span>
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-[#C9C1B4] line-clamp-1 max-w-md">
                    {current.tagline}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-base sm:text-lg font-medium text-[#F6F2EA]">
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

        {/* Slide Progress Dots */}
        <div className="flex items-center justify-center gap-2 bg-[#141311] py-2.5 px-4 border-t border-[#F6F2EA]/10">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ir a ${s.brand} ${s.model} ${s.edition}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index
                  ? 'w-7 bg-[#E2BE6B]'
                  : 'w-2 bg-[#F6F2EA]/25 hover:bg-[#F6F2EA]/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Ver Productos CTA directly below carousel */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenCatalog}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#141311] px-6 py-3 text-sm font-medium text-[#F6F2EA] transition-colors hover:bg-[#6B242B] cursor-pointer"
        >
          <LayoutGrid className="h-4 w-4 text-[#E2BE6B]" />
          Ver productos
          <ArrowUpRight className="h-4 w-4" />
        </button>

        <span className="font-mono text-xs text-[#5C564D]">
          {slides.length} instrumentos disponibles · Filtrar por precio, estado y color
        </span>
      </div>
    </section>
  );
}
