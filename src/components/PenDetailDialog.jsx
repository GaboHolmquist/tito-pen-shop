import { useEffect, useRef, useState } from 'react';
import { X, Feather, Droplets, Scale, Calendar, MessageCircle } from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PenDetailDialog({ pen, onClose }) {
  const dialogRef = useRef(null);
  const [selectedNib, setSelectedNib] = useState(pen?.defaultNib || 'F');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pen) {
      setSelectedNib(pen.defaultNib || pen.nibSizes?.[0] || 'F');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pen]);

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
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  const whatsappText = pen
    ? encodeURIComponent(
        `Hola Tito Pen Shop, me interesa la ${pen.brand} ${pen.model} (${pen.edition}) en plumín ${selectedNib}.`
      )
    : '';

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="pen-dialog-title"
      className="m-auto w-[min(92vw,880px)] rounded-2xl border border-[#C59B43]/30 bg-[#F6F2EA] p-0 text-[#141311] shadow-2xl open:grid open:grid-cols-1 md:open:grid-cols-12 overflow-hidden"
    >
      {pen && (
        <>
          {/* Left Image */}
          <div className="md:col-span-6 bg-[#EDE6D8] relative min-h-[280px] md:min-h-[460px] flex items-center justify-center p-6">
            <img
              src={pen.image}
              alt={`${pen.brand} ${pen.model} — ${pen.edition}`}
              className="w-full h-full max-h-[380px] object-contain drop-shadow-xl"
            />
            <span className="absolute top-4 left-4 rounded-full bg-[#141311]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F6F2EA]">
              {pen.conditionLabel}
            </span>
          </div>

          {/* Right Details */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C59B43]">
                    {pen.brand} · {pen.year}
                  </p>
                  <h1
                    id="pen-dialog-title"
                    className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#141311]"
                  >
                    {pen.brand} {pen.model}
                  </h1>
                  <p className="text-sm text-[#5C564D] mt-0.5">{pen.edition}</p>
                </div>

                <form method="dialog">
                  <button
                    type="submit"
                    aria-label="Cerrar ficha de pluma"
                    className="rounded-full border border-[#141311]/15 p-2 text-[#5C564D] transition-colors hover:bg-[#141311] hover:text-[#F6F2EA]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-medium text-[#141311]">
                  {formatCLP(pen.priceCLP)}
                </span>
                <span className="font-mono text-xs text-[#5C564D]">
                  · {pen.stock} {pen.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#5C564D]">
                {pen.description}
              </p>

              {/* Nib Selector */}
              <div className="mt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5C564D] mb-2">
                  Punto de plumín disponible
                </p>
                <div className="flex flex-wrap gap-2">
                  {pen.nibSizes.map((nib) => {
                    const active = selectedNib === nib;
                    return (
                      <button
                        key={nib}
                        type="button"
                        onClick={() => setSelectedNib(nib)}
                        className={`px-4 py-1.5 rounded-full font-mono text-xs transition-colors border ${
                          active
                            ? 'bg-[#141311] text-[#F6F2EA] border-[#141311]'
                            : 'bg-transparent text-[#141311] border-[#141311]/20 hover:border-[#C59B43]'
                        }`}
                      >
                        {nib}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specs Grid */}
              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-[#141311]/10 pt-4 text-xs">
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
                    <dd className="font-medium text-[#141311]">{pen.material}</dd>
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
            </div>

            {/* Footer CTA */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={`https://wa.me/?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#141311] px-5 py-3 text-sm font-medium text-[#F6F2EA] transition-colors hover:bg-[#6B242B]"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar o reservar
              </a>
              <span className="inline-flex items-center justify-center rounded-full border border-[#141311]/15 px-4 py-3 font-mono text-[11px] text-[#5C564D]">
                Modo Local · Preview
              </span>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
