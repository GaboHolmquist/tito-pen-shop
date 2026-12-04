import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

const PRICE_RANGES = [
  { id: 'all', label: 'Todos los precios' },
  { id: 'under-20', label: 'Hasta $20.000' },
  { id: '20-50', label: '$20.000 – $50.000' },
  { id: 'over-50', label: 'Más de $50.000' },
];

const CONDITION_OPTIONS = [
  { id: 'all', label: 'Todos' },
  { id: 'new', label: 'Nuevo' },
  { id: 'used', label: 'Usado / Vintage' },
];

export default function CatalogPage({ pens, onSelectPen, onBackHome }) {
  const [conditionFilter, setConditionFilter] = useState('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const availableColors = useMemo(() => {
    const unique = Array.from(new Set(pens.map((p) => p.color).filter(Boolean)));
    return ['all', ...unique];
  }, [pens]);

  const filteredPens = useMemo(() => {
    return pens
      .filter((pen) => {
        if (conditionFilter === 'new' && pen.condition !== 'new') return false;
        if (
          conditionFilter === 'used' &&
          pen.condition !== 'preowned' &&
          pen.condition !== 'vintage'
        ) {
          return false;
        }
        if (colorFilter !== 'all' && pen.color !== colorFilter) return false;
        if (priceRange === 'under-20' && pen.priceCLP > 20000) return false;
        if (
          priceRange === '20-50' &&
          (pen.priceCLP < 20000 || pen.priceCLP > 50000)
        ) {
          return false;
        }
        if (priceRange === 'over-50' && pen.priceCLP <= 50000) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceCLP - b.priceCLP;
        if (sortBy === 'price-desc') return b.priceCLP - a.priceCLP;
        return Number(b.featured) - Number(a.featured);
      });
  }, [pens, conditionFilter, colorFilter, priceRange, sortBy]);

  const hasActiveFilters =
    conditionFilter !== 'all' ||
    colorFilter !== 'all' ||
    priceRange !== 'all' ||
    sortBy !== 'featured';

  const resetFilters = () => {
    setConditionFilter('all');
    setColorFilter('all');
    setPriceRange('all');
    setSortBy('featured');
  };

  return (
    <section
      aria-label="Catálogo completo de productos"
      className="pt-8 pb-20"
    >
      {/* Back + Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#141311]/10">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#5C564D] hover:text-[#141311] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al inicio
          </button>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#141311]">
            Todos los Productos
          </h1>
          <p className="mt-1 text-sm text-[#5C564D]">
            Catálogo completo disponible para entrega inmediata y retiro en taller.
          </p>
        </div>

        <span className="font-mono text-xs text-[#5C564D] rounded-full border border-[#141311]/15 px-3.5 py-1.5 bg-[#EDE6D8]/60">
          {filteredPens.length}{' '}
          {filteredPens.length === 1 ? 'ítem disponible' : 'ítems disponibles'}
        </span>
      </div>

      {/* Filters Panel */}
      <div className="mt-6 rounded-2xl border border-[#141311]/12 bg-[#EDE6D8]/55 p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#141311]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C59B43]" />
            Filtros
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B242B] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Estado: Nuevo o Usado */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C564D] mb-2">
              Estado
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CONDITION_OPTIONS.map((opt) => {
                const active = conditionFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setConditionFilter(opt.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors border cursor-pointer ${
                      active
                        ? 'bg-[#141311] text-[#F6F2EA] border-[#141311]'
                        : 'bg-[#F6F2EA] text-[#141311] border-[#141311]/15 hover:border-[#C59B43]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Precio */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C564D] mb-2">
              Precio
            </p>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Filtrar por rango de precio"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="rounded-full border border-[#141311]/20 bg-[#F6F2EA] px-3 py-1.5 text-xs text-[#141311] focus:outline-none focus:border-[#C59B43]"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Ordenar por precio"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full border border-[#141311]/20 bg-[#F6F2EA] px-3 py-1.5 text-xs text-[#141311] focus:outline-none focus:border-[#C59B43]"
              >
                <option value="featured">Orden: Destacados</option>
                <option value="price-asc">Precio: Menor a mayor</option>
                <option value="price-desc">Precio: Mayor a menor</option>
              </select>
            </div>
          </div>

          {/* Color */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C564D] mb-2">
              Color
            </p>
            <div className="flex flex-wrap gap-1.5">
              {availableColors.map((color) => {
                const active = colorFilter === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setColorFilter(color)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors border cursor-pointer ${
                      active
                        ? 'bg-[#141311] text-[#F6F2EA] border-[#141311]'
                        : 'bg-[#F6F2EA] text-[#141311] border-[#141311]/15 hover:border-[#C59B43]'
                    }`}
                  >
                    {color === 'all' ? 'Todos' : color}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Product List */}
      {filteredPens.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#141311]/20 p-10 text-center">
          <p className="font-serif text-2xl text-[#141311]">
            No hay plumas que coincidan con esos filtros.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#141311] px-5 py-2.5 text-xs font-medium text-[#F6F2EA] hover:bg-[#6B242B] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Mostrar todos los ítems
          </button>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-[#141311]/10 border-t border-b border-[#141311]/10">
          {filteredPens.map((pen, idx) => (
            <motion.article
              key={pen.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
              onClick={() => onSelectPen(pen)}
              className="group cursor-pointer py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 hover:bg-[#EDE6D8]/45 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-xl transition-colors"
            >
              <div className="h-28 w-full sm:w-36 shrink-0 overflow-hidden rounded-xl bg-[#EDE6D8] border border-[#141311]/10">
                <img
                  src={pen.image}
                  alt={`${pen.brand} ${pen.model} — ${pen.edition}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#141311]/8 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C564D]">
                    {pen.condition === 'new' ? 'Nuevo' : 'Usado / Vintage'}
                  </span>
                  <span className="rounded-full border border-[#C59B43]/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E6920]">
                    {pen.color}
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-2xl font-medium text-[#141311]">
                  {pen.brand} {pen.model} —{' '}
                  <span className="italic font-normal text-[#5C564D]">
                    {pen.edition}
                  </span>
                </h2>
                <p className="mt-1 text-sm text-[#5C564D] line-clamp-2">
                  {pen.tagline}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {pen.nibSizes.map((nib) => (
                    <span
                      key={nib}
                      className="rounded border border-[#141311]/15 px-2 py-0.5 font-mono text-[10px] text-[#5C564D]"
                    >
                      {nib}
                    </span>
                  ))}
                  <span className="ml-1 font-mono text-[10px] text-[#5C564D]">
                    · Stock: {pen.stock}
                  </span>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <span className="font-mono text-lg font-medium text-[#141311]">
                  {formatCLP(pen.priceCLP)}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[#6B242B] group-hover:underline">
                  Ver ficha <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
