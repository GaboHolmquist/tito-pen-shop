import { useEffect, useRef } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, MessageCircle } from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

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
      if (pressedOutside && isOutside(e)) dialog.close();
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

  const total = items.reduce((sum, item) => sum + item.priceCLP * item.qty, 0);

  const whatsappOrderText = encodeURIComponent(
    `Hola Tito Pen Shop, quiero realizar el siguiente pedido:\n${items
      .map(
        (i) =>
          `• ${i.qty}x ${i.brand} ${i.model} (${i.edition}) · Plumín ${i.nib} — ${formatCLP(
            i.priceCLP * i.qty
          )}`
      )
      .join('\n')}\n\nTotal: ${formatCLP(total)}`
  );

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="cart-drawer-title"
      className="ml-auto mr-0 my-0 h-dvh max-h-dvh w-[min(92vw,420px)] bg-[#F6F2EA] text-[#141311] p-0 border-l border-[#C59B43]/30 shadow-2xl open:flex open:flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#141311]/10 px-6 py-5">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-[#C59B43]" />
          <h1
            id="cart-drawer-title"
            className="font-serif text-2xl font-medium text-[#141311]"
          >
            Tu Carrito
          </h1>
        </div>

        <form method="dialog">
          <button
            type="submit"
            aria-label="Cerrar carrito"
            className="rounded-full border border-[#141311]/15 p-2 text-[#5C564D] transition-colors hover:bg-[#141311] hover:text-[#F6F2EA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12">
            <ShoppingBag className="h-10 w-10 text-[#C59B43]/50 mb-3" />
            <p className="font-serif text-2xl text-[#141311]">
              Tu carrito está vacío
            </p>
            <p className="mt-1 text-sm text-[#5C564D] max-w-xs">
              Explora la colección y elige el punto de plumín de tu próxima pluma.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={`${item.id}-${item.nib}`}
              className="flex gap-4 rounded-xl border border-[#141311]/10 bg-[#EDE6D8]/55 p-3.5"
            >
              <img
                src={item.image}
                alt={`${item.brand} ${item.model}`}
                className="h-20 w-20 shrink-0 rounded-lg object-cover bg-[#F6F2EA] border border-[#141311]/10"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-medium leading-snug text-[#141311]">
                      {item.brand} {item.model}
                    </h2>
                    <p className="text-xs text-[#5C564D] truncate">
                      {item.edition} · Plumín {item.nib}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id, item.nib)}
                    aria-label={`Eliminar ${item.brand} ${item.model}`}
                    className="text-[#5C564D] hover:text-[#6B242B] p-1 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-[#141311]/15 bg-[#F6F2EA]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.nib, -1)}
                      aria-label="Disminuir cantidad"
                      className="p-1.5 text-[#5C564D] hover:text-[#141311] cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-2.5 font-mono text-xs font-medium">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.nib, 1)}
                      aria-label="Aumentar cantidad"
                      className="p-1.5 text-[#5C564D] hover:text-[#141311] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="font-mono text-sm font-medium text-[#141311]">
                    {formatCLP(item.priceCLP * item.qty)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Totals & Checkout */}
      {items.length > 0 && (
        <div className="border-t border-[#141311]/10 bg-[#EDE6D8]/70 px-6 py-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#5C564D]">
              Total estimado
            </span>
            <span className="font-mono text-2xl font-medium text-[#141311]">
              {formatCLP(total)}
            </span>
          </div>

          <a
            href={`https://wa.me/?text=${whatsappOrderText}`}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#141311] px-5 py-3.5 text-sm font-medium text-[#F6F2EA] transition-colors hover:bg-[#6B242B]"
          >
            <MessageCircle className="h-4 w-4 text-[#E2BE6B]" />
            Finalizar pedido por WhatsApp
          </a>

          <button
            type="button"
            onClick={onClearCart}
            className="w-full text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#5C564D] hover:text-[#6B242B] cursor-pointer"
          >
            Vaciar carrito
          </button>
        </div>
      )}
    </dialog>
  );
}
