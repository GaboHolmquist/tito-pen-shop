import { useEffect, useRef, useState } from 'react';
import {
  X,
  Feather,
  Droplets,
  Scale,
  Calendar,
  ShoppingBag,
  Check,
  Share2,
  Link2,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PenDetailDialog({
  pen,
  nibInventory = [],
  onClose,
  onAddToCart,
}) {
  const dialogRef = useRef(null);
  const [selectedNib, setSelectedNib] = useState(pen?.defaultNib || 'F');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const isD1 = pen?.nibPool === 'repuesto-d1';

  const getNibStock = (nib) => {
    if (!pen?.nibPool) return pen?.stock ?? 0;
    if (isD1 && String(nib).startsWith('Pack x3')) {
      const stocks = ['Negro', 'Rojo', 'Azul'].map((c) => {
        const row = nibInventory.find(
          (r) => r.group_key === pen.nibPool && r.nib_size === c
        );
        return row ? row.stock : 0;
      });
      return Math.min(...stocks);
    }
    const row = nibInventory.find(
      (r) => r.group_key === pen.nibPool && r.nib_size === nib
    );
    return row ? row.stock : 0;
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pen) {
      const sizes = pen.nibSizes || ['F'];
      const preferred = pen.defaultNib || sizes[0] || 'F';
      const firstAvailable = pen.nibPool
        ? sizes.find((n) => {
            const row = nibInventory.find(
              (r) => r.group_key === pen.nibPool && r.nib_size === n
            );
            const images = (() => {
    if (!pen) return [];
    const list = Array.isArray(pen.galleryImages)
      ? pen.galleryImages.filter(Boolean)
      : [];
    if (pen.image && !list.includes(pen.image)) {
      return [pen.image, ...list];
    }
    return list;
  })();

  const currentImage = images[activeImageIdx] || images[0] || pen?.image || '';

  return (row ? row.stock : 0) > 0;
          }) || preferred
        : preferred;
      setSelectedNib(firstAvailable);
      setAddedFeedback(false);
      setShareOpen(false);
      setCopiedFeedback(false);
      setActiveImageIdx(0);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pen, nibInventory]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    // Pointer light-dismiss fallback for browsers lacking closedby="any"
    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    const images = (() => {
    if (!pen) return [];
    const list = Array.isArray(pen.galleryImages)
      ? pen.galleryImages.filter(Boolean)
      : [];
    if (pen.image && !list.includes(pen.image)) {
      return [pen.image, ...list];
    }
    return list;
  })();

  const currentImage = images[activeImageIdx] || images[0] || pen?.image || '';

  return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  const colorOutOfStock = !isD1 && (pen?.stock ?? 0) <= 0;
  const selectedNibStock = getNibStock(selectedNib);
  const nibOutOfStock = Boolean(pen?.nibPool) && selectedNibStock <= 0;
  const isOutOfStock = colorOutOfStock || nibOutOfStock;
  const isD1Pack = isD1 && String(selectedNib).startsWith('Pack x3');
  const displayPrice = isD1Pack ? 4000 : pen?.priceCLP || 0;

  const handleAddClick = () => {
    if (!pen || !onAddToCart || isOutOfStock) return;
    onAddToCart(pen, selectedNib, displayPrice);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      dialogRef.current?.close();
    }, 650);
  };

  const shareUrl = pen
    ? `${window.location.origin}/?producto=${encodeURIComponent(pen.slug || pen.id)}`
    : '';

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 2000);
  };

  const whatsappUrl = pen
    ? `https://wa.me/?text=${encodeURIComponent(
        `Mira esta pluma en Tito Penstore.cl: ${pen.brand} ${pen.model} (${pen.edition}) — ${formatCLP(pen.priceCLP)}\n${shareUrl}`
      )}`
    : '#';

  const images = (() => {
    if (!pen) return [];
    const list = Array.isArray(pen.galleryImages)
      ? pen.galleryImages.filter(Boolean)
      : [];
    if (pen.image && !list.includes(pen.image)) {
      return [pen.image, ...list];
    }
    return list;
  })();

  const currentImage = images[activeImageIdx] || images[0] || pen?.image || '';

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="pen-dialog-title"
      className="m-auto w-[min(92vw,860px)] max-h-[92dvh] rounded-2xl border border-[#C59B43]/30 bg-[#F6F2EA] p-0 text-[#141311] shadow-2xl open:grid open:grid-cols-1 md:open:grid-cols-12 overflow-y-auto md:overflow-hidden"
    >
      {pen && (
        <>
          {/* Left Image Gallery */}
          <div className="md:col-span-5 bg-[#EDE6D8] relative flex flex-col justify-between p-4 sm:p-5">
            <div className="relative aspect-[3/4] max-h-[380px] md:max-h-[420px] w-full flex items-center justify-center overflow-hidden rounded-xl">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={`${pen.brand} ${pen.model} — ${pen.edition}`}
                  className="w-full h-full object-contain drop-shadow-xl"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-[#5C564D]/75">
                  <Feather className="h-10 w-10 text-[#C59B43]" />
                  <span className="font-mono text-xs uppercase tracking-[0.18em]">
                    Foto próximamente
                  </span>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                    }
                    aria-label="Foto anterior"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#141311]/70 p-1.5 text-[#F6F2EA] transition-colors hover:bg-[#141311] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((i) => (i + 1) % images.length)
                    }
                    aria-label="Siguiente foto"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#141311]/70 p-1.5 text-[#F6F2EA] transition-colors hover:bg-[#141311] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="absolute bottom-2 right-2 rounded-full bg-[#141311]/75 px-2.5 py-0.5 font-mono text-[10px] text-[#F6F2EA]">
                    {activeImageIdx + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-2 overflow-x-auto pb-1">
                {images.map((imgUrl, idx) => {
                  const isActive = idx === activeImageIdx;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`Ver foto ${idx + 1}`}
                      className={`h-14 w-11 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#141311] ring-2 ring-[#C59B43]'
                          : 'border-[#141311]/15 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${pen.brand} ${pen.model} miniatura ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <span className="absolute top-3 left-3 sm:top-4 sm:left-4 rounded-full bg-[#141311]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F6F2EA]">
              {pen.conditionLabel}
            </span>
            {isOutOfStock && (
              <span className="absolute top-3 right-3 sm:top-4 sm:right-4 rounded-full bg-[#6B242B] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F6F2EA]">
                Agotado
              </span>
            )}
          </div>

          {/* Right Details */}
          <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C59B43]">
                    {pen.brand} · {pen.year}
                  </p>
                  <h1
                    id="pen-dialog-title"
                    className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#141311]"
                  >
                    {pen.brand} {pen.model} {pen.edition}
                  </h1>
                </div>

                <form method="dialog">
                  <button
                    type="submit"
                    aria-label="Cerrar ficha de pluma"
                    className="rounded-full border border-[#141311]/15 p-2 text-[#5C564D] transition-colors hover:bg-[#141311] hover:text-[#F6F2EA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-xl sm:text-2xl font-medium text-[#141311]">
                  {formatCLP(displayPrice)}
                </span>
                {isOutOfStock ? (
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6B242B]">
                    · Agotado
                  </span>
                ) : (
                  <span className="font-mono text-xs text-[#5C564D]">
                    · {isD1 ? selectedNibStock : pen.stock}{' '}
                    {(isD1 ? selectedNibStock : pen.stock) === 1
                      ? 'unidad disponible'
                      : 'unidades disponibles'}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#5C564D]">
                {pen.description}
              </p>

              {/* Nib / Color Selector */}
              <div className="mt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C564D] mb-2">
                  {isD1 ? 'Color o pack disponible' : 'Punto de plumín disponible'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {pen.nibSizes.map((nib) => {
                    const active = selectedNib === nib;
                    const nibStock = getNibStock(nib);
                    const disabled = Boolean(pen.nibPool) && nibStock <= 0;
                    const images = (() => {
    if (!pen) return [];
    const list = Array.isArray(pen.galleryImages)
      ? pen.galleryImages.filter(Boolean)
      : [];
    if (pen.image && !list.includes(pen.image)) {
      return [pen.image, ...list];
    }
    return list;
  })();

  const currentImage = images[activeImageIdx] || images[0] || pen?.image || '';

  return (
                      <button
                        key={nib}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedNib(nib)}
                        className={`px-4 py-1.5 rounded-full font-mono text-xs transition-colors border ${
                          disabled
                            ? 'bg-transparent text-[#5C564D]/50 border-[#141311]/10 line-through cursor-not-allowed'
                            : active
                              ? 'bg-[#141311] text-[#F6F2EA] border-[#141311] cursor-pointer'
                              : 'bg-transparent text-[#141311] border-[#141311]/20 hover:border-[#C59B43] cursor-pointer'
                        }`}
                      >
                        {nib}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specs Grid (4 fields: Sistema de carga, Material, Peso, Año / Lote) */}
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#141311]/10 pt-3.5 text-xs">
                <div className="flex items-start gap-2">
                  <Droplets className="h-4 w-4 text-[#C59B43] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[#5C564D]">Sistema de carga</dt>
                    <dd className="font-medium text-[#141311]">{pen.fillingSystem}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Feather className="h-4 w-4 text-[#C59B43] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[#5C564D]">Material</dt>
                    <dd className="font-medium text-[#141311]">{pen.material || 'Por confirmar'}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Scale className="h-4 w-4 text-[#C59B43] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[#5C564D]">Peso</dt>
                    <dd className="font-medium text-[#141311]">{pen.weightGrams} g</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-[#C59B43] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[#5C564D]">Año / Lote</dt>
                    <dd className="font-medium text-[#141311]">{pen.year}</dd>
                  </div>
                </div>
              </dl>
              {!isD1 && (
                <p className="mt-3 rounded-lg border border-[#C59B43]/30 bg-[#EDE6D8]/60 px-3 py-2 text-xs text-[#5C564D]">
                  <strong className="font-medium text-[#141311]">Regalo incluido:</strong>{' '}
                  una carga de tinta aleatoria (Pelikan 4001 Azul o Edelstein Apricot).
                </p>
              )}
            </div>

            {/* Footer Add to Cart + Share CTAs */}
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddClick}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors ${
                  isOutOfStock
                    ? 'bg-[#141311]/15 text-[#5C564D] cursor-not-allowed'
                    : addedFeedback
                      ? 'bg-[#C59B43] text-[#141311] cursor-pointer'
                      : 'bg-[#141311] text-[#F6F2EA] hover:bg-[#6B242B] cursor-pointer'
                }`}
              >
                {isOutOfStock ? (
                  'Agotado'
                ) : addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Agregado al carrito
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 text-[#E2BE6B]" />
                    Agregar al carrito
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShareOpen((prev) => !prev)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#141311]/20 bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#141311] transition-colors hover:bg-[#EDE6D8] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-[#C59B43]" />
                Compartir
              </button>

              {shareOpen && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      copiedFeedback
                        ? 'border-[#C59B43] bg-[#C59B43]/15 text-[#141311]'
                        : 'border-[#141311]/15 bg-[#EDE6D8]/70 text-[#141311] hover:bg-[#EDE6D8]'
                    }`}
                  >
                    {copiedFeedback ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#C59B43]" />
                        ¡Link copiado!
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5 text-[#5C564D]" />
                        Copiar link
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#1F6B43]/25 bg-[#E6F4EC] px-3.5 py-2 text-xs font-medium text-[#154D2F] transition-colors hover:bg-[#D5ECDF]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
