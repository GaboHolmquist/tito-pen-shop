import { useEffect, useRef, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CreditCard,
  MessageCircle,
  Truck,
  MapPin,
} from 'lucide-react';

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

const SHIPPING_OPTIONS = [
  {
    id: 'santiago-privado',
    label: 'Envío Santiago · Paquetería privada ($3.500)',
    cost: 3500,
    description:
      'Llega en 1 a 2 días hábiles. Si compras antes del mediodía, hay más posibilidades de que llegue el mismo día.',
  },
  {
    id: 'regiones-por-pagar',
    label: 'Envío a Regiones · Por pagar (Starken / Chilexpress)',
    cost: 0,
    description: 'Pagas el costo del despacho al recibir o al retirar en sucursal.',
  },
  {
    id: 'retiro-metro-ecuador',
    label: 'Retiro en Metro Ecuador (Gratis, previa coordinación)',
    cost: 0,
    description: 'Entrega presencial gratuita en Metro Ecuador, previa coordinación.',
  },
];

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const dialogRef = useRef(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [shippingMethod, setShippingMethod] = useState(SHIPPING_OPTIONS[0].label);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [loadingPay, setLoadingPay] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedShipping =
    SHIPPING_OPTIONS.find((o) => o.label === shippingMethod) || SHIPPING_OPTIONS[0];
  const isPickup = selectedShipping.id === 'retiro-metro-ecuador';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      setErrorMsg('');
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

  const subtotal = items.reduce((sum, item) => sum + item.priceCLP * item.qty, 0);
  const shippingCost = selectedShipping.cost;
  const total = subtotal + shippingCost;

  const handleMercadoPagoCheckout = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Completa tu nombre, teléfono y correo electrónico.');
      return;
    }
    if (!isPickup && (!address.trim() || !city.trim())) {
      setErrorMsg('Ingresa tu dirección y comuna/ciudad para el envío.');
      return;
    }

    setLoadingPay(true);
    try {
      const checkoutEndpoint =
        import.meta.env.VITE_SUPABASE_CHECKOUT_URL || '/api/create-preference';
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const res = await fetch(checkoutEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(anonKey ? { apikey: anonKey, Authorization: `Bearer ${anonKey}` } : {}),
        },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, nib: i.nib, qty: i.qty })),
          customer: {
            name,
            phone,
            email,
            shippingMethod,
            address,
            city,
            notes,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.init_point) {
        setErrorMsg(
          data.error ||
            'Checkout de Mercado Pago disponible al desplegar en Vercel con MP_ACCESS_TOKEN. Mientras tanto puedes enviar tu pedido por WhatsApp abajo.'
        );
        return;
      }

      window.location.href = data.init_point;
    } catch {
      setErrorMsg(
        'No se pudo conectar con /api/create-preference en modo local. Puedes enviar el pedido por WhatsApp abajo.'
      );
    } finally {
      setLoadingPay(false);
    }
  };

  const whatsappOrderText = encodeURIComponent(
    `Hola Tito Penstore.cl, quiero realizar el siguiente pedido:\n${items
      .map(
        (i) =>
          `• ${i.qty}x ${i.brand} ${i.model} (${i.edition}) · Plumín ${i.nib} — ${formatCLP(
            i.priceCLP * i.qty
          )}`
      )
      .join('\n')}\n\n${
      shippingCost > 0
        ? `Subtotal: ${formatCLP(subtotal)}\nEnvío: ${formatCLP(shippingCost)}\n`
        : ''
    }Total: ${formatCLP(total)}\nNombre: ${
      name || '-'
    }\nTeléfono: ${phone || '-'}\nEmail: ${email || '-'}\nEnvío: ${shippingMethod}${
      isPickup ? '' : `\nDirección: ${address || '-'}, ${city || '-'}`
    }${notes ? `\nNotas: ${notes}` : ''}`
  );

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="cart-drawer-title"
      className="ml-auto mr-0 my-0 h-dvh max-h-dvh w-[min(94vw,440px)] bg-[#F6F2EA] text-[#141311] p-0 border-l border-[#C59B43]/30 shadow-2xl open:flex open:flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#141311]/10 px-5 sm:px-6 py-4">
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

      {/* Scrollable Body: Cart Items + Shipping Form */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-5">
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
          <>
            {/* Items */}
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.nib}`}
                  className="flex gap-3.5 rounded-xl border border-[#141311]/10 bg-[#EDE6D8]/55 p-3"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={`${item.brand} ${item.model}`}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover bg-[#F6F2EA] border border-[#141311]/10"
                    />
                  ) : (
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-[#F6F2EA] border border-[#141311]/10 flex items-center justify-center font-mono text-[9px] text-[#5C564D]/70 text-center px-1">
                      Sin foto
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-serif text-base font-medium leading-snug text-[#141311]">
                          {item.brand} {item.model}
                        </h2>
                        <p className="text-[11px] text-[#5C564D] truncate">
                          {item.edition} · Plumín {item.nib}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id, item.nib)}
                        aria-label={`Eliminar ${item.brand} ${item.model}`}
                        className="text-[#5C564D] hover:text-[#6B242B] p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#141311]/15 bg-[#F6F2EA]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.nib, -1)}
                          aria-label="Disminuir cantidad"
                          className="p-1 text-[#5C564D] hover:text-[#141311] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 font-mono text-xs font-medium">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.nib, 1)}
                          aria-label="Aumentar cantidad"
                          className="p-1 text-[#5C564D] hover:text-[#141311] cursor-pointer"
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
              ))}
            </div>

            {/* Datos de envío y comprador */}
            <form
              id="checkout-form"
              onSubmit={handleMercadoPagoCheckout}
              className="space-y-3 border-t border-[#141311]/10 pt-4"
            >
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C59B43]">
                <Truck className="h-3.5 w-3.5" />
                Datos para el envío y pago
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Nombre completo *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#141311]/15 bg-white/75 px-3 py-2 text-xs text-[#141311] placeholder:text-[#8C8478] focus:border-[#C59B43] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Teléfono / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#141311]/15 bg-white/75 px-3 py-2 text-xs text-[#141311] placeholder:text-[#8C8478] focus:border-[#C59B43] focus:outline-none"
                />
              </div>

              <input
                type="email"
                required
                placeholder="Correo electrónico (para comprobante) *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#141311]/15 bg-white/75 px-3 py-2 text-xs text-[#141311] placeholder:text-[#8C8478] focus:border-[#C59B43] focus:outline-none"
              />

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C564D] mb-1">
                  Tipo de envío
                </label>
                <select
                  value={shippingMethod}
                  onChange={(e) => setShippingMethod(e.target.value)}
                  className="w-full rounded-lg border border-[#141311]/15 bg-white/75 px-3 py-2 text-xs text-[#141311] focus:border-[#C59B43] focus:outline-none"
                >
                  {SHIPPING_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] leading-snug text-[#5C564D]">
                  {selectedShipping.description}
                </p>
              </div>

              {!isPickup && (
                <div className="space-y-2.5">
                  <div className="relative">
                    <MapPin className="h-3.5 w-3.5 text-[#C59B43] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="Dirección (calle, número, depto) *"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-lg border border-[#141311]/15 bg-white/75 pl-8 pr-3 py-2 text-xs text-[#141311] placeholder:text-[#8C8478] focus:border-[#C59B43] focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Comuna / Ciudad *"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-[#141311]/15 bg-white/75 px-3 py-2 text-xs text-[#141311] placeholder:text-[#8C8478] focus:border-[#C59B43] focus:outline-none"
                  />
                </div>
              )}

              <input
                type="text"
                placeholder="Notas adicionales (opcional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-[#141311]/15 bg-white/75 px-3 py-2 text-xs text-[#141311] placeholder:text-[#8C8478] focus:border-[#C59B43] focus:outline-none"
              />

              {errorMsg && (
                <p className="rounded-lg border border-[#6B242B]/30 bg-[#6B242B]/10 px-3 py-2 text-xs text-[#6B242B]">
                  {errorMsg}
                </p>
              )}
            </form>
          </>
        )}
      </div>

      {/* Footer Totals & Mercado Pago Checkout */}
      {items.length > 0 && (
        <div className="border-t border-[#141311]/10 bg-[#EDE6D8]/75 px-5 sm:px-6 py-4 space-y-2.5">
          {shippingCost > 0 && (
            <div className="space-y-1 text-xs text-[#5C564D]">
              <div className="flex items-center justify-between">
                <span>Productos</span>
                <span className="font-mono">{formatCLP(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Envío Santiago (paquetería privada)</span>
                <span className="font-mono">{formatCLP(shippingCost)}</span>
              </div>
            </div>
          )}
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#5C564D]">
              Total a pagar
            </span>
            <span className="font-mono text-xl font-medium text-[#141311]">
              {formatCLP(total)}
            </span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={loadingPay}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#009EE3] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0084C2] disabled:opacity-60 cursor-pointer"
          >
            <CreditCard className="h-4 w-4" />
            {loadingPay
              ? 'Conectando con Mercado Pago...'
              : 'Pagar con Mercado Pago'}
          </button>

          <div className="flex items-center justify-between gap-3 pt-0.5">
            <a
              href={`https://wa.me/?text=${whatsappOrderText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C564D] hover:text-[#141311]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#C59B43]" />
              Enviar por WhatsApp
            </a>

            <button
              type="button"
              onClick={onClearCart}
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C564D] hover:text-[#6B242B] cursor-pointer"
            >
              Vaciar carrito
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
