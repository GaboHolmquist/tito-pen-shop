import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || items.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return null;

  const goPrev = () =>
    setActiveIdx((prev) => (prev - 1 + items.length) % items.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % items.length);

  return (
    <div className="relative">
      {/* Bleeds into right-hand pen rail so the next product peeks behind the floating pen */}
      <div className="-mr-[88px] sm:-mr-[120px] md:-mr-[160px] lg:-mr-[200px] overflow-x-clip">
        <motion.div
          animate={{ x: `calc(-${activeIdx * 82}% - ${activeIdx * 20}px)` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex gap-5"
        >
          {items.map((pen, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <article
                key={pen.id}
                onClick={() => (isCurrent ? onSelectPen(pen) : setActiveIdx(idx))}
                className={`group w-[82%] shrink-0 cursor-pointer rounded-2xl border p-5 sm:p-8 transition-all duration-500 ${
                  isCurrent
                    ? 'border-[#C59B43]/50 bg-[#EDE6D8]/85 shadow-lg opacity-100'
                    : 'border-[#141311]/10 bg-[#EDE6D8]/45 opacity-65 hover:opacity-90'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center">
                  <div className="sm:col-span-6 overflow-hidden rounded-xl bg-[#F6F2EA] aspect-[4/3] flex items-center justify-center">
                    <img
                      src={pen.image}
                      alt={`${pen.brand} ${pen.model} ${pen.edition}`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="sm:col-span-6 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#141311]">
                        {pen.brand} {pen.model}
                      </h3>
                      <p className="text-sm font-medium text-[#6B242B]">
                        {pen.edition}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#5C564D] line-clamp-3">
                        {pen.tagline}
                      </p>
                    </div>

                    <div className="mt-5 sm:mt-6 flex items-center justify-between border-t border-[#141311]/10 pt-4">
                      <span className="font-mono text-lg font-medium text-[#141311]">
                        {formatCLP(pen.priceCLP)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[#141311] group-hover:text-[#6B242B]">
                        Ver ficha <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      </div>

      {/* Subtle Carousel Controls */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {items.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={`Ver pieza destacada ${i + 1}: ${p.brand} ${p.model}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === activeIdx
                  ? 'w-6 bg-[#141311]'
                  : 'w-2 bg-[#141311]/25 hover:bg-[#141311]/50'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Pieza destacada anterior"
            className="rounded-full border border-[#141311]/15 p-1.5 text-[#5C564D] hover:bg-[#141311] hover:text-[#F6F2EA] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Siguiente pieza destacada"
            className="rounded-full border border-[#141311]/15 p-1.5 text-[#5C564D] hover:bg-[#141311] hover:text-[#F6F2EA] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
