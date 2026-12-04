import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Feather,
  Sparkles,
  History,
  SlidersHorizontal,
  CheckCircle2,
} from 'lucide-react';
import pensData from './data/pens.json';
import FountainPenScrollRig from './components/FountainPenScrollRig';
import PenDetailDialog from './components/PenDetailDialog';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function App() {
  const [selectedPen, setSelectedPen] = useState(null);

  const activePens = pensData.filter((p) => p.active);
  const collectionPens = activePens.filter((p) => p.category === 'collection');
  const vintagePens = activePens.filter((p) => p.category === 'vintage');

  const leadPen = collectionPens[0];
  const secondaryCollection = collectionPens.slice(1);

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#141311] paper-grain">
      {/* Sticky Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[#141311]/10 bg-[#F6F2EA]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <a href="#" className="flex items-center gap-3 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C59B43]/50 bg-[#141311] text-[#E2BE6B] transition-transform duration-300 group-hover:rotate-12">
              <Feather className="h-4 w-4" />
            </span>
            <div>
              <span className="font-serif text-xl font-semibold tracking-wide text-[#141311]">
                KORI PLUMAS
              </span>
              <span className="hidden sm:inline-block ml-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#5C564D]">
                Atelier &amp; Archivo
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-[0.16em] text-[#5C564D]"
          >
            <a href="#coleccion" className="hover:text-[#141311] transition-colors">
              Colección
            </a>
            <a href="#vintage" className="hover:text-[#141311] transition-colors">
              Segunda Mano &amp; Vintage
            </a>
            <a href="#anatomia" className="hover:text-[#141311] transition-colors">
              Calibración
            </a>
          </nav>

          <span className="rounded-full border border-[#C59B43]/40 bg-[#EDE6D8] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C564D]">
            Local Draft
          </span>
        </div>
      </header>

      {/* Fixed Right-Hand Animated Fountain Pen (Desktop & Split-Screen >=768px: always visible while scrolling) */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed top-16 right-0 bottom-0 w-[38vw] max-w-[480px] z-30 pointer-events-none items-center justify-center pr-4 lg:pr-10"
      >
        <FountainPenScrollRig />
      </aside>

      {/* Main Editorial Split Layout: Scrolling Narrative (Left) + Fixed Pen Space (Right) */}
      <main>
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 md:gap-8 lg:gap-10">
            {/* LEFT COLUMN: Narrative & Catalog */}
            <div className="md:col-span-7 pb-20">
              {/* HERO SECTION */}
              <section className="pt-14 pb-20 lg:pt-24 lg:pb-28 border-b border-[#141311]/10">
                <motion.p
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  className="font-mono text-xs uppercase tracking-[0.22em] text-[#C59B43]"
                >
                  Edición Curada · Instrumentos de Escritura
                </motion.p>

                <motion.h1
                  initial="hidden"
                  animate="visible"
                  custom={1}
                  variants={fadeUp}
                  className="mt-5 font-serif text-5xl sm:text-6xl xl:text-[4.4rem] font-medium leading-[1.03] tracking-tight text-[#141311]"
                >
                  El peso exacto del{' '}
                  <em className="italic font-normal text-[#6B242B]">oro</em> y la
                  tinta sobre papel.
                </motion.h1>

                <motion.p
                  initial="hidden"
                  animate="visible"
                  custom={2}
                  variants={fadeUp}
                  className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#5C564D]"
                >
                  Una selección íntima de plumas fuente calibradas a mano en
                  nuestro taller. Desde la versatilidad de la{' '}
                  <strong className="font-medium text-[#141311]">Jinhao 82</strong>{' '}
                  hasta piezas irrepetibles de segunda mano y archivo de los años
                  noventa.
                </motion.p>

                <motion.div
                  initial="hidden"
                  animate="visible"
                  custom={3}
                  variants={fadeUp}
                  className="mt-9 flex flex-wrap items-center gap-4"
                >
                  <a
                    href="#coleccion"
                    className="inline-flex items-center gap-2 rounded-full bg-[#141311] px-7 py-3.5 text-sm font-medium text-[#F6F2EA] transition-all hover:bg-[#6B242B]"
                  >
                    Explorar colección
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#vintage"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141311]/20 px-6 py-3.5 text-sm font-medium text-[#141311] transition-colors hover:border-[#C59B43]"
                  >
                    Archivo Vintage
                  </a>
                </motion.div>

                {/* Mobile-only compact pen visual (<768px) */}
                <div className="mt-12 md:hidden rounded-2xl border border-[#141311]/10 bg-[#EDE6D8]/60 p-6">
                  <FountainPenScrollRig />
                </div>
              </section>

              {/* COLECCIÓN PRINCIPAL: JINHAO 82 (4 ÍTEMS) */}
              <section id="coleccion" className="py-20 border-b border-[#141311]/10">
                <div className="flex items-end justify-between gap-4 mb-12">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C59B43]">
                      01 · Colección Principal
                    </p>
                    <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium tracking-tight">
                      Serie Jinhao 82
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[#5C564D]">
                    {collectionPens.length} ediciones
                  </span>
                </div>

                {/* Featured Lead Item (Asymmetric Editorial Plate) */}
                {leadPen && (
                  <motion.article
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    variants={fadeUp}
                    onClick={() => setSelectedPen(leadPen)}
                    className="group cursor-pointer rounded-2xl border border-[#141311]/12 bg-[#EDE6D8]/70 p-6 sm:p-8 transition-all hover:border-[#C59B43]/70 hover:shadow-lg"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                      <div className="sm:col-span-6 overflow-hidden rounded-xl bg-[#F6F2EA] aspect-[4/3] flex items-center justify-center">
                        <img
                          src={leadPen.image}
                          alt={`${leadPen.brand} ${leadPen.model} ${leadPen.edition}`}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="sm:col-span-6 flex flex-col justify-between">
                        <div>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C59B43]">
                            <Sparkles className="h-3 w-3" />
                            Pieza Destacada
                          </span>
                          <h3 className="mt-2 font-serif text-3xl font-medium text-[#141311]">
                            {leadPen.brand} {leadPen.model}
                          </h3>
                          <p className="text-sm font-medium text-[#6B242B]">
                            {leadPen.edition}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-[#5C564D]">
                            {leadPen.tagline}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-[#141311]/10 pt-4">
                          <span className="font-mono text-lg font-medium text-[#141311]">
                            {formatCLP(leadPen.priceCLP)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[#141311] group-hover:text-[#6B242B]">
                            Ver ficha <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                )}

                {/* Editorial Numbered Rows for remaining 3 Jinhao 82 items */}
                <div className="mt-8 divide-y divide-[#141311]/10 border-t border-b border-[#141311]/10">
                  {secondaryCollection.map((pen, index) => (
                    <motion.article
                      key={pen.id}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.2 }}
                      custom={index}
                      variants={fadeUp}
                      onClick={() => setSelectedPen(pen)}
                      className="group cursor-pointer py-6 flex flex-col sm:flex-row sm:items-center gap-5 transition-colors hover:bg-[#EDE6D8]/45 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-xl"
                    >
                      <span className="font-mono text-xs text-[#C59B43] shrink-0">
                        0{index + 2}
                      </span>

                      <div className="h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-[#EDE6D8] border border-[#141311]/10">
                        <img
                          src={pen.image}
                          alt={`${pen.brand} ${pen.model} ${pen.edition}`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif text-2xl font-medium text-[#141311]">
                          {pen.brand} {pen.model} —{' '}
                          <span className="italic font-normal text-[#5C564D]">
                            {pen.edition}
                          </span>
                        </h3>
                        <p className="mt-1 text-sm text-[#5C564D] line-clamp-2">
                          {pen.tagline}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {pen.nibSizes.map((nib) => (
                            <span
                              key={nib}
                              className="rounded border border-[#141311]/15 px-2 py-0.5 font-mono text-[10px] text-[#5C564D]"
                            >
                              {nib}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <span className="font-mono text-base font-medium text-[#141311]">
                          {formatCLP(pen.priceCLP)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[#6B242B] opacity-80 group-hover:opacity-100">
                          Detalle <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>

              {/* CALIBRACIÓN & ANATOMÍA */}
              <section id="anatomia" className="py-20">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C59B43]">
                  02 · Taller Kori
                </p>
                <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight">
                  Cada plumín pasa por lupa antes de salir.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#5C564D] max-w-xl">
                  Al desplazarte por esta página, la pluma de la derecha muestra
                  su arquitectura completa: capuchón roscado, plumín dorado,
                  alimentador de ebonita y convertidor de pistón. Todas nuestras
                  piezas se prueban con tinta de archivo para asegurar flujo
                  continuo desde el primer trazo.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#141311]/10 bg-[#EDE6D8]/50 p-5">
                    <SlidersHorizontal className="h-5 w-5 text-[#C59B43]" />
                    <h3 className="mt-3 font-serif text-xl font-medium">
                      Alineación de Gavilanes
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C564D]">
                      Inspección con lupa 10x para eliminar raspado lateral y
                      optimizar el flujo capilar.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#141311]/10 bg-[#EDE6D8]/50 p-5">
                    <CheckCircle2 className="h-5 w-5 text-[#C59B43]" />
                    <h3 className="mt-3 font-serif text-xl font-medium">
                      Listas para Kori Films Control
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C564D]">
                      Catálogo estructurado en JSON para conectarse directamente
                      al panel de inventario en korifilms.cl.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* FULL-BLEED CONTRAST BAND: SEGUNDA MANO & ARCHIVO VINTAGE */}
        <section
          id="vintage"
          className="bg-[#141311] text-[#F6F2EA] py-24 border-t border-[#C59B43]/30"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="md:w-[58%]">
              <div className="flex flex-col gap-4 mb-14">
                <div>
                  <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#E2BE6B]">
                    <History className="h-3.5 w-3.5" />
                    03 · Segunda Mano &amp; Archivo Vintage
                  </p>
                  <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-medium tracking-tight">
                    Piezas con historia y carácter propio.
                  </h2>
                </div>
                <p className="max-w-lg text-sm leading-relaxed text-[#B8B0A2]">
                  Ejemplares únicos de segunda mano y archivo de época. Limpieza
                  ultrasónica, revisión de sellos y prueba de escritura certificada.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8">
              {vintagePens.map((pen, idx) => (
                <motion.article
                  key={pen.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                  custom={idx}
                  variants={fadeUp}
                  onClick={() => setSelectedPen(pen)}
                  className="group cursor-pointer rounded-2xl border border-[#F6F2EA]/12 bg-[#1D1B18] overflow-hidden transition-all hover:border-[#C59B43]/60"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#26231F] relative">
                    <img
                      src={pen.image}
                      alt={`${pen.brand} ${pen.model}`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 rounded-full border border-[#E2BE6B]/40 bg-[#141311]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E2BE6B] backdrop-blur-sm">
                      {pen.conditionLabel}
                    </span>
                  </div>

                  <div className="p-7 sm:p-8">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-serif text-3xl font-medium text-[#F6F2EA]">
                        {pen.brand} {pen.model}
                      </h3>
                      <span className="font-mono text-lg text-[#E2BE6B]">
                        {formatCLP(pen.priceCLP)}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#B8B0A2]">
                      {pen.edition} · Plumín {pen.nibSizes.join('/')}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#C9C1B4]">
                      {pen.description}
                    </p>
                    <div className="mt-6 flex items-center justify-between border-t border-[#F6F2EA]/10 pt-4">
                      <span className="font-mono text-xs text-[#B8B0A2]">
                        Pieza única · Stock {pen.stock}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#E2BE6B]">
                        Inspeccionar pieza <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#141311] text-[#B8B0A2] border-t border-[#F6F2EA]/10 py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="md:w-[58%] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="font-serif text-xl text-[#F6F2EA]">KORI PLUMAS</p>
              <p className="mt-1 font-mono text-xs text-[#8C8478]">
                Ecosistema Kori · Integración futura con Kori Films Control (korifilms.cl)
              </p>
            </div>
            <p className="font-mono text-xs text-[#8C8478]">
              Entorno Local · Sin despliegue público aún
            </p>
          </div>
        </div>
      </footer>

      {/* Native Accessible Detail Modal */}
      <PenDetailDialog pen={selectedPen} onClose={() => setSelectedPen(null)} />
    </div>
  );
}
