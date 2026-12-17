import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Feather,
  Sparkles,
  History,
  SlidersHorizontal,
  CheckCircle2,
  ShoppingBag,
  Instagram,
  Droplets,
} from 'lucide-react';
import pensData from './data/pens.json';
import FountainPenScrollRig from './components/FountainPenScrollRig';
import PenDetailDialog from './components/PenDetailDialog';
import VideoHeroCarousel from './components/VideoHeroCarousel';
import CatalogPage from './components/CatalogPage';
import CatalogCornerPen from './components/CatalogCornerPen';
import FeaturedCollectionCarousel from './components/FeaturedCollectionCarousel';
import CartDrawer from './components/CartDrawer';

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
  const [pens, setPens] = useState(pensData);
  const [nibInventory, setNibInventory] = useState([]);
  const [selectedPen, setSelectedPen] = useState(() => {
    const param = new URLSearchParams(window.location.search).get('producto');
    if (!param) return null;
    return pensData.find((p) => p.slug === param || p.id === param) || null;
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('tito_pen_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [view, setView] = useState(() =>
    window.location.hash === '#productos' ? 'catalog' : 'home'
  );
  const [catalogCondition, setCatalogCondition] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('pago');
  });

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedPen) {
      url.searchParams.set('producto', selectedPen.slug || selectedPen.id);
    } else {
      url.searchParams.delete('producto');
    }
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  }, [selectedPen]);

  useEffect(() => {
    if (paymentStatus === 'exitoso') {
      setCartItems([]);
    }
  }, [paymentStatus]);

  useEffect(() => {
    try {
      localStorage.setItem('tito_pen_cart', JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems]);

  const addToCart = (pen, nib, customPrice) => {
    if ((pen?.stock ?? 0) <= 0) return;
    const unitPrice = typeof customPrice === 'number' ? customPrice : pen.priceCLP;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === pen.id && i.nib === nib);
      if (existing) {
        return prev.map((i) =>
          i.id === pen.id && i.nib === nib
            ? { ...i, qty: Math.min(i.qty + 1, pen.stock) }
            : i
        );
      }
      return [
        ...prev,
        {
          id: pen.id,
          brand: pen.brand,
          model: pen.model,
          edition: pen.edition,
          priceCLP: unitPrice,
          image: pen.image,
          nib,
          qty: 1,
        },
      ];
    });
  };

  const updateCartQty = (id, nib, delta) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.id === id && i.nib === nib ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const removeCartItem = (id, nib) => {
    setCartItems((prev) => prev.filter((i) => !(i.id === id && i.nib === nib)));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash === '#productos' ? 'catalog' : 'home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openCatalog = (condition = 'all') => {
    setCatalogCondition(typeof condition === 'string' ? condition : 'all');
    window.location.hash = 'productos';
    setView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHome = (sectionHash = '') => {
    window.location.hash = sectionHash;
    setView('home');
    if (!sectionHash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const supabaseKey =
      import.meta.env.VITE_SUPABASE_ANON_KEY ||
      'sb_publishable_9J_U24EBb7isw_sxnSN0bw_PWuGJ1Fe';
    const restUrl =
      'https://quhgugcxkqrcoqnocdzm.supabase.co/rest/v1/pens?active=eq.true&order=featured.desc,created_at.asc';

    const nibUrl =
      'https://quhgugcxkqrcoqnocdzm.supabase.co/rest/v1/nib_inventory?select=group_key,nib_size,stock';

    fetch(nibUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows)) setNibInventory(rows);
      })
      .catch(() => {});

    fetch(restUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        const mapped = rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          category: r.category,
          condition: r.condition,
          conditionLabel: r.condition_label,
          brand: r.brand,
          model: r.model,
          edition: r.edition,
          color: r.color,
          priceCLP: r.price_clp,
          stock: r.stock,
          nibSizes: Array.isArray(r.nib_sizes) ? r.nib_sizes : ['F'],
          defaultNib: r.default_nib || 'F',
          nibPool: r.nib_pool || null,
          fillingSystem: r.filling_system,
          material: r.material,
          weightGrams: r.weight_grams,
          year: r.year,
          image: r.image_url,
          videoUrl: r.video_url || undefined,
          featured: r.featured,
          active: r.active,
          tagline: r.tagline,
          description: r.description,
        }));
        setPens(mapped);
        const param = new URLSearchParams(window.location.search).get('producto');
        if (param) {
          const fresh = mapped.find((p) => p.slug === param || p.id === param);
          if (fresh) setSelectedPen(fresh);
        }
      })
      .catch(() => {
        // Keep bundled pensData fallback silently
      });
  }, []);

  const activePens = pens.filter((p) => p.active);
  const collectionPens = activePens.filter((p) => p.category === 'collection');
  const vintagePens = activePens.filter((p) => p.category === 'vintage');

  const secondaryCollection = collectionPens.slice(1, 3);

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#141311] paper-grain">
      {/* Sticky Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[#141311]/10 bg-[#F6F2EA]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-5 lg:px-8 py-3.5 sm:py-4">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              openHome();
            }}
            className="flex items-center gap-3 group"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C59B43]/50 bg-[#141311] text-[#E2BE6B] transition-transform duration-300 group-hover:rotate-12">
              <Feather className="h-4 w-4" />
            </span>
            <div>
              <span className="font-serif text-xl font-semibold tracking-wide text-[#141311]">
                TITO PENSTORE.CL
              </span>
              <span className="hidden sm:inline-block ml-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#5C564D]">
                Atelier &amp; Archivo
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.16em] text-[#5C564D]"
          >
            <button
              type="button"
              onClick={openCatalog}
              className={`hover:text-[#141311] transition-colors cursor-pointer uppercase tracking-[0.16em] ${
                view === 'catalog' ? 'text-[#141311] font-semibold' : ''
              }`}
            >
              Ver productos
            </button>
            <a
              href="#coleccion"
              onClick={() => view === 'catalog' && openHome('#coleccion')}
              className="hover:text-[#141311] transition-colors"
            >
              Colección
            </a>
            <a
              href="#vintage"
              onClick={() => view === 'catalog' && openHome('#vintage')}
              className="hover:text-[#141311] transition-colors"
            >
              Segunda Mano &amp; Vintage
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-block rounded-full border border-[#C59B43]/40 bg-[#EDE6D8] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C564D]">
              Local Draft
            </span>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Abrir carrito"
              className="relative inline-flex items-center gap-2 rounded-full border border-[#141311]/15 bg-[#141311] px-3.5 py-1.5 text-xs font-medium text-[#F6F2EA] transition-colors hover:bg-[#6B242B] cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#E2BE6B]" />
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E2BE6B] px-1 font-mono text-[10px] font-bold text-[#141311]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Right-Hand Animated Fountain Pen (centered inside max-w-7xl container beside text) on Home; Diagonal Corner-Framed Pen on Catalog */}
      {view === 'home' ? (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-16 bottom-0 z-30 pointer-events-none"
        >
          <div className="mx-auto max-w-7xl h-full px-3 sm:px-5 lg:px-8 flex justify-end items-center">
            <aside className="w-[96px] sm:w-[115px] md:w-[140px] lg:w-[180px] h-full flex items-center justify-center">
              <FountainPenScrollRig view={view} />
            </aside>
          </div>
        </div>
      ) : (
        <CatalogCornerPen />
      )}

      {/* Main Content */}
      <main>
        {paymentStatus && (
          <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8 pt-4">
            <div
              className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-4 ${
                paymentStatus === 'exitoso'
                  ? 'border-[#C59B43]/50 bg-[#EDE6D8] text-[#141311]'
                  : 'border-[#6B242B]/40 bg-[#6B242B]/10 text-[#6B242B]'
              }`}
            >
              <span>
                {paymentStatus === 'exitoso'
                  ? '¡Pago confirmado en Mercado Pago! Recibimos tu pedido y dirección de envío.'
                  : paymentStatus === 'pendiente'
                    ? 'Tu pago está pendiente de confirmación en Mercado Pago.'
                    : 'El pago no se completó. Tu carrito sigue guardado.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPaymentStatus(null);
                  window.history.replaceState({}, '', window.location.pathname + window.location.hash);
                }}
                className="font-mono text-xs uppercase tracking-wider underline cursor-pointer shrink-0"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {view === 'home' && (
          <VideoHeroCarousel
            pens={activePens}
            onSelectPen={setSelectedPen}
            onOpenCatalog={openCatalog}
          />
        )}

        <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
          <div
            className={
              view === 'catalog'
                ? 'pb-16 sm:pb-20'
                : 'pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px] pb-16 sm:pb-20'
            }
          >
            {view === 'catalog' ? (
              <CatalogPage
                pens={activePens}
                onSelectPen={setSelectedPen}
                onBackHome={() => openHome()}
                initialCondition={catalogCondition}
              />
            ) : (
              <div>
                {/* BOTÓN INSTAGRAM BAJO CARRUSEL */}
                <div className="pt-8 pb-2 flex justify-start">
                  <a
                    href="https://www.instagram.com/penstore.cl/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 rounded-full border border-[#B4538A]/25 bg-gradient-to-r from-[#F9EDF2] via-[#F6ECF5] to-[#F2ECFA] px-6 py-3 text-[13px] font-medium uppercase tracking-[0.14em] text-[#2D1B28] shadow-xs transition-all hover:border-[#B4538A]/50 hover:from-[#F4DCE7] hover:via-[#EEDBF0] hover:to-[#E8DBF6]"
                  >
                    <Instagram className="h-[18px] w-[18px] text-[#B4538A]" />
                    Síguenos en Instagram
                  </a>
                </div>

                {/* COLECCIÓN PRINCIPAL */}
                <section id="coleccion" className="py-16 sm:py-20 border-b border-[#141311]/10">
                  <div className="mb-10">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C59B43]">
                      01
                    </p>
                    <h2 className="mt-1.5 font-serif text-4xl sm:text-5xl font-medium tracking-tight">
                      Colección principal
                    </h2>
                    <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#C59B43]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Piezas destacadas
                    </p>
                  </div>

                  {/* Featured 3-Product Carousel (next product peeks behind the floating pen) */}
                  <FeaturedCollectionCarousel
                    pens={collectionPens}
                    onSelectPen={setSelectedPen}
                  />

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
                        className="group cursor-pointer py-5 sm:py-6 flex flex-row items-center gap-3 sm:gap-5 transition-colors hover:bg-[#EDE6D8]/45 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-xl"
                      >
                        <span className="hidden sm:inline font-mono text-xs text-[#C59B43] shrink-0">
                          0{index + 2}
                        </span>

                        <div className="h-20 w-24 sm:h-24 sm:w-32 shrink-0 overflow-hidden rounded-lg bg-[#EDE6D8] border border-[#141311]/10 flex items-center justify-center">
                          {pen.image ? (
                            <img
                              src={pen.image}
                              alt={`${pen.brand} ${pen.model} ${pen.edition}`}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <Feather className="h-5 w-5 text-[#C59B43]/60" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-serif text-lg sm:text-2xl font-medium text-[#141311] leading-snug">
                            {pen.brand} {pen.model} —{' '}
                            <span className="italic font-normal text-[#5C564D]">
                              {pen.edition}
                            </span>
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm text-[#5C564D] line-clamp-2">
                            {pen.tagline}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2">
                            {pen.nibSizes.map((nib) => (
                              <span
                                key={nib}
                                className="rounded border border-[#141311]/15 px-1.5 sm:px-2 py-0.5 font-mono text-[10px] text-[#5C564D]"
                              >
                                {nib}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col items-end justify-between gap-1.5 sm:gap-2 shrink-0">
                          <span className="font-mono text-sm sm:text-base font-medium text-[#141311]">
                            {formatCLP(pen.priceCLP)}
                          </span>
                          {(pen.stock ?? 0) <= 0 ? (
                            <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#6B242B]">
                              Agotado
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6B242B] opacity-80 group-hover:opacity-100">
                              Detalle <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </motion.article>
                    ))}
                  </div>

                  <div className="mt-8 flex justify-start">
                    <button
                      type="button"
                      onClick={openCatalog}
                      className="inline-flex items-center gap-2 rounded-full border border-[#141311]/20 bg-[#EDE6D8]/70 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#141311] transition-colors hover:bg-[#141311] hover:text-[#F6F2EA] cursor-pointer"
                    >
                      Ver más
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </section>

                {/* CALIBRACIÓN & ANATOMÍA */}
                <section id="anatomia" className="py-20">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C59B43]">
                    02 · Taller Tito Penstore.cl
                  </p>
                  <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight">
                    Cada plumín pasa por lupa antes de salir.
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#5C564D] max-w-xl">
                    En Penstore.cl nos preocupamos de que todas las plumas, así
                    sean nuevas, escriban como es debido, por eso cada pieza es
                    revisada y calibrada antes de salir. Además, con tu pluma se
                    regala una carga de tinta aleatoria que puede ser Pelikan
                    4001 Azul o Edelstein Apricot.
                  </p>

                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3.5 rounded-xl border border-[#141311]/10 bg-[#EDE6D8]/50 p-5">
                      <SlidersHorizontal className="h-5 w-5 text-[#C59B43] shrink-0 mt-1" />
                      <div>
                        <h3 className="font-serif text-xl font-medium">
                          Alineación de Gavilanes
                        </h3>
                        <p className="mt-1.5 text-sm text-[#5C564D]">
                          Se inspecciona cuidadosamente para que el raspado
                          lateral sea lo más óptimo posible y que la pluma
                          funcione de manera adecuada.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3.5 rounded-xl border border-[#141311]/10 bg-[#EDE6D8]/50 p-5">
                      <Droplets className="h-5 w-5 text-[#C59B43] shrink-0 mt-1" />
                      <div>
                        <h3 className="font-serif text-xl font-medium">
                          Lubricación de o-rings con silicona
                        </h3>
                        <p className="mt-1.5 text-sm text-[#5C564D]">
                          Mantiene los sellos flexibles para evitar que se
                          resequen, protege las roscas y previene filtraciones
                          de tinta en el uso diario.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>

        {/* FULL-BLEED CONTRAST BAND: SEGUNDA MANO & ARCHIVO VINTAGE */}
        {view === 'home' && (
          <section
            id="vintage"
            className="bg-[#141311] text-[#F6F2EA] py-20 sm:py-24 border-t border-[#C59B43]/30"
          >
            <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
              <div className="pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px]">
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
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#26231F] relative flex items-center justify-center">
                        {pen.image ? (
                          <img
                            src={pen.image}
                            alt={`${pen.brand} ${pen.model}`}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-[#B8B0A2]/70">
                            <Feather className="h-8 w-8 text-[#E2BE6B]/60" />
                            <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                              Foto próximamente
                            </span>
                          </div>
                        )}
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
                            {(pen.stock ?? 0) <= 0 ? (
                              <span className="font-semibold uppercase tracking-wider text-[#E07A82]">
                                Agotado
                              </span>
                            ) : (
                              `Pieza única · Stock ${pen.stock}`
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#E2BE6B]">
                            Inspeccionar pieza <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>

                <div className="mt-8 flex justify-start">
                  <button
                    type="button"
                    onClick={() => openCatalog('used')}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F6F2EA]/25 bg-[#1D1B18] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F6F2EA] transition-colors hover:bg-[#E2BE6B] hover:text-[#141311] hover:border-[#E2BE6B] cursor-pointer"
                  >
                    Ver más
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#141311] text-[#B8B0A2] border-t border-[#F6F2EA]/10 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
          <div
            className={`${
              view === 'catalog'
                ? 'pb-12 sm:pb-0'
                : 'pr-[88px] sm:pr-[120px] md:pr-[160px] lg:pr-[200px]'
            } flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6`}
          >
            <div>
              <p className="font-serif text-xl text-[#F6F2EA]">TITO PENSTORE.CL</p>
              <p className="mt-1 font-mono text-xs text-[#8C8478]">
                Página creada por{' '}
                <a
                  href="https://www.instagram.com/kori.films/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E2BE6B] underline decoration-[#E2BE6B]/40 underline-offset-4 transition-colors hover:text-[#F6F2EA]"
                >
                  KORI.FILMS
                </a>
              </p>
            </div>
            <a
              href="https://www.instagram.com/penstore.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#D98CB8]/25 bg-gradient-to-r from-[#261B22] via-[#241B26] to-[#201B29] px-5 py-2.5 text-[13px] font-medium text-[#F6F2EA] transition-all hover:border-[#D98CB8]/55 hover:from-[#33212C] hover:via-[#2F2132] hover:to-[#292136]"
            >
              <Instagram className="h-4 w-4 text-[#D98CB8]" />
              Síguenos en Instagram
            </a>
          </div>
        </div>
      </footer>

      {/* Native Accessible Detail Modal */}
      <PenDetailDialog
        pen={selectedPen}
        nibInventory={nibInventory}
        onClose={() => setSelectedPen(null)}
        onAddToCart={addToCart}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
      />
    </div>
  );
}
