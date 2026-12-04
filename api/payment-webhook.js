import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  try {
    let paymentId = '';

    if (req.query?.id && (req.query.topic === 'payment' || req.query.type === 'payment')) {
      paymentId = String(req.query.id);
    }

    if (!paymentId && req.body) {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (body.type === 'payment' && body.data?.id) {
        paymentId = String(body.data.id);
      } else if (body.id && body.resource?.includes('payments')) {
        paymentId = String(body.id);
      }
    }

    if (!paymentId) {
      return res.status(200).json({ message: 'Notificación ignorada (sin ID de pago).' });
    }

    // Verify Mercado Pago webhook signature when MP_WEBHOOK_SECRET is configured
    const webhookSecret = process.env.MP_WEBHOOK_SECRET;
    if (webhookSecret) {
      const xSignature = req.headers['x-signature'] || req.headers['X-Signature'];
      const xRequestId = req.headers['x-request-id'] || req.headers['X-Request-Id'];

      if (!xSignature || !xRequestId) {
        return res.status(400).json({ error: 'Faltan encabezados de firma.' });
      }

      const parts = String(xSignature).split(',');
      const ts = parts.find((p) => p.trim().startsWith('ts='))?.split('=')[1];
      const v1 = parts.find((p) => p.trim().startsWith('v1='))?.split('=')[1];
      if (!ts || !v1) {
        return res.status(400).json({ error: 'Formato de firma inválido.' });
      }

      const manifest = `id:${paymentId.toLowerCase()};request-id:${xRequestId};ts:${ts};`;
      const computed = crypto
        .createHmac('sha256', webhookSecret)
        .update(manifest)
        .digest('hex');

      const bufComputed = Buffer.from(computed, 'hex');
      const bufV1 = Buffer.from(v1, 'hex');
      if (
        bufComputed.length !== bufV1.length ||
        !crypto.timingSafeEqual(bufComputed, bufV1)
      ) {
        return res.status(403).json({ error: 'Firma inválida.' });
      }
    }

    // Fetch full payment + customer/shipping metadata from Mercado Pago
    const mpAccessToken = process.env.MP_ACCESS_TOKEN;
    if (mpAccessToken) {
      const paymentRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: { Authorization: `Bearer ${mpAccessToken}` },
        }
      );
      if (paymentRes.ok) {
        const payment = await paymentRes.json();
        console.log('Tito Pen Shop — Pago recibido:', {
          id: payment.id,
          status: payment.status,
          amount: payment.transaction_amount,
          external_reference: payment.external_reference,
          metadata: payment.metadata,
        });
      }
    }

    return res.status(200).json({ received: true, paymentId });
  } catch (err) {
    console.error('Error en payment-webhook:', err);
    return res.status(500).json({ error: 'Error procesando webhook.' });
  }
}
