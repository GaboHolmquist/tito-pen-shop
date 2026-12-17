// Supabase Edge Function: create-preference
// Keeps MP_ACCESS_TOKEN and SUPABASE_SERVICE_ROLE_KEY strictly on the server.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Método no permitido.' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const mpAccessToken = Deno.env.get('MP_ACCESS_TOKEN');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!mpAccessToken || !supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'Faltan secretos de servidor (MP_ACCESS_TOKEN).' }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const { items = [], customer = {} } = await req.json();
    if (!Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ error: 'El carrito está vacío.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clean = (val: unknown, max = 120) =>
      String(val || '').slice(0, max).replace(/[<>]/g, '').trim();

    const cleanName = clean(customer.name, 100);
    const cleanPhone = clean(customer.phone, 30);
    const cleanEmail = clean(customer.email, 120);
    const cleanShipping = clean(customer.shippingMethod || 'Envío por pagar', 80);
    const cleanAddress = clean(customer.address, 180);
    const cleanCity = clean(customer.city, 80);
    const cleanNotes = clean(customer.notes, 200);

    if (!cleanName || !cleanPhone || !cleanEmail) {
      return new Response(
        JSON.stringify({ error: 'Nombre, teléfono y email son obligatorios.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isPickup = cleanShipping.toLowerCase().includes('retiro');
    if (!isPickup && (!cleanAddress || !cleanCity)) {
      return new Response(
        JSON.stringify({ error: 'Ingresa dirección y comuna/ciudad para el envío.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const ids = items.map((i: { id: string }) => i.id);
    const { data: dbPens, error: dbErr } = await supabase
      .from('pens')
      .select('*')
      .in('id', ids)
      .eq('active', true);

    if (dbErr || !dbPens) {
      return new Response(JSON.stringify({ error: 'Error consultando catálogo.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const mpItems = [];
    const orderItems = [];
    const nibRequests: Record<string, number> = {};
    let totalCLP = 0;

    for (const item of items) {
      const product = dbPens.find((p) => p.id === item.id);
      if (!product) {
        return new Response(
          JSON.stringify({ error: `Producto no disponible: ${clean(item.id, 50)}` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const qty = Math.max(1, Math.min(10, Number(item.qty) || 1));
      const nib = clean(item.nib || product.default_nib, 40);
      const isD1Pack = product.nib_pool === 'repuesto-d1' && nib.startsWith('Pack x3');
      const unitPrice = isD1Pack ? 4000 : product.price_clp;

      if (!product.nib_pool && product.stock < qty) {
        return new Response(
          JSON.stringify({ error: `Stock insuficiente para ${product.brand} ${product.model} (${product.color}).` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (product.nib_pool && product.nib_pool !== 'repuesto-d1' && product.stock < qty) {
        return new Response(
          JSON.stringify({ error: `Stock insuficiente para ${product.brand} ${product.model} (${product.color}).` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (isD1Pack) {
        for (const colorName of ['Negro', 'Rojo', 'Azul']) {
          const key = `${product.nib_pool}::${colorName}`;
          nibRequests[key] = (nibRequests[key] || 0) + qty;
        }
      } else if (product.nib_pool) {
        const key = `${product.nib_pool}::${nib}`;
        nibRequests[key] = (nibRequests[key] || 0) + qty;
      }

      totalCLP += unitPrice * qty;
      mpItems.push({
        id: product.id,
        title: `${product.brand} ${product.model} (${product.edition}) · ${nib}`,
        quantity: qty,
        unit_price: unitPrice,
        currency_id: 'CLP',
      });
      orderItems.push({
        id: product.id,
        brand: product.brand,
        model: product.model,
        edition: product.edition,
        nib,
        nib_pool: product.nib_pool || null,
        qty,
        unit_price: unitPrice,
      });
    }

    const nibEntries = Object.entries(nibRequests);
    if (nibEntries.length > 0) {
      const { data: nibRows } = await supabase.from('nib_inventory').select('group_key, nib_size, stock');
      for (const [key, reqQty] of nibEntries) {
        const [groupKey, nibSize] = key.split('::');
        const nibRow = (nibRows || []).find(
          (r) => r.group_key === groupKey && r.nib_size === nibSize
        );
        if (!nibRow || nibRow.stock < reqQty) {
          return new Response(
            JSON.stringify({
              error: `No queda stock suficiente de plumín ${nibSize} (disponible: ${nibRow?.stock ?? 0}).`,
            }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }
    }

    const isSantiagoPrivate =
      cleanShipping.toLowerCase().includes('paquetería privada') ||
      cleanShipping.includes('3.500');
    const shippingCost = isSantiagoPrivate ? 3500 : 0;

    if (shippingCost > 0) {
      totalCLP += shippingCost;
      mpItems.push({
        id: 'envio-santiago-privado',
        title: 'Envío Santiago · Paquetería privada (1 a 2 días hábiles)',
        quantity: 1,
        unit_price: shippingCost,
        currency_id: 'CLP',
      });
    }

    const baseUrl = Deno.env.get('BASE_URL') || req.headers.get('origin') || 'https://titopenshop.cl';
    const externalRef = `TITO-${Date.now()}`;
    const webhookUrl = `${supabaseUrl}/functions/v1/payment-webhook`;

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        items: mpItems,
        payer: {
          name: cleanName,
          email: cleanEmail,
          phone: { number: cleanPhone },
          ...(isPickup ? {} : { address: { street_name: cleanAddress } }),
        },
        ...(isPickup
          ? {}
          : {
              shipments: {
                receiver_address: {
                  street_name: cleanAddress,
                  city_name: cleanCity,
                },
              },
            }),
        metadata: {
          store: 'Tito Pen Shop',
          customer_name: cleanName,
          customer_phone: cleanPhone,
          customer_email: cleanEmail,
          shipping_method: cleanShipping,
          shipping_address: isPickup ? 'Retiro en Metro Ecuador (previa coordinación)' : cleanAddress,
          shipping_city: isPickup ? 'Santiago' : cleanCity,
          notes: cleanNotes,
        },
        external_reference: externalRef,
        statement_descriptor: 'TITO PEN SHOP',
        back_urls: {
          success: `${baseUrl}/?pago=exitoso&ref=${externalRef}`,
          failure: `${baseUrl}/?pago=fallido&ref=${externalRef}`,
          pending: `${baseUrl}/?pago=pendiente&ref=${externalRef}`,
        },
        auto_return: 'approved',
        notification_url: webhookUrl,
      }),
    });

    const mpData = await mpRes.json();
    if (!mpRes.ok) {
      console.error('Mercado Pago error:', mpData);
      return new Response(
        JSON.stringify({ error: 'No se pudo crear la preferencia en Mercado Pago.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await supabase.from('orders').insert({
      external_reference: externalRef,
      mp_preference_id: mpData.id,
      status: 'pending',
      total_clp: totalCLP,
      customer_name: cleanName,
      customer_phone: cleanPhone,
      customer_email: cleanEmail,
      shipping_method: cleanShipping,
      shipping_address: isPickup ? 'Retiro en Metro Ecuador (previa coordinación)' : cleanAddress,
      shipping_city: isPickup ? 'Santiago' : cleanCity,
      notes: cleanNotes,
      items: orderItems,
    });

    return new Response(
      JSON.stringify({
        id: mpData.id,
        init_point: mpData.init_point,
        external_reference: externalRef,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('create-preference error:', err);
    return new Response(JSON.stringify({ error: 'Error interno al procesar el pago.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
