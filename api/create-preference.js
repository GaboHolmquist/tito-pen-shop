import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Utilizar POST.' });
  }

  const mpAccessToken = process.env.MP_ACCESS_TOKEN;
  if (!mpAccessToken) {
    return res.status(503).json({
      error:
        'Mercado Pago no está configurado aún en este entorno (falta MP_ACCESS_TOKEN).',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const {
      items = [],
      customer = {},
    } = body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El carrito está vacío.' });
    }

    const {
      name = '',
      phone = '',
      email = '',
      shippingMethod = 'Envío por pagar (Bluexpress / Starken)',
      address = '',
      city = '',
      notes = '',
    } = customer;

    const clean = (val, max = 120) =>
      String(val || '')
        .slice(0, max)
        .replace(/[<>]/g, '')
        .trim();

    const cleanName = clean(name, 100);
    const cleanPhone = clean(phone, 30);
    const cleanEmail = clean(email, 120);
    const cleanShipping = clean(shippingMethod, 80);
    const cleanAddress = clean(address, 180);
    const cleanCity = clean(city, 80);
    const cleanNotes = clean(notes, 200);

    if (!cleanName || !cleanPhone || !cleanEmail) {
      return res.status(400).json({
        error: 'Nombre, teléfono y email son obligatorios.',
      });
    }

    const isPickup = cleanShipping.toLowerCase().includes('retiro');
    if (!isPickup && (!cleanAddress || !cleanCity)) {
      return res.status(400).json({
        error: 'Ingresa tu dirección y comuna/ciudad para el envío.',
      });
    }

    // Load authoritative catalog prices from src/data/pens.json
    const pensPath = path.join(process.cwd(), 'src', 'data', 'pens.json');
    const catalog = JSON.parse(fs.readFileSync(pensPath, 'utf8'));

    const mpItems = [];
    const summaryLines = [];

    for (const cartItem of items) {
      const product = catalog.find((p) => p.id === cartItem.id && p.active);
      if (!product) {
        return res.status(400).json({
          error: `Producto no disponible: ${clean(cartItem.id, 50)}`,
        });
      }
      const qty = Math.max(1, Math.min(10, Number(cartItem.qty) || 1));
      const nib = clean(cartItem.nib || product.defaultNib, 10);

      mpItems.push({
        id: product.id,
        title: `${product.brand} ${product.model} (${product.edition}) · Plumín ${nib}`,
        quantity: qty,
        unit_price: product.priceCLP,
        currency_id: 'CLP',
      });

      summaryLines.push(`${qty}x ${product.brand} ${product.model} [${nib}]`);
    }

    const baseUrl =
      process.env.BASE_URL ||
      (req.headers.origin ? req.headers.origin : 'https://titopenshop.cl');
    const externalRef = `TITO-${Date.now()}`;

    const preferencePayload = {
      items: mpItems,
      payer: {
        name: cleanName,
        email: cleanEmail,
        phone: {
          number: cleanPhone,
        },
        address: isPickup
          ? undefined
          : {
              street_name: cleanAddress,
            },
      },
      shipments: isPickup
        ? undefined
        : {
            receiver_address: {
              street_name: cleanAddress,
              city_name: cleanCity,
            },
          },
      metadata: {
        store: 'Tito Pen Shop',
        customer_name: cleanName,
        customer_phone: cleanPhone,
        customer_email: cleanEmail,
        shipping_method: cleanShipping,
        shipping_address: isPickup ? 'Retiro en taller' : cleanAddress,
        shipping_city: isPickup ? 'Santiago' : cleanCity,
        notes: cleanNotes,
        items_summary: summaryLines.join(' | '),
      },
      external_reference: externalRef,
      statement_descriptor: 'TITO PEN SHOP',
      back_urls: {
        success: `${baseUrl}/?pago=exitoso&ref=${externalRef}`,
        failure: `${baseUrl}/?pago=fallido&ref=${externalRef}`,
        pending: `${baseUrl}/?pago=pendiente&ref=${externalRef}`,
      },
      auto_return: 'approved',
      notification_url: `${baseUrl}/api/payment-webhook`,
    };

    const mpResponse = await fetch(
      'https://api.mercadopago.com/checkout/preferences',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mpAccessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferencePayload),
      }
    );

    const mpData = await mpResponse.json();
    if (!mpResponse.ok) {
      console.error('Mercado Pago error:', mpData);
      return res.status(502).json({
        error: 'No se pudo iniciar el pago en Mercado Pago.',
      });
    }

    return res.status(200).json({
      id: mpData.id,
      init_point: mpData.init_point,
      external_reference: externalRef,
    });
  } catch (error) {
    console.error('Error en create-preference:', error);
    return res.status(500).json({ error: 'Error interno al procesar el pago.' });
  }
}
