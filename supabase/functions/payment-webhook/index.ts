// Supabase Edge Function: payment-webhook
// Verifies Mercado Pago HMAC signature, updates order status, and decrements stock on approval.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function verifySignature(
  paymentId: string,
  xSignature: string,
  xRequestId: string,
  secret: string
): Promise<boolean> {
  const parts = xSignature.split(',');
  const ts = parts.find((p) => p.trim().startsWith('ts='))?.split('=')[1];
  const v1 = parts.find((p) => p.trim().startsWith('v1='))?.split('=')[1];
  if (!ts || !v1) return false;

  const manifest = `id:${paymentId.toLowerCase()};request-id:${xRequestId};ts:${ts};`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(manifest));
  const computedHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return computedHex === v1.toLowerCase();
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const url = new URL(req.url);
    let paymentId = '';

    const qId = url.searchParams.get('id');
    const qTopic = url.searchParams.get('topic') || url.searchParams.get('type');
    if (qId && qTopic === 'payment') paymentId = qId;

    if (!paymentId) {
      const body = await req.json().catch(() => ({}));
      if (body.type === 'payment' && body.data?.id) {
        paymentId = String(body.data.id);
      } else if (body.id && String(body.resource || '').includes('payments')) {
        paymentId = String(body.id);
      }
    }

    if (!paymentId) {
      return new Response(JSON.stringify({ ignored: true }), { status: 200 });
    }

    const webhookSecret = Deno.env.get('MP_WEBHOOK_SECRET');
    if (webhookSecret) {
      const xSignature = req.headers.get('x-signature') || '';
      const xRequestId = req.headers.get('x-request-id') || '';
      if (!xSignature || !xRequestId) {
        return new Response(JSON.stringify({ error: 'Missing signature headers' }), { status: 400 });
      }
      const valid = await verifySignature(paymentId, xSignature, xRequestId, webhookSecret);
      if (!valid) {
        return new Response(JSON.stringify({ error: 'Invalid signature' }), { status: 403 });
      }
    }

    const mpAccessToken = Deno.env.get('MP_ACCESS_TOKEN');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (mpAccessToken && supabaseUrl && serviceRoleKey) {
      const mpRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
        { headers: { Authorization: `Bearer ${mpAccessToken}` } }
      );
      if (mpRes.ok) {
        const payment = await mpRes.json();
        const supabase = createClient(supabaseUrl, serviceRoleKey);

        const extRef = payment.external_reference;
        const newStatus =
          payment.status === 'approved'
            ? 'approved'
            : payment.status === 'rejected'
              ? 'rejected'
              : 'in_process';

        const { data: existingOrder } = await supabase
          .from('orders')
          .select('id, status, items')
          .eq('external_reference', extRef)
          .single();

        await supabase
          .from('orders')
          .update({
            mp_payment_id: String(payment.id),
            status: newStatus,
            updated_at: new Date().toISOString(),
          })
          .eq('external_reference', extRef);

        // Decrement stock once when transitioning to approved
        if (
          newStatus === 'approved' &&
          existingOrder &&
          existingOrder.status !== 'approved' &&
          Array.isArray(existingOrder.items)
        ) {
          for (const item of existingOrder.items) {
            const qty = item.qty || 1;
            const { data: pen } = await supabase
              .from('pens')
              .select('stock, nib_pool')
              .eq('id', item.id)
              .single();
            if (pen) {
              const pool = item.nib_pool || pen.nib_pool;

              if (pool === 'repuesto-d1' && item.nib) {
                const colorsToDecrement = String(item.nib).startsWith('Pack x3')
                  ? ['Negro', 'Rojo', 'Azul']
                  : [item.nib];

                for (const colorName of colorsToDecrement) {
                  const { data: nibRow } = await supabase
                    .from('nib_inventory')
                    .select('id, stock')
                    .eq('group_key', pool)
                    .eq('nib_size', colorName)
                    .single();
                  if (nibRow) {
                    await supabase
                      .from('nib_inventory')
                      .update({
                        stock: Math.max(0, nibRow.stock - qty),
                        updated_at: new Date().toISOString(),
                      })
                      .eq('id', nibRow.id);
                  }
                }

                const { data: remainingColors } = await supabase
                  .from('nib_inventory')
                  .select('stock')
                  .eq('group_key', pool);
                const maxStock = Math.max(
                  0,
                  ...(remainingColors || []).map((r) => r.stock || 0)
                );
                await supabase
                  .from('pens')
                  .update({ stock: maxStock })
                  .eq('id', item.id);
              } else {
                await supabase
                  .from('pens')
                  .update({ stock: Math.max(0, pen.stock - qty) })
                  .eq('id', item.id);

                if (pool && item.nib) {
                  const { data: nibRow } = await supabase
                    .from('nib_inventory')
                    .select('id, stock')
                    .eq('group_key', pool)
                    .eq('nib_size', item.nib)
                    .single();
                  if (nibRow) {
                    await supabase
                      .from('nib_inventory')
                      .update({
                        stock: Math.max(0, nibRow.stock - qty),
                        updated_at: new Date().toISOString(),
                      })
                      .eq('id', nibRow.id);
                  }
                }
              }
            }
          }
        }
      }
    }

    return new Response(JSON.stringify({ received: true, paymentId }), { status: 200 });
  } catch (err) {
    console.error('payment-webhook error:', err);
    return new Response(JSON.stringify({ error: 'Internal error' }), { status: 500 });
  }
});
