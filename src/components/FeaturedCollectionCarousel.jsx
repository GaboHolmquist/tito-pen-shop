import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function FeaturedCollectionCarousel({ pens, onSelectPen }) {
  const items = pens.slice(0, 3);
  const [activeIdx, setActiveIdx] = useState(0);
  const pointerStartX = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || items.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return null;

  const goPrev = (e) => {
    e?.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + items.length) % items.length);
  };

  const goNext = (e) => {
    e?.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % items.length);
  };

  const handlePointerDown = (e) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (pointerStartX.current === null) return;
    const diff = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(diff) > 40) {
      if (diff < 0) goNext();
      else goPrev();
    }
  };

  // Maps each of the 3 items to its relative slot: -1 (left), 0 (center), +1 (right)
  const getRelativeSlot = (idx) => {
    const total = items.length;
    if (total === 1) return 0;
    let diff = idx - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <div className="relative">
      {/* MOBILE / NARROW (< 768px): Clean full-width swipeable track (easy to read, next card peeks behind pen) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="md:hidden -mr-[88px] sm:-mr-[120px] overflow-x-clip touch-pan-y select-none"
      >
        <motion.div
          animate={{ x: `calc(-${activeIdx * 82}% - ${activeIdx * 16}px)` }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex gap-4"
        >
          {items.map((pen, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <article
                key={`mob-${pen.id}`}
                onClick={() => (isCurrent ? onSelectPen(pen) : setActiveIdx(idx))}
                className={`group w-[82%] shrink-0 cursor-pointer rounded-2xl border p-5 transition-all duration-500 ${
                  isCurrent
                    ? 'border-[#C59B43]/50 bg-[#EDE6D8]/90 shadow-lg opacity-100'
                    : 'border-[#141311]/10 bg-[#EDE6D8]/45 opacity-55'
                }`}
              >
                <div className="overflow-hidden rounded-xl bg-[#F6F2EA] aspect-[4/3] flex items-center justify-center">
                  {pen.image ? (
                    <img
                      src={pen.image}
                      alt={`${pen.brand} ${pen.model} ${pen.edition}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C564D]/70">
                      Foto próximamente
                    </span>
                  )}
                </div>
                <div className="mt-4">
                  <h3 className="font-serif text-2xl font-medium text-[#141311]">
                    {pen.brand} {pen.model}
                  </h3>
                  <p className="text-sm font-medium text-[#6B242B]">
                    {pen.edition}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C564D] line-clamp-2">
                    {pen.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#141311]/10 pt-3">
                    <span className="font-mono text-base font-medium text-[#141311]">
                      {formatCLP(pen.priceCLP)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[#141311]">
                      Ver ficha <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      </div>

      {/* DESKTOP (>= 768px): 3-Card Coverflow Stage with smaller dimmed side cards & generous padding */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="hidden md:flex relative h-[310px] lg:h-[330px] items-center justify-center touch-pan-y select-none overflow-visible"
      >
        {items.map((pen, idx) => {
          const slot = getRelativeSlot(idx); // -1 | 0 | 1
          const isCenter = slot === 0;

          return (
            <motion.article
              key={`desk-${pen.id}`}
              initial={false}
              animate={{
                x: slot === 0 ? '0%' : slot === -1 ? '-42%' : '42%',
                scale: isCenter ? 1 : 0.78,
                opacity: isCenter ? 1 : 0.42,
                zIndex: isCenter ? 20 : 10,
              }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => (isCenter ? onSelectPen(pen) : setActiveIdx(idx))}
              className={`group absolute w-[68%] cursor-pointer overflow-hidden rounded-2xl border py-6 px-9 lg:px-10 transition-colors ${
                isCenter
                  ? 'border-[#C59B43]/60 bg-[#EDE6D8] shadow-xl'
                  : 'border-[#141311]/12 bg-[#EDE6D8]/85 shadow-sm hover:opacity-75'
              }`}
            >
              {/* Integrated faint left/right arrows on center card */}
              {isCenter && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Pieza destacada anterior"
                    className="flex absolute inset-y-0 left-0 w-9 items-center justify-start pl-1.5 text-[#141311]/30 hover:text-[#141311]/85 hover:bg-gradient-to-r hover:from-[#141311]/8 hover:to-transparent transition-all cursor-pointer z-20"
                  >
                    <ChevronLeft className="h-5 w-5 stroke-[1.6]" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Siguiente pieza destacada"
                    className="flex absolute inset-y-0 right-0 w-9 items-center justify-end pr-1.5 text-[#141311]/30 hover:text-[#141311]/85 hover:bg-gradient-to-l hover:from-[#141311]/8 hover:to-transparent transition-all cursor-pointer z-20"
                  >
                    <ChevronRight className="h-5 w-5 stroke-[1.6]" />
                  </button>
                </>
              )}

              <div className="grid grid-cols-12 gap-5 items-center">
                <div className="col-span-6 overflow-hidden rounded-xl bg-[#F6F2EA] aspect-[4/3] flex items-center justify-center">
                  {pen.image ? (
                    <img
                      src={pen.image}
                      alt={`${pen.brand} ${pen.model} ${pen.edition}`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C564D]/70">
                      Foto próximamente
                    </span>
                  )}
                </div>
                <div className="col-span-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl lg:text-3xl font-medium text-[#141311]">
                      {pen.brand} {pen.model}
                    </h3>
                    <p className="text-sm font-medium text-[#6B242B]">
                      {pen.edition}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5C564D] line-clamp-3">
                      {pen.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#141311]/10 pt-3.5">
                    <span className="font-mono text-lg font-medium text-[#141311]">
                      {formatCLP(pen.priceCLP)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[#141311] group-hover:text-[#6B242B]">
                      Ver ficha <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Soft Dot Indicators aligned on the right (matching top VideoHeroCarousel) */}
      <div className="mt-4 flex items-center justify-end gap-2">
        {items.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActiveIdx(i)}
            aria-label={`Ver pieza destacada ${i + 1}: ${p.brand} ${p.model}`}
            className={`h-1.5 rounded-full transition-all duration-500 ease-out cursor-pointer ${
              i === activeIdx
                ? 'w-7 bg-[#141311]/75'
                : 'w-2 bg-[#141311]/20 hover:bg-[#141311]/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
